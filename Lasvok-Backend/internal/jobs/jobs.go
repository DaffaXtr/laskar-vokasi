package jobs

import (
	"context"
	"encoding/json"
	"fmt"
	"log"

	"github.com/hibiken/asynq"
	appConfig "simo/internal/config"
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

// PasswordGeneratePayload defines payload for bulk password generation
type PasswordGeneratePayload struct {
	UserIDs []uint `json:"user_ids"`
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
	return nil
}

func handlePasswordGenerateJob(ctx context.Context, t *asynq.Task) error {
	var p PasswordGeneratePayload
	if err := json.Unmarshal(t.Payload(), &p); err != nil {
		return fmt.Errorf("json unmarshal failed: %v: %w", err, asynq.SkipRetry)
	}
	log.Printf(" [*] Processing background bulk password generation for %d users", len(p.UserIDs))
	return nil
}
