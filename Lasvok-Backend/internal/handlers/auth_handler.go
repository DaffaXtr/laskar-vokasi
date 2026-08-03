package handlers

import (
	"context"
	"log"
	"net/http"
	"strings"
	"time"


	"simo/database"
	"simo/internal/config"
	"simo/internal/middleware"
	"simo/internal/models"
	"simo/pkg/captcha"
	"simo/pkg/hash"
	"simo/pkg/redis"

	"github.com/gin-gonic/gin"
	"github.com/golang-jwt/jwt/v5"
)

// AuthHandler holds dependencies for authentication logic
type AuthHandler struct{}

// NewAuthHandler creates a new instance of AuthHandler
func NewAuthHandler() *AuthHandler {
	return &AuthHandler{}
}

// LoginRequest defines the structure for user login payload
type LoginRequest struct {
	NIM          string `json:"nim" binding:"required"`
	Password     string `json:"password" binding:"required"`
	CaptchaToken string `json:"captcha_token"`
}

// Login handles user authentication and JWT generation
func (h *AuthHandler) Login(c *gin.Context) {
	var req LoginRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		log.Printf("[LOGIN DEBUG] JSON bind error: %v", err)
		c.JSON(http.StatusBadRequest, gin.H{"message": "Format permintaan tidak valid. NIM dan password wajib diisi."})
		return
	}

	log.Printf("[LOGIN DEBUG] Attempting login for NIM: '%s'", req.NIM)

	// 0. Verify reCAPTCHA token
	if err := captcha.VerifyRecaptcha(req.CaptchaToken); err != nil {
		log.Printf("[LOGIN DEBUG] CAPTCHA verification failed for NIM '%s': %v", req.NIM, err)
		if err.Error() == "captcha token is required" {
			c.JSON(http.StatusBadRequest, gin.H{"message": "Token CAPTCHA wajib disertakan."})
			return
		}
		c.JSON(http.StatusBadRequest, gin.H{"message": "Verifikasi CAPTCHA gagal. Silakan coba lagi."})
		return
	}

	// 1. Fetch user by NIM (preload Role, Group, ProgramStudi relations)
	var user models.User
	if err := database.DB.Preload("Role").Preload("Group").Preload("ProgramStudi").Where("LOWER(nim) = LOWER(?)", strings.TrimSpace(req.NIM)).First(&user).Error; err != nil {
		log.Printf("[LOGIN DEBUG] User DB lookup failed for NIM '%s': %v", req.NIM, err)
		c.JSON(http.StatusUnauthorized, gin.H{"message": "NIM atau password salah."})
		return
	}

	// 2. Check if password matches
	if !hash.VerifyPassword(req.Password, user.Password) {
		log.Printf("[LOGIN DEBUG] Password match failed for NIM '%s' (DB hash: %s)", req.NIM, user.Password)
		c.JSON(http.StatusUnauthorized, gin.H{"message": "NIM atau password salah."})
		return
	}
	log.Printf("[LOGIN DEBUG] Login SUCCESS for NIM '%s'", req.NIM)



	// 3. Generate JWT access token
	token, err := middleware.GenerateToken(user.ID, user.NIM, user.Role.Name, user.IsFirstLogin, user.IsProfileComplete)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"message": "Gagal membuat sesi login. Silakan coba lagi."})
		return
	}

	// 4. Generate refresh token
	refreshToken, err := middleware.GenerateRefreshToken(user.ID)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"message": "Gagal membuat refresh token. Silakan coba lagi."})
		return
	}

	// 5. Simpan refresh token ke Redis dengan TTL yang sesuai
	if redis.RedisClient != nil {
		cfg := config.AppConfig
		ttl := time.Duration(cfg.JWTRefreshExpiryDays) * 24 * time.Hour
		redisKey := "refresh_token:" + refreshToken
		if err := redis.RedisClient.Set(c.Request.Context(), redisKey, user.ID, ttl).Err(); err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"message": "Gagal menyimpan sesi. Silakan coba lagi."})
			return
		}
	}

	// 6. Return user info, access token & refresh token
	var groupResponse interface{} = user.Group
	if user.Role.Name == "PK" {
		var pkGroup models.Group
		if err := database.DB.Where("pk_id = ?", user.ID).First(&pkGroup).Error; err == nil {
			groupResponse = &pkGroup
		}
	}

	c.JSON(http.StatusOK, gin.H{
		"token":         token,
		"refresh_token": refreshToken,
		"user": gin.H{
			"id":                  user.ID,
			"nim":                 user.NIM,
			"name":                user.Name,
			"role":                user.Role.Name,
			"group_id":            user.GroupID,
			"group":               groupResponse,
			"program_studi_id":    user.ProgramStudiID,
			"program_studi":       user.ProgramStudi,
			"whatsapp":            user.WhatsApp,
			"photo_url":           user.PhotoURL,
			"is_first_login":      user.IsFirstLogin,
			"is_profile_complete": user.IsProfileComplete,
		},
	})

}

// RefreshTokenRequest defines the payload for token rotation
type RefreshTokenRequest struct {
	RefreshToken string `json:"refresh_token" binding:"required"`
}

// RefreshToken validates a refresh token from Redis and issues a new access token + refresh token pair
func (h *AuthHandler) RefreshToken(c *gin.Context) {
	var req RefreshTokenRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"message": "refresh_token wajib disertakan."})
		return
	}

	ctx := c.Request.Context()

	// 1. Validasi JWT signature & expiry refresh token
	claims, err := middleware.ParseRefreshToken(req.RefreshToken)
	if err != nil {
		c.JSON(http.StatusUnauthorized, gin.H{"message": "Refresh token tidak valid atau sudah kedaluwarsa"})
		return
	}

	// 2. Periksa apakah refresh token ada dan masih aktif di Redis
	if redis.RedisClient != nil {
		redisKey := "refresh_token:" + req.RefreshToken
		_, err := redis.RedisClient.Get(ctx, redisKey).Result()
		if err != nil {
			// Token sudah dicabut (misalnya karena logout) atau tidak ditemukan
			c.JSON(http.StatusUnauthorized, gin.H{"message": "Refresh token sudah tidak aktif. Silakan login kembali."})
			return
		}
		// Hapus refresh token lama dari Redis (one-time use / rotation)
		redis.RedisClient.Del(ctx, redisKey)
	}

	// 3. Ambil data user terbaru dari database
	var user models.User
	if err := database.DB.Preload("Role").Preload("Group").Preload("ProgramStudi").First(&user, claims.UserID).Error; err != nil {
		c.JSON(http.StatusUnauthorized, gin.H{"message": "User tidak ditemukan"})
		return
	}

	// 4. Terbitkan access token baru
	newAccessToken, err := middleware.GenerateToken(user.ID, user.NIM, user.Role.Name, user.IsFirstLogin, user.IsProfileComplete)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"message": "Gagal membuat access token baru"})
		return
	}

	// 5. Terbitkan refresh token baru (rotasi)
	newRefreshToken, err := middleware.GenerateRefreshToken(user.ID)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"message": "Gagal membuat refresh token baru"})
		return
	}

	// 6. Simpan refresh token baru ke Redis
	if redis.RedisClient != nil {
		cfg := config.AppConfig
		ttl := time.Duration(cfg.JWTRefreshExpiryDays) * 24 * time.Hour
		redisKey := "refresh_token:" + newRefreshToken
		if err := redis.RedisClient.Set(ctx, redisKey, user.ID, ttl).Err(); err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"message": "Gagal menyimpan refresh token baru"})
			return
		}
	}

	c.JSON(http.StatusOK, gin.H{
		"data": gin.H{
			"token":         newAccessToken,
			"refresh_token": newRefreshToken,
		},
	})
}

// Logout handles session destruction or token blacklisting
func (h *AuthHandler) Logout(c *gin.Context) {
	authHeader := c.GetHeader("Authorization")
	if authHeader == "" {
		c.JSON(http.StatusBadRequest, gin.H{"message": "Header Authorization tidak ditemukan."})
		return
	}

	parts := strings.Split(authHeader, " ")
	if len(parts) != 2 || strings.ToLower(parts[0]) != "bearer" {
		c.JSON(http.StatusBadRequest, gin.H{"message": "Format header Authorization tidak valid. Gunakan format: Bearer <token>."})
		return
	}

	tokenString := parts[1]
	ctx := context.Background()

	// Blacklist access token di Redis
	accessClaims := &middleware.JWTClaims{}
	_, _, _ = jwt.NewParser().ParseUnverified(tokenString, accessClaims)
	ttl := time.Duration(config.AppConfig.JWTExpiryHours) * time.Hour
	if accessClaims.ExpiresAt != nil {
		if remaining := time.Until(accessClaims.ExpiresAt.Time); remaining > 0 {
			ttl = remaining
		}
	}

	if redis.RedisClient != nil {
		// Blacklist access token
		if err := redis.RedisClient.Set(ctx, "blacklist:"+tokenString, "true", ttl).Err(); err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"message": "Gagal membatalkan sesi. Silakan coba lagi."})
			return
		}

		// Hapus refresh token milik user ini jika dikirim di body
		var body struct {
			RefreshToken string `json:"refresh_token"`
		}
		// Ignore error — refresh_token di body bersifat opsional
		if err := c.ShouldBindJSON(&body); err == nil && body.RefreshToken != "" {
			redis.RedisClient.Del(ctx, "refresh_token:"+body.RefreshToken)
		}
	}

	c.JSON(http.StatusOK, gin.H{"message": "Logout berhasil."})
}
