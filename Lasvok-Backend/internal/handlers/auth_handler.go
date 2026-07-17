package handlers

import (
	"context"
	"net/http"
	"strings"
	"time"

	"github.com/gin-gonic/gin"
	"github.com/golang-jwt/jwt/v5"
	"simo/database"
	"simo/internal/config"
	"simo/internal/middleware"
	"simo/internal/models"
	"simo/pkg/hash"
	"simo/pkg/redis"
)

// AuthHandler holds dependencies for authentication logic
type AuthHandler struct{}

// NewAuthHandler creates a new instance of AuthHandler
func NewAuthHandler() *AuthHandler {
	return &AuthHandler{}
}

// LoginRequest defines the structure for user login payload
type LoginRequest struct {
	NIM      string `json:"nim" binding:"required"`
	Password string `json:"password" binding:"required"`
}

// Login handles user authentication and JWT generation
func (h *AuthHandler) Login(c *gin.Context) {
	var req LoginRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"message": "Invalid request payload. NIM and password are required."})
		return
	}

	// 1. Fetch user by NIM (preload Role, Group, ProgramStudi relations)
	var user models.User
	if err := database.DB.Preload("Role").Preload("Group").Preload("ProgramStudi").Where("nim = ?", req.NIM).First(&user).Error; err != nil {
		// Secure error message (do not reveal if username is wrong)
		c.JSON(http.StatusUnauthorized, gin.H{"message": "Invalid NIM or password"})
		return
	}

	// 2. Check if password matches
	if !hash.VerifyPassword(req.Password, user.Password) {
		c.JSON(http.StatusUnauthorized, gin.H{"message": "Invalid NIM or password"})
		return
	}

	// 3. Generate JWT token
	token, err := middleware.GenerateToken(user.ID, user.NIM, user.Role.Name, user.IsFirstLogin, user.IsProfileComplete)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"message": "Failed to generate session token"})
		return
	}

	// 4. Return user info & token
	c.JSON(http.StatusOK, gin.H{
		"token": token,
		"user": gin.H{
			"id":                  user.ID,
			"nim":                 user.NIM,
			"name":                user.Name,
			"role":                user.Role.Name,
			"group_id":            user.GroupID,
			"group":               user.Group,
			"program_studi_id":    user.ProgramStudiID,
			"program_studi":       user.ProgramStudi,
			"is_first_login":      user.IsFirstLogin,
			"is_profile_complete": user.IsProfileComplete,
		},
	})
}

// Logout handles session destruction or token blacklisting
func (h *AuthHandler) Logout(c *gin.Context) {
	authHeader := c.GetHeader("Authorization")
	if authHeader == "" {
		c.JSON(http.StatusBadRequest, gin.H{"message": "Missing Authorization header"})
		return
	}

	parts := strings.Split(authHeader, " ")
	if len(parts) != 2 || strings.ToLower(parts[0]) != "bearer" {
		c.JSON(http.StatusBadRequest, gin.H{"message": "Invalid Authorization header format"})
		return
	}

	tokenString := parts[1]

	// Extract expiry from token to set appropriate Redis TTL
	claims := &middleware.JWTClaims{}
	_, _, err := jwt.NewParser().ParseUnverified(tokenString, claims)

	// Default expiry is config default (24 hours) if parsing fails
	ttl := time.Duration(config.AppConfig.JWTExpiryHours) * time.Hour
	if err == nil && claims.ExpiresAt != nil {
		remaining := time.Until(claims.ExpiresAt.Time)
		if remaining > 0 {
			ttl = remaining
		}
	}

	// Blacklist the token in Redis
	if redis.RedisClient != nil {
		ctx := context.Background()
		err := redis.RedisClient.Set(ctx, "blacklist:"+tokenString, "true", ttl).Err()
		if err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"message": "Failed to invalidate session"})
			return
		}
	}

	c.JSON(http.StatusOK, gin.H{"message": "Successfully logged out"})
}

