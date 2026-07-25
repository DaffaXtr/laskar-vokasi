package middleware

import (
	"context"
	"fmt"
	"net/http"
	"strings"
	"time"

	"github.com/gin-gonic/gin"
	"github.com/golang-jwt/jwt/v5"
	"simo/internal/config"
	"simo/pkg/redis"
)

// JWTClaims defines the structure of claims in the JWT token
type JWTClaims struct {
	UserID            uint   `json:"user_id"`
	NIM               string `json:"nim"`
	RoleName          string `json:"role_name"`
	IsFirstLogin      bool   `json:"is_first_login"`
	IsProfileComplete bool   `json:"is_profile_complete"`
	jwt.RegisteredClaims
}

// JWTMiddleware parses and validates JWT tokens from the Authorization header
func JWTMiddleware() gin.HandlerFunc {
	return func(c *gin.Context) {
		authHeader := c.GetHeader("Authorization")
		if authHeader == "" {
			c.AbortWithStatusJSON(http.StatusUnauthorized, gin.H{
				"message": "Missing Authorization header",
			})
			return
		}

		parts := strings.Split(authHeader, " ")
		if len(parts) != 2 || strings.ToLower(parts[0]) != "bearer" {
			c.AbortWithStatusJSON(http.StatusUnauthorized, gin.H{
				"message": "Invalid Authorization header format. Use 'Bearer <token>'",
			})
			return
		}

		tokenString := parts[1]

		// Check if token is blacklisted in Redis (user logged out)
		if redis.RedisClient != nil {
			ctx := context.Background()
			isBlacklisted, err := redis.RedisClient.Exists(ctx, "blacklist:"+tokenString).Result()
			if err == nil && isBlacklisted > 0 {
				c.AbortWithStatusJSON(http.StatusUnauthorized, gin.H{
					"message": "Token has been invalidated/logged out. Please log in again.",
				})
				return
			}
		}

		claims := &JWTClaims{}

		token, err := jwt.ParseWithClaims(tokenString, claims, func(token *jwt.Token) (interface{}, error) {
			if _, ok := token.Method.(*jwt.SigningMethodHMAC); !ok {
				return nil, fmt.Errorf("unexpected signing method: %v", token.Header["alg"])
			}
			return []byte(config.AppConfig.JWTSecret), nil
		})

		if err != nil || !token.Valid {
			c.AbortWithStatusJSON(http.StatusUnauthorized, gin.H{
				"message": "Invalid or expired token",
			})
			return
		}

		// Store key properties in context keys for subsequent handlers/middlewares
		c.Set("user_id", claims.UserID)
		c.Set("nim", claims.NIM)
		c.Set("role", claims.RoleName)
		c.Set("is_first_login", claims.IsFirstLogin)
		c.Set("is_profile_complete", claims.IsProfileComplete)

		c.Next()
	}
}

// GenerateToken creates a new JWT access token for a user
func GenerateToken(userID uint, nim string, roleName string, isFirstLogin bool, isProfileComplete bool) (string, error) {
	cfg := config.AppConfig
	expiryDuration := time.Duration(cfg.JWTExpiryHours) * time.Hour

	claims := &JWTClaims{
		UserID:            userID,
		NIM:               nim,
		RoleName:          roleName,
		IsFirstLogin:      isFirstLogin,
		IsProfileComplete: isProfileComplete,
		RegisteredClaims: jwt.RegisteredClaims{
			ExpiresAt: jwt.NewNumericDate(time.Now().Add(expiryDuration)),
			IssuedAt:  jwt.NewNumericDate(time.Now()),
			Subject:   fmt.Sprintf("%d", userID),
		},
	}

	token := jwt.NewWithClaims(jwt.SigningMethodHS256, claims)
	tokenString, err := token.SignedString([]byte(cfg.JWTSecret))
	if err != nil {
		return "", err
	}

	return tokenString, nil
}

// RefreshClaims defines minimal claims stored inside a refresh token
type RefreshClaims struct {
	UserID uint `json:"user_id"`
	jwt.RegisteredClaims
}

// GenerateRefreshToken creates a long-lived JWT refresh token for a user.
// The raw token string is also stored in Redis so it can be revoked on logout.
func GenerateRefreshToken(userID uint) (string, error) {
	cfg := config.AppConfig
	expiryDuration := time.Duration(cfg.JWTRefreshExpiryDays) * 24 * time.Hour

	claims := &RefreshClaims{
		UserID: userID,
		RegisteredClaims: jwt.RegisteredClaims{
			ExpiresAt: jwt.NewNumericDate(time.Now().Add(expiryDuration)),
			IssuedAt:  jwt.NewNumericDate(time.Now()),
			Subject:   fmt.Sprintf("%d", userID),
		},
	}

	token := jwt.NewWithClaims(jwt.SigningMethodHS256, claims)
	return token.SignedString([]byte(cfg.JWTSecret))
}

// ParseRefreshToken validates and parses a refresh token string into RefreshClaims.
func ParseRefreshToken(tokenString string) (*RefreshClaims, error) {
	claims := &RefreshClaims{}
	token, err := jwt.ParseWithClaims(tokenString, claims, func(token *jwt.Token) (interface{}, error) {
		if _, ok := token.Method.(*jwt.SigningMethodHMAC); !ok {
			return nil, fmt.Errorf("unexpected signing method: %v", token.Header["alg"])
		}
		return []byte(config.AppConfig.JWTSecret), nil
	})
	if err != nil || !token.Valid {
		return nil, fmt.Errorf("invalid or expired refresh token")
	}
	return claims, nil
}


