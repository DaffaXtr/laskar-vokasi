package handlers

import (
	"context"
	"net/http"
	"time"

	"github.com/gin-gonic/gin"
	"simo/database"
	"simo/pkg/redis"
)

// HealthCheckHandler handles system telemetry and dependency health checks
type HealthCheckHandler struct{}

// NewHealthCheckHandler creates a new instance of HealthCheckHandler
func NewHealthCheckHandler() *HealthCheckHandler {
	return &HealthCheckHandler{}
}

// HealthStatus represents the composite health state of the application
type HealthStatus struct {
	Status    string            `json:"status"`
	Timestamp string            `json:"timestamp"`
	Checks    map[string]string `json:"checks"`
}

// HealthCheck monitors DB and Redis availability
func (h *HealthCheckHandler) HealthCheck(c *gin.Context) {
	ctx, cancel := context.WithTimeout(c.Request.Context(), 3*time.Second)
	defer cancel()

	status := "UP"
	checks := map[string]string{
		"database": "UP",
		"redis":    "UP",
	}

	// 1. Verify Database Connection
	db, err := database.DB.DB()
	if err != nil {
		checks["database"] = "DOWN: failed to get database instance"
		status = "DOWN"
	} else if err := db.PingContext(ctx); err != nil {
		checks["database"] = "DOWN: ping failed: " + err.Error()
		status = "DOWN"
	}

	// 2. Verify Redis Connection
	if redis.RedisClient == nil {
		checks["redis"] = "DOWN: client not initialized"
		status = "DOWN"
	} else if _, err := redis.RedisClient.Ping(ctx).Result(); err != nil {
		checks["redis"] = "DOWN: ping failed: " + err.Error()
		status = "DOWN"
	}

	httpStatus := http.StatusOK
	if status == "DOWN" {
		httpStatus = http.StatusServiceUnavailable
	}

	c.JSON(httpStatus, HealthStatus{
		Status:    status,
		Timestamp: time.Now().UTC().Format(time.RFC3339),
		Checks:    checks,
	})
}
