package jobs

import (
	"context"
	"encoding/json"
	"fmt"
	"log"
	"math/rand"
	"time"

	"github.com/aws/aws-sdk-go-v2/aws"
	"github.com/aws/aws-sdk-go-v2/service/s3"
	"github.com/hibiken/asynq"
	"golang.org/x/crypto/bcrypt"
	"simo/database"
	appConfig "simo/internal/config"
	"simo/internal/models"
	"simo/pkg/redis"
	"simo/pkg/storage"
)

// Task Types
const (
	TypeTaskSubmit       = "task:submit"
	TypePasswordGenerate = "password:generate"
)

// TaskSubmitPayload defines payload for background task submission processing
type TaskSubmitPayload struct {
	SubmissionID uint   `json:"submission_id"`
	FileURL      string `json:"file_url"`
}

// StudentRow represents a student details parsed from Excel
type StudentRow struct {
	NIM  string `json:"nim"`
	Name string `json:"name"`
}

// PasswordGeneratePayload defines payload for bulk password generation
type PasswordGeneratePayload struct {
	JobID    string       `json:"job_id"`
	Students []StudentRow `json:"students"`
}

// AsynqClient is the global client for enqueueing background tasks
var AsynqClient *asynq.Client

// InitAsynqClient initializes the Asynq Client for enqueueing jobs
func InitAsynqClient() (*asynq.Client, error) {
	cfg := appConfig.AppConfig
	redisAddr := fmt.Sprintf("%s:%d", cfg.RedisHost, cfg.RedisPort)

	client := asynq.NewClient(asynq.RedisClientOpt{
		Addr:     redisAddr,
		Password: cfg.RedisPassword,
		DB:       cfg.RedisDB,
	})

	AsynqClient = client
	return AsynqClient, nil
}

// StartWorkerPool initializes and starts the Asynq server/worker pool
func StartWorkerPool() (*asynq.Server, error) {
	cfg := appConfig.AppConfig
	redisAddr := fmt.Sprintf("%s:%d", cfg.RedisHost, cfg.RedisPort)

	srv := asynq.NewServer(
		asynq.RedisClientOpt{
			Addr:     redisAddr,
			Password: cfg.RedisPassword,
			DB:       cfg.RedisDB,
		},
		asynq.Config{
			Concurrency: 10,
			Queues: map[string]int{
				"critical": 6,
				"default":  3,
				"low":      1,
			},
		},
	)

	mux := asynq.NewServeMux()

	// Register job handlers
	mux.HandleFunc(TypeTaskSubmit, handleTaskSubmitJob)
	mux.HandleFunc(TypePasswordGenerate, handlePasswordGenerateJob)

	// Run asynq server in a separate background routine
	go func() {
		if err := srv.Run(mux); err != nil {
			log.Printf("failed to start asynq worker pool: %v", err)
		}
	}()

	return srv, nil
}

func handleTaskSubmitJob(ctx context.Context, t *asynq.Task) error {
	var p TaskSubmitPayload
	if err := json.Unmarshal(t.Payload(), &p); err != nil {
		return fmt.Errorf("json unmarshal failed: %v: %w", err, asynq.SkipRetry)
	}
	log.Printf(" [*] Processing background submission job for Submission ID: %d", p.SubmissionID)

	// 1. Fetch submission from DB
	var submission models.Submission
	if err := database.DB.First(&submission, p.SubmissionID).Error; err != nil {
		return fmt.Errorf("submission not found in database: %w", err)
	}

	// 2. Perform S3 HeadObject check if storage client is initialized
	if storage.StorageClient != nil && storage.StorageClient.Client != nil {
		_, err := storage.StorageClient.Client.HeadObject(ctx, &s3.HeadObjectInput{
			Bucket: aws.String(storage.StorageClient.Bucket),
			Key:    aws.String(submission.FileURL), // FileURL holds the S3 object key
		})
		if err != nil {
			log.Printf(" [!] S3 HeadObject check failed for key %s: %v. Rejecting submission.", submission.FileURL, err)
			
			// Update status to Rejected with feedback
			submission.Status = "Rejected"
			submission.Feedback = "File tugas tidak ditemukan di server penyimpanan S3. Silakan unggah kembali."
			database.DB.Save(&submission)
			
			return fmt.Errorf("uploaded file not found in S3 bucket: %w", err)
		}
		
		log.Printf(" [*] File verification successful for S3 key %s. Submission ID: %d", submission.FileURL, p.SubmissionID)
	} else {
		log.Printf(" [!] Storage client not initialized. Skipping S3 file validation check.")
	}

	return nil
}

// Helper function to generate a random alphanumeric password
func generateRandomPassword(length int) string {
	const charset = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789"
	b := make([]byte, length)
	for i := range b {
		b[i] = charset[rand.Intn(len(charset))]
	}
	return string(b)
}

func handlePasswordGenerateJob(ctx context.Context, t *asynq.Task) error {
	var p PasswordGeneratePayload
	if err := json.Unmarshal(t.Payload(), &p); err != nil {
		return fmt.Errorf("json unmarshal failed: %v: %w", err, asynq.SkipRetry)
	}
	log.Printf(" [*] Processing background bulk password generation for Job ID %s with %d users", p.JobID, len(p.Students))

	// 1. Fetch Mahasiswa Role ID
	var mhsRole models.Role
	if err := database.DB.Where("name = ?", "Mahasiswa").First(&mhsRole).Error; err != nil {
		return fmt.Errorf("failed to find Mahasiswa role: %w", err)
	}

	// 2. Prepare credentials slice for temporary caching
	type Credential struct {
		NIM      string `json:"nim"`
		Name     string `json:"name"`
		Password string `json:"password"`
	}
	var creds []Credential

	// 3. Process each student row
	for _, student := range p.Students {
		plainPassword := generateRandomPassword(8)

		// Hash password
		hashedPassword, err := bcrypt.GenerateFromPassword([]byte(plainPassword), bcrypt.DefaultCost)
		if err != nil {
			log.Printf("Error: failed to hash password for NIM %s: %v", student.NIM, err)
			continue
		}

		user := models.User{
			NIM:               student.NIM,
			Name:              student.Name,
			Password:          string(hashedPassword),
			RoleID:            mhsRole.ID,
			IsFirstLogin:      true,
			IsProfileComplete: false,
		}

		// Insert user to DB
		if err := database.DB.Create(&user).Error; err != nil {
			log.Printf("Error: failed to insert user NIM %s: %v. NIM may already exist.", student.NIM, err)
			continue
		}

		creds = append(creds, Credential{
			NIM:      student.NIM,
			Name:     student.Name,
			Password: plainPassword,
		})
	}

	// 4. Cache credentials list in Redis (TTL 2 Hours)
	if redis.RedisClient != nil {
		credsJSON, err := json.Marshal(creds)
		if err == nil {
			redisKey := fmt.Sprintf("import_credentials:%s", p.JobID)
			err = redis.RedisClient.Set(ctx, redisKey, string(credsJSON), 2*time.Hour).Err()
			if err != nil {
				log.Printf("Error: failed to cache credentials in Redis: %v", err)
			} else {
				log.Printf(" [*] Successfully cached %d credentials for Job ID %s in Redis", len(creds), p.JobID)
			}
		}
	}

	return nil
}
