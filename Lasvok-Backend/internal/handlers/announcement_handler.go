package handlers

import (
	"encoding/json"
	"net/http"
	"strconv"
	"time"

	"github.com/gin-gonic/gin"
	"simo/database"
	"simo/internal/models"
	"simo/pkg/redis"
)

// AnnouncementHandler holds dependencies for announcement management
type AnnouncementHandler struct{}

// NewAnnouncementHandler creates a new instance of AnnouncementHandler
func NewAnnouncementHandler() *AnnouncementHandler {
	return &AnnouncementHandler{}
}

// CreateAnnouncementRequest defines request payload for creating announcement
type CreateAnnouncementRequest struct {
	Title   string `json:"title" binding:"required"`
	Content string `json:"content" binding:"required"`
}

// CreateAnnouncement handles creating new announcements (Admin only)
func (h *AnnouncementHandler) CreateAnnouncement(c *gin.Context) {
	var req CreateAnnouncementRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"message": "Invalid request payload. title and content are required."})
		return
	}

	authorIDVal, exists := c.Get("user_id")
	if !exists {
		c.JSON(http.StatusUnauthorized, gin.H{"message": "User not authenticated"})
		return
	}
	authorID := authorIDVal.(uint)

	announcement := models.Announcement{
		Title:    req.Title,
		Content:  req.Content,
		AuthorID: authorID,
	}

	if err := database.DB.Create(&announcement).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"message": "Failed to create announcement"})
		return
	}

	// Invalidate Redis cache
	if redis.RedisClient != nil {
		redis.RedisClient.Del(c.Request.Context(), "announcements_all")
	}

	c.JSON(http.StatusCreated, gin.H{
		"message":      "Announcement created successfully",
		"announcement": announcement,
	})
}

// GetAnnouncements returns lists of announcements for authenticated users
func (h *AnnouncementHandler) GetAnnouncements(c *gin.Context) {
	ctx := c.Request.Context()
	redisKey := "announcements_all"

	// 1. Try fetching from Redis cache
	if redis.RedisClient != nil {
		cachedJSON, err := redis.RedisClient.Get(ctx, redisKey).Result()
		if err == nil && cachedJSON != "" {
			c.Header("X-Cache", "HIT")
			c.Data(http.StatusOK, "application/json", []byte(cachedJSON))
			return
		}
	}

	c.Header("X-Cache", "MISS")

	// 2. Fetch from database if cache miss
	var announcements []models.Announcement
	if err := database.DB.Preload("Author").Order("created_at desc").Find(&announcements).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"message": "Failed to retrieve announcements"})
		return
	}

	// 3. Save to Redis cache (1 hour TTL)
	if redis.RedisClient != nil {
		bytes, err := json.Marshal(announcements)
		if err == nil {
			redis.RedisClient.Set(ctx, redisKey, string(bytes), 1*time.Hour)
		}
	}

	c.JSON(http.StatusOK, announcements)
}

// UpdateAnnouncementRequest defines request payload for updating announcement
type UpdateAnnouncementRequest struct {
	Title   string `json:"title"`
	Content string `json:"content"`
}

// UpdateAnnouncement handles updating announcement content (Admin only)
func (h *AnnouncementHandler) UpdateAnnouncement(c *gin.Context) {
	id, err := strconv.Atoi(c.Param("id"))
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"message": "Invalid announcement ID"})
		return
	}

	var req UpdateAnnouncementRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"message": "Invalid request payload"})
		return
	}

	var announcement models.Announcement
	if err := database.DB.First(&announcement, id).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"message": "Announcement not found"})
		return
	}

	updates := map[string]interface{}{}
	if req.Title != "" {
		updates["title"] = req.Title
	}
	if req.Content != "" {
		updates["content"] = req.Content
	}

	if err := database.DB.Model(&announcement).Updates(updates).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"message": "Failed to update announcement"})
		return
	}

	// Invalidate Redis cache
	if redis.RedisClient != nil {
		redis.RedisClient.Del(c.Request.Context(), "announcements_all")
	}

	c.JSON(http.StatusOK, gin.H{
		"message":      "Announcement updated successfully",
		"announcement": announcement,
	})
}

// DeleteAnnouncement handles removing announcements (Admin only)
func (h *AnnouncementHandler) DeleteAnnouncement(c *gin.Context) {
	id, err := strconv.Atoi(c.Param("id"))
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"message": "Invalid announcement ID"})
		return
	}

	if err := database.DB.Delete(&models.Announcement{}, id).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"message": "Failed to delete announcement"})
		return
	}

	// Invalidate Redis cache
	if redis.RedisClient != nil {
		redis.RedisClient.Del(c.Request.Context(), "announcements_all")
	}

	c.JSON(http.StatusOK, gin.H{"message": "Announcement deleted successfully"})
}

