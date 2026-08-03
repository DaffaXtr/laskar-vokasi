package middleware

import (
	"net/http"
	"strings"

	"github.com/gin-gonic/gin"
	"simo/internal/config"
)

// CORSMiddleware sets headers to allow cross-origin requests from whitelisted origins only.
// Origins are configured via the ALLOWED_ORIGINS environment variable (comma-separated).
// This replaces the previous wildcard (*) which was incompatible with Allow-Credentials: true.
func CORSMiddleware() gin.HandlerFunc {
	return func(c *gin.Context) {
		origin := c.Request.Header.Get("Origin")

		// Build the whitelist from config on each request (supports hot reload if needed)
		allowedOrigins := strings.Split(config.AppConfig.AllowedOrigins, ",")
		isAllowed := false
		if config.AppConfig.Env == "development" {
			isAllowed = true
		} else {
			for _, allowed := range allowedOrigins {
				if strings.TrimSpace(allowed) == origin || strings.TrimSpace(allowed) == "*" {
					isAllowed = true
					break
				}
			}
		}

		if isAllowed && origin != "" {
			c.Writer.Header().Set("Access-Control-Allow-Origin", origin)
			c.Writer.Header().Set("Access-Control-Allow-Credentials", "true")
		}
		// If origin is not whitelisted, we do NOT set ACAO header — browser will block the request.

		c.Writer.Header().Set("Access-Control-Allow-Headers", "Content-Type, Content-Length, Accept-Encoding, X-CSRF-Token, Authorization, accept, origin, Cache-Control, X-Requested-With")
		c.Writer.Header().Set("Access-Control-Allow-Methods", "POST, OPTIONS, GET, PUT, DELETE")
		c.Writer.Header().Set("Vary", "Origin") // Required for correct caching behavior

		if c.Request.Method == "OPTIONS" {
			c.AbortWithStatus(http.StatusNoContent)
			return
		}

		c.Next()
	}
}
