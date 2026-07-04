package middleware

import (
	"fmt"
	"strings"

	"github.com/gofiber/fiber/v2"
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
func JWTMiddleware() fiber.Handler {
	return func(c *fiber.Ctx) error {
		authHeader := c.Get("Authorization")
		if authHeader == "" {
			return c.Status(fiber.StatusUnauthorized).JSON(fiber.Map{
				"message": "Missing Authorization header",
			})
		}

		parts := strings.Split(authHeader, " ")
		if len(parts) != 2 || strings.ToLower(parts[0]) != "bearer" {
			return c.Status(fiber.StatusUnauthorized).JSON(fiber.Map{
				"message": "Invalid Authorization header format. Use 'Bearer <token>'",
			})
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
			return c.Status(fiber.StatusUnauthorized).JSON(fiber.Map{
				"message": "Invalid or expired token",
			})
		}

		// Store key properties in context locals for subsequent handlers/middlewares
		c.Locals("user_id", claims.UserID)
		c.Locals("nim", claims.NIM)
		c.Locals("role", claims.RoleName)
		c.Locals("is_first_login", claims.IsFirstLogin)
		c.Locals("is_profile_complete", claims.IsProfileComplete)

		return c.Next()
	}
}
