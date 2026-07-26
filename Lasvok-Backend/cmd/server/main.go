package main

import (
	"context"
	"fmt"
	"log"
	"net/http"
	"os"
	"os/signal"
	"syscall"
	"time"

	"github.com/gin-gonic/gin"
	"simo/database"
	"simo/internal/config"
	"simo/internal/jobs"
	"simo/internal/middleware"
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
	log.Println("Asynq background worker pool started successfully.")

	// 5. Initialize S3 Object Storage Client
	_, err = storage.InitS3()
	if err != nil {
		log.Printf("Warning: Failed to initialize S3 storage client: %v. S3 features might not work.", err)
	} else {
		log.Println("S3 Object Storage client initialized successfully.")
	}

	// 6. Instantiate Gin application
	r := gin.New()

	// Inject global utility middlewares
	r.Use(gin.Logger())
	r.Use(gin.Recovery())
	r.Use(middleware.CORSMiddleware())

	// 7. Configure routing and inject RBAC guards
	routes.SetupRoutes(r)

	// 8. Configure HTTP Server custom options
	addr := fmt.Sprintf(":%d", cfg.Port)
	srv := &http.Server{
		Addr:    addr,
		Handler: r,
	}

	// 9. Start server in a background goroutine
	go func() {
		log.Printf("Server starting on HTTP %s", addr)
		if err := srv.ListenAndServe(); err != nil && err != http.ErrServerClosed {
			log.Fatalf("Gin server listen error: %v", err)
		}
	}()

	// 10. Wait for interrupt signal to gracefully shutdown the server
	quit := make(chan os.Signal, 1)
	// kill (no param) default sends syscall.SIGTERM
	// kill -2 is syscall.SIGINT
	// kill -9 is syscall.SIGKILL but can't be caught, so don't need to add it
	signal.Notify(quit, syscall.SIGINT, syscall.SIGTERM)
	<-quit
	log.Println("Shutdown server signal received...")

	// The context is used to inform the server it has 10 seconds to finish
	// the request it is currently handling
	ctx, cancel := context.WithTimeout(context.Background(), 10*time.Second)
	defer cancel()

	if err := srv.Shutdown(ctx); err != nil {
		log.Fatalf("Server forced to shutdown: %v", err)
	}

	// Shutdown Asynq worker queue server
	log.Println("Shutting down Asynq worker pool...")
	asynqSrv.Shutdown()

	log.Println("Server exiting gracefully.")
}

