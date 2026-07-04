package main

import (
	"fmt"
	"log"

	"github.com/gofiber/fiber/v2"
	"github.com/gofiber/fiber/v2/middleware/logger"
	"github.com/gofiber/fiber/v2/middleware/recover"
	"simo/database"
	"simo/internal/config"
	"simo/internal/jobs"
	"simo/internal/routes"
	"simo/pkg/redis"
	"simo/pkg/storage"
)

func main() {
	log.Println("Starting SIMO Backend Application...")

	// 1. Load Configurations from environment variables
	cfg := config.LoadConfig()

	// 2. Initialize Database connection & auto-migrate schemas
	_, err := database.InitDB()
	if err != nil {
		log.Fatalf("Failed to initialize database: %v", err)
	}
	log.Println("Database connection established successfully.")

	// 3. Initialize Redis client connection
	_, err = redis.InitRedis()
	if err != nil {
		log.Fatalf("Failed to initialize Redis: %v", err)
	}
	log.Println("Redis client connection established successfully.")

	// 4. Initialize Asynq background task client and worker pool server
	_, err = jobs.InitAsynqClient()
	if err != nil {
		log.Fatalf("Failed to initialize Asynq client: %v", err)
	}
	log.Println("Asynq client initialized successfully.")

	asynqSrv, err := jobs.StartWorkerPool()
	if err != nil {
		log.Fatalf("Failed to start Asynq worker pool: %v", err)
	}
	defer asynqSrv.Shutdown()
	log.Println("Asynq background worker pool started successfully.")

	// 5. Initialize S3 Object Storage Client
	_, err = storage.InitS3()
	if err != nil {
		log.Printf("Warning: Failed to initialize S3 storage client: %v. S3 features might not work.", err)
	} else {
		log.Println("S3 Object Storage client initialized successfully.")
	}

	// 6. Instantiate Fiber application
	app := fiber.New(fiber.Config{
		AppName: "SIMO Ospek API",
	})

	// Inject global utility middlewares
	app.Use(logger.New())
	app.Use(recover.New())

	// 7. Configure routing and inject RBAC guards
	routes.SetupRoutes(app)

	// 8. Bind and start Fiber listener
	addr := fmt.Sprintf(":%d", cfg.Port)
	log.Printf("Server starting on HTTP %s", addr)
	if err := app.Listen(addr); err != nil {
		log.Fatalf("Fiber server failed to start: %v", err)
	}
}
