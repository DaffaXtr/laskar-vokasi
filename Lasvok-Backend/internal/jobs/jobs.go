package jobs

import (
	"context"
	cryptoRand "crypto/rand"
	"encoding/json"
	"errors"
	"fmt"
	"log"
	"math/big"
	"strings"
	"time"

	"github.com/aws/aws-sdk-go-v2/aws"
	"github.com/aws/aws-sdk-go-v2/service/s3"
	"github.com/aws/aws-sdk-go-v2/service/s3/types"
	"github.com/hibiken/asynq"
	"gorm.io/gorm"
	"simo/database"
	appConfig "simo/internal/config"
	"simo/internal/models"
	"simo/pkg/hash"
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
	NIM       string `json:"nim"`
	Name      string `json:"name"`
	GroupName string `json:"group_name"`
}

// CommitteeRow represents a committee member details parsed from Excel
type CommitteeRow struct {
	Division     string `json:"division"`
	Name         string `json:"name"`
	NIM          string `json:"nim"`
	ProgramStudi string `json:"program_studi"`
	WhatsApp     string `json:"whats_app"`
}

// PasswordGeneratePayload defines payload for bulk password generation
type PasswordGeneratePayload struct {
	JobID      string         `json:"job_id"`
	ImportType string         `json:"import_type"` // "mahasiswa" or "panitia"
	Students   []StudentRow   `json:"students,omitempty"`
	Committees []CommitteeRow `json:"committees,omitempty"`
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
			var nfe *types.NotFound
			if errors.As(err, &nfe) {
				log.Printf(" [!] S3 HeadObject NotFound check failed for key %s. Skipping retry.", submission.FileURL)
				
				// Update status to Rejected with feedback
				submission.Status = "Rejected"
				submission.Feedback = "File tugas tidak ditemukan di server penyimpanan S3. Silakan unggah kembali."
				database.DB.Save(&submission)
				
				return fmt.Errorf("uploaded file not found in S3 bucket (NoSuchKey): %w: %w", err, asynq.SkipRetry)
			}

			log.Printf(" [!] S3 HeadObject check failed for key %s: %v. Retrying job...", submission.FileURL, err)
			return fmt.Errorf("network error verifying S3 file: %w", err)
		}
		
		log.Printf(" [*] File verification successful for S3 key %s. Submission ID: %d", submission.FileURL, p.SubmissionID)
	} else {
		log.Printf(" [!] Storage client not initialized. Skipping S3 file validation check.")
	}

	return nil
}

// Helper function to generate a random alphanumeric password using crypto/rand
func generateRandomPassword(length int) string {
	const charset = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789"
	b := make([]byte, length)
	for i := range b {
		num, err := cryptoRand.Int(cryptoRand.Reader, big.NewInt(int64(len(charset))))
		if err != nil {
			panic(err)
		}
		b[i] = charset[num.Int64()]
	}
	return string(b)
}

func handlePasswordGenerateJob(ctx context.Context, t *asynq.Task) error {
	var p PasswordGeneratePayload
	if err := json.Unmarshal(t.Payload(), &p); err != nil {
		return fmt.Errorf("json unmarshal failed: %v: %w", err, asynq.SkipRetry)
	}

	if p.ImportType == "" {
		p.ImportType = "mahasiswa"
	}

	// Prepare credentials slice for temporary caching
	type Credential struct {
		NIM      string `json:"nim"`
		Name     string `json:"name"`
		Password string `json:"password"`
	}
	var creds []Credential

	if p.ImportType == "panitia" {
		log.Printf(" [*] Processing background bulk password generation for Job ID %s with %d committees", p.JobID, len(p.Committees))

		// Fetch Roles
		var adminRole models.Role
		if err := database.DB.Where("name = ?", "Admin").First(&adminRole).Error; err != nil {
			return fmt.Errorf("failed to find Admin role: %w", err)
		}
		var siberRole models.Role
		if err := database.DB.Where("name = ?", "Siber").First(&siberRole).Error; err != nil {
			return fmt.Errorf("failed to find Siber role: %w", err)
		}
		var pkRole models.Role
		if err := database.DB.Where("name = ?", "PK").First(&pkRole).Error; err != nil {
			return fmt.Errorf("failed to find PK role: %w", err)
		}

		// Load Program Studi dynamically to perform case-insensitive match
		var allProdi []models.ProgramStudi
		if err := database.DB.Find(&allProdi).Error; err != nil {
			return fmt.Errorf("failed to load program studi list: %w", err)
		}
		prodiMap := make(map[string]uint)
		for _, ps := range allProdi {
			prodiMap[strings.ToLower(strings.TrimSpace(ps.Name))] = ps.ID
		}

		err := database.DB.Transaction(func(tx *gorm.DB) error {
			for _, comm := range p.Committees {
				plainPassword := generateRandomPassword(8)
				hashedPassword, err := hash.HashPassword(plainPassword)
				if err != nil {
					return fmt.Errorf("failed to hash password for NIM %s: %v", comm.NIM, err)
				}

				// Map Divisi / Jabatan to Role
				var targetRoleID uint
				divClean := strings.ToLower(strings.TrimSpace(comm.Division))
				switch divClean {
				case "screening committee", "ketua panitia", "wakil ketua panitia", "sekretaris", "bendahara", "divisi acara":
					targetRoleID = adminRole.ID
				case "divisi pk":
					targetRoleID = pkRole.ID
				case "divisi siber":
					targetRoleID = siberRole.ID
				default:
					targetRoleID = adminRole.ID // Fallback
				}

				// Map Program Studi
				var prodiID *uint
				psClean := strings.ToLower(strings.TrimSpace(comm.ProgramStudi))
				if psClean != "" {
					if id, found := prodiMap[psClean]; found {
						prodiID = &id
					}
				}

				// Check if user already exists
				var count int64
				if err := tx.Model(&models.User{}).Where("nim = ?", comm.NIM).Count(&count).Error; err != nil {
					return err
				}
				if count > 0 {
					log.Printf(" [!] Committee with NIM %s already exists. Skipping bulk import.", comm.NIM)
					continue
				}

				user := models.User{
					NIM:               comm.NIM,
					Name:              comm.Name,
					Password:          hashedPassword,
					RoleID:            targetRoleID,
					ProgramStudiID:    prodiID,
					WhatsApp:          comm.WhatsApp,
					IsFirstLogin:      true,
					IsProfileComplete: true, // Panitia profile complete by default
				}

				if err := tx.Create(&user).Error; err != nil {
					return fmt.Errorf("failed to insert user NIM %s: %v. NIM may already exist.", comm.NIM, err)
				}

				creds = append(creds, Credential{
					NIM:      comm.NIM,
					Name:     comm.Name,
					Password: plainPassword,
				})
			}
			return nil
		})
		if err != nil {
			return fmt.Errorf("bulk import committee transaction failed: %w", err)
		}
	} else {
		log.Printf(" [*] Processing background bulk password generation for Job ID %s with %d students", p.JobID, len(p.Students))

		// 1. Fetch Mahasiswa Role ID
		var mhsRole models.Role
		if err := database.DB.Where("name = ?", "Mahasiswa").First(&mhsRole).Error; err != nil {
			return fmt.Errorf("failed to find Mahasiswa role: %w", err)
		}

		// 2. Process each student row transactionally
		err := database.DB.Transaction(func(tx *gorm.DB) error {
			for _, student := range p.Students {
				plainPassword := generateRandomPassword(8)

				// Hash password using pkg/hash
				hashedPassword, err := hash.HashPassword(plainPassword)
				if err != nil {
					return fmt.Errorf("failed to hash password for NIM %s: %v", student.NIM, err)
				}

				// Find or create group
				var groupID *uint
				if student.GroupName != "" {
					var g models.Group
					if err := tx.Where("name = ?", student.GroupName).First(&g).Error; err != nil {
						if errors.Is(err, gorm.ErrRecordNotFound) {
							g = models.Group{Name: student.GroupName}
							if err := tx.Create(&g).Error; err == nil {
								groupID = &g.ID
							}
						}
					} else {
						groupID = &g.ID
					}
				}

				// Check if user already exists
				var count int64
				if err := tx.Model(&models.User{}).Where("nim = ?", student.NIM).Count(&count).Error; err != nil {
					return err
				}
				if count > 0 {
					log.Printf(" [!] Student with NIM %s already exists. Skipping bulk import.", student.NIM)
					continue
				}

				user := models.User{
					NIM:               student.NIM,
					Name:              student.Name,
					Password:          hashedPassword,
					RoleID:            mhsRole.ID,
					GroupID:           groupID,
					IsFirstLogin:      true,
					IsProfileComplete: false,
				}

				// Insert user to DB via transaction tx
				if err := tx.Create(&user).Error; err != nil {
					return fmt.Errorf("failed to insert user NIM %s: %v. NIM may already exist.", student.NIM, err)
				}

				creds = append(creds, Credential{
					NIM:      student.NIM,
					Name:     student.Name,
					Password: plainPassword,
				})
			}
			return nil
		})
		if err != nil {
			return fmt.Errorf("bulk import mahasiswa transaction failed: %w", err)
		}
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
