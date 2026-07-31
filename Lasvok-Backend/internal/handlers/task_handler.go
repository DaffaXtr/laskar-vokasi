package handlers

import (
	"encoding/json"
	"fmt"
	"log"
	"net/http"
	"path/filepath"
	"strconv"
	"strings"
	"time"

	"github.com/aws/aws-sdk-go-v2/aws"
	"github.com/aws/aws-sdk-go-v2/service/s3"
	"github.com/gin-gonic/gin"
	"simo/database"
	"simo/internal/models"
	"simo/pkg/redis"
	"simo/pkg/storage"
)

// TaskHandler holds dependencies for task operations
type TaskHandler struct{}

// NewTaskHandler creates a new instance of TaskHandler
func NewTaskHandler() *TaskHandler {
	return &TaskHandler{}
}

// AttachmentPayload defines attachment data inside requests
type AttachmentPayload struct {
	FileName string `json:"file_name" binding:"required"`
	FileURL  string `json:"file_url" binding:"required"`
}

// CreateTaskRequest defines payload for creating a task
type CreateTaskRequest struct {
	Title       string              `json:"title" binding:"required"`
	Description string              `json:"description"`
	Deadline    string              `json:"deadline" binding:"required"` // Format: RFC3339 (e.g. "2026-07-22T23:59:59Z")
	Attachments []AttachmentPayload `json:"attachments"`
}

// CreateTask handles task creation with attachments (Admin only)
func (h *TaskHandler) CreateTask(c *gin.Context) {
	var req CreateTaskRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"message": "Invalid request payload. title, deadline (RFC3339), and attachments are required."})
		return
	}

	parsedDeadline, err := time.Parse(time.RFC3339, req.Deadline)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"message": "Invalid deadline format. Use RFC3339 e.g. 2026-07-22T23:59:59Z"})
		return
	}

	var attachments []models.Attachment
	for _, att := range req.Attachments {
		attachments = append(attachments, models.Attachment{
			FileName: att.FileName,
			FileURL:  att.FileURL,
		})
	}

	task := models.Task{
		Title:       req.Title,
		Description: req.Description,
		Deadline:    parsedDeadline,
		Attachments: attachments,
	}

	if err := database.DB.Create(&task).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"message": "Failed to create task"})
		return
	}

	// Invalidate Redis cache
	if redis.RedisClient != nil {
		redis.RedisClient.Del(c.Request.Context(), "tasks_base_list")
	}

	c.JSON(http.StatusCreated, gin.H{
		"message": "Task created successfully",
		"task":    task,
	})
}

// TaskResponse represents a task preloaded with user specific submission
type TaskResponse struct {
	models.Task
	Submission *models.Submission `json:"submission,omitempty"`
}

// GetTasks returns a list of tasks for the requesting user
func (h *TaskHandler) GetTasks(c *gin.Context) {
	ctx := c.Request.Context()
	redisKey := "tasks_base_list"
	var tasks []models.Task
	cachedDataStr := ""

	// 1. Try to get base tasks list from Redis cache
	if redis.RedisClient != nil {
		if val, err := redis.RedisClient.Get(ctx, redisKey).Result(); err == nil && val != "" {
			cachedDataStr = val
		}
	}

	if cachedDataStr != "" {
		if err := json.Unmarshal([]byte(cachedDataStr), &tasks); err != nil {
			log.Printf("Warning: failed to unmarshal cached tasks: %v", err)
			cachedDataStr = "" // Fallback
		}
	}

	if cachedDataStr == "" {
		// 2. Fetch from database if cache miss
		if err := database.DB.Preload("Attachments").Find(&tasks).Error; err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"message": "Failed to retrieve tasks"})
			return
		}

		// 3. Save to Redis cache (10 minutes TTL)
		if redis.RedisClient != nil {
			if bytes, err := json.Marshal(tasks); err == nil {
				redis.RedisClient.Set(ctx, redisKey, string(bytes), 10*time.Minute)
			}
		}
	}

	// Generate presigned URLs for all task attachments
	for i := range tasks {
		for j := range tasks[i].Attachments {
			att := &tasks[i].Attachments[j]
			if storage.StorageClient != nil && att.FileURL != "" && !strings.HasPrefix(att.FileURL, "http") {
				if presignedURL, err := storage.StorageClient.GeneratePresignedDownloadURL(c.Request.Context(), att.FileURL, 1*time.Hour); err == nil {
					att.FileURL = presignedURL
				}
			}
		}
	}

	// If requester is a student, preload their specific submissions
	role, exists := c.Get("role")
	if exists && role.(string) == "Mahasiswa" {
		userIDVal, _ := c.Get("user_id")
		userID := userIDVal.(uint)

		var subs []models.Submission
		database.DB.Where("user_id = ?", userID).Find(&subs)

		subMap := make(map[uint]*models.Submission)
		for i := range subs {
			if storage.StorageClient != nil && subs[i].FileURL != "" {
				if presignedURL, err := storage.StorageClient.GeneratePresignedDownloadURL(c.Request.Context(), subs[i].FileURL, 1*time.Hour); err == nil {
					subs[i].FileURL = presignedURL
				}
			}
			subMap[subs[i].TaskID] = &subs[i]
		}

		var resp []TaskResponse
		for _, t := range tasks {
			resp = append(resp, TaskResponse{
				Task:       t,
				Submission: subMap[t.ID],
			})
		}
		c.JSON(http.StatusOK, resp)
		return
	}

	c.JSON(http.StatusOK, tasks)
}

// GetTaskByID returns task details
func (h *TaskHandler) GetTaskByID(c *gin.Context) {
	id, err := strconv.Atoi(c.Param("id"))
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"message": "Invalid task ID"})
		return
	}

	var task models.Task
	if err := database.DB.Preload("Attachments").First(&task, id).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"message": "Task not found"})
		return
	}

	// Generate presigned URLs for task attachments
	for j := range task.Attachments {
		att := &task.Attachments[j]
		if storage.StorageClient != nil && att.FileURL != "" && !strings.HasPrefix(att.FileURL, "http") {
			if presignedURL, err := storage.StorageClient.GeneratePresignedDownloadURL(c.Request.Context(), att.FileURL, 1*time.Hour); err == nil {
				att.FileURL = presignedURL
			}
		}
	}

	// If requester is Mahasiswa, check if they have submitted work
	role, exists := c.Get("role")
	if exists && role.(string) == "Mahasiswa" {
		userIDVal, _ := c.Get("user_id")
		userID := userIDVal.(uint)

		var sub models.Submission
		if err := database.DB.Where("task_id = ? AND user_id = ?", task.ID, userID).First(&sub).Error; err == nil {
			if storage.StorageClient != nil && sub.FileURL != "" {
				if presignedURL, err := storage.StorageClient.GeneratePresignedDownloadURL(c.Request.Context(), sub.FileURL, 1*time.Hour); err == nil {
					sub.FileURL = presignedURL
				}
			}
			c.JSON(http.StatusOK, gin.H{
				"task":       task,
				"submission": sub,
			})
			return
		}
	}

	c.JSON(http.StatusOK, gin.H{
		"task": task,
	})
}

// UpdateTaskRequest defines payload for updating a task
type UpdateTaskRequest struct {
	Title       string              `json:"title"`
	Description string              `json:"description"`
	Deadline    string              `json:"deadline"`
	Attachments []AttachmentPayload `json:"attachments"`
}

// UpdateTask handles task updates (Admin only)
func (h *TaskHandler) UpdateTask(c *gin.Context) {
	id, err := strconv.Atoi(c.Param("id"))
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"message": "Invalid task ID"})
		return
	}

	var task models.Task
	if err := database.DB.First(&task, id).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"message": "Task not found"})
		return
	}

	var req UpdateTaskRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"message": "Invalid request payload"})
		return
	}

	updates := map[string]interface{}{}
	if req.Title != "" {
		updates["title"] = req.Title
	}
	if req.Description != "" {
		updates["description"] = req.Description
	}
	if req.Deadline != "" {
		parsed, err := time.Parse(time.RFC3339, req.Deadline)
		if err != nil {
			c.JSON(http.StatusBadRequest, gin.H{"message": "Invalid deadline format. Use RFC3339 e.g. 2026-07-22T23:59:59Z"})
			return
		}
		updates["deadline"] = parsed
	}

	if err := database.DB.Model(&task).Updates(updates).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"message": "Failed to update task"})
		return
	}

	// Update Attachments if provided
	if req.Attachments != nil {
		// Delete old attachments
		database.DB.Where("task_id = ?", task.ID).Delete(&models.Attachment{})

		// Create new ones
		for _, att := range req.Attachments {
			newAtt := models.Attachment{
				TaskID:   task.ID,
				FileName: att.FileName,
				FileURL:  att.FileURL,
			}
			if err := database.DB.Create(&newAtt).Error; err != nil {
				log.Printf("Error: failed to create attachment %s: %v", att.FileName, err)
			}
		}
	}

	// Invalidate Redis cache
	if redis.RedisClient != nil {
		redis.RedisClient.Del(c.Request.Context(), "tasks_base_list")
	}

	c.JSON(http.StatusOK, gin.H{"message": "Task updated successfully"})
}

// DeleteTask handles task deletion (Admin only)
func (h *TaskHandler) DeleteTask(c *gin.Context) {
	id, err := strconv.Atoi(c.Param("id"))
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"message": "Invalid task ID"})
		return
	}

	// Cascade delete is handled by database constraint set in GORM foreignKey:TaskID;constraint:OnDelete:CASCADE
	if err := database.DB.Delete(&models.Task{}, id).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"message": "Failed to delete task"})
		return
	}

	// Invalidate Redis cache
	if redis.RedisClient != nil {
		redis.RedisClient.Del(c.Request.Context(), "tasks_base_list")
	}

	c.JSON(http.StatusOK, gin.H{"message": "Task deleted successfully"})
}

// UploadAttachment accepts a multipart form file from the admin and proxies it to S3.
// This avoids S3 CORS issues by sending through the backend.
func (h *TaskHandler) UploadAttachment(c *gin.Context) {
	file, err := c.FormFile("file")
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"message": "file wajib disertakan dalam form-data."})
		return
	}

	// Security validation: File Type
	allowedExts := map[string]bool{
		".pdf":  true,
		".zip":  true,
		".png":  true,
		".jpg":  true,
		".jpeg": true,
	}
	ext := strings.ToLower(filepath.Ext(file.Filename))
	if !allowedExts[ext] {
		c.JSON(http.StatusBadRequest, gin.H{"message": "Format lampiran tidak diizinkan. Gunakan .pdf, .zip, .png, .jpg, atau .jpeg."})
		return
	}

	// Size limit 20MB
	if file.Size > 20*1024*1024 {
		c.JSON(http.StatusBadRequest, gin.H{"message": "Ukuran file melebihi batas 20MB."})
		return
	}

	fileContent, err := file.Open()
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"message": "Gagal membaca isi berkas."})
		return
	}
	defer fileContent.Close()

	// Generate unique S3 object key
	timestamp := time.Now().UnixNano()
	sanitizedName := strings.ReplaceAll(filepath.Base(file.Filename), " ", "_")
	objectKey := fmt.Sprintf("attachments/%d_%s", timestamp, sanitizedName)

	if storage.StorageClient == nil {
		c.JSON(http.StatusInternalServerError, gin.H{"message": "Layanan penyimpanan S3 belum diinisialisasi."})
		return
	}

	_, err = storage.StorageClient.Client.PutObject(c.Request.Context(), &s3.PutObjectInput{
		Bucket:        aws.String(storage.StorageClient.Bucket),
		Key:           aws.String(objectKey),
		Body:          fileContent,
		ContentType:   aws.String(file.Header.Get("Content-Type")),
		ContentLength: aws.Int64(file.Size),
	})
	if err != nil {
		log.Printf("[UploadAttachment] S3 upload failed: %v", err)
		c.JSON(http.StatusInternalServerError, gin.H{"message": "Gagal mengunggah berkas ke S3."})
		return
	}

	c.JSON(http.StatusOK, gin.H{
		"object_key": objectKey,
		"file_name":  file.Filename,
	})
}

