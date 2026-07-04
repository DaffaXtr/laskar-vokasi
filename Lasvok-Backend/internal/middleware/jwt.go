package middleware

import (
	"fmt"
	"net/http"
	"strings"

	"github.com/gin-gonic/gin"
	"github.com/golang-jwt/jwt/v5"
	"simo/internal/config"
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

