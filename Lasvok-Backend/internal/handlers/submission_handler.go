package handlers

import (
	"encoding/json"
	"fmt"
	"log"
	"net/http"
	"strconv"
	"strings"
	"time"

	"github.com/gin-gonic/gin"
	"github.com/hibiken/asynq"
	"simo/database"
	"simo/internal/jobs"
	"simo/internal/models"
	"simo/pkg/storage"
)

// SubmissionHandler holds dependencies for submissions logic
type SubmissionHandler struct{}

// NewSubmissionHandler creates a new instance of SubmissionHandler
func NewSubmissionHandler() *SubmissionHandler {
	return &SubmissionHandler{}
}

// UploadURLRequest defines the request payload for requesting S3 upload URL
type UploadURLRequest struct {
	TaskID   uint   `json:"task_id" binding:"required"`
	FileName string `json:"file_name" binding:"required"`
}

// RequestUploadURL handles generating a pre-signed URL for direct upload to S3
func (h *SubmissionHandler) RequestUploadURL(c *gin.Context) {
	userIDVal, exists := c.Get("user_id")
	if !exists {
		c.JSON(http.StatusUnauthorized, gin.H{"message": "User not authenticated"})
		return
	}
	userID := userIDVal.(uint)

	var req UploadURLRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"message": "Invalid request payload. task_id and file_name are required."})
		return
	}

	// 1. Verify task exists and deadline has not passed
	var task models.Task
	if err := database.DB.First(&task, req.TaskID).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"message": "Task not found"})
		return
	}

	if time.Now().After(task.Deadline) {
		c.JSON(http.StatusBadRequest, gin.H{"message": "Cannot upload file: The deadline for this task has passed"})
		return
	}

	// 2. Generate a unique S3 object key
	timestamp := time.Now().Unix()
	sanitizedName := strings.ReplaceAll(req.FileName, " ", "_")
	objectKey := fmt.Sprintf("submissions/task_%d/user_%d_%d_%s", req.TaskID, userID, timestamp, sanitizedName)

	// 3. Request pre-signed URL from storage client
	if storage.StorageClient == nil {
		c.JSON(http.StatusInternalServerError, gin.H{"message": "S3 storage service is not initialized"})
		return
	}

	uploadURL, err := storage.StorageClient.GeneratePresignedUploadURL(c.Request.Context(), objectKey, 15*time.Minute)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"message": "Failed to generate pre-signed upload URL"})
		return
	}

	c.JSON(http.StatusOK, gin.H{
		"upload_url": uploadURL,
		"object_key": objectKey,
	})
}

// SubmitTaskRequest defines request payload for task submission
type SubmitTaskRequest struct {
	TaskID    uint   `json:"task_id" binding:"required"`
	ObjectKey string `json:"object_key" binding:"required"` // Returned as 'object_key' from RequestUploadURL
}

// SubmitTask registers a task submission metadata and enqueues background validation
func (h *SubmissionHandler) SubmitTask(c *gin.Context) {
	userIDVal, exists := c.Get("user_id")
	if !exists {
		c.JSON(http.StatusUnauthorized, gin.H{"message": "User not authenticated"})
		return
	}
	userID := userIDVal.(uint)

	var req SubmitTaskRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"message": "Invalid request payload. task_id and object_key are required."})
		return
	}

	// 1. Verify task exists and deadline has not passed
	var task models.Task
	if err := database.DB.First(&task, req.TaskID).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"message": "Task not found"})
		return
	}

	if time.Now().After(task.Deadline) {
		c.JSON(http.StatusBadRequest, gin.H{"message": "Cannot submit: The deadline for this task has passed"})
		return
	}

	// 2. Check if a submission already exists for this task + user (for re-submitting revisions)
	var submission models.Submission
	err := database.DB.Where("task_id = ? AND user_id = ?", req.TaskID, userID).First(&submission).Error

	if err == nil {
		// Update existing record and reset state to Pending
		submission.FileURL = req.ObjectKey
		submission.Status = "Pending"
		submission.Grade = nil
		submission.Feedback = ""
		submission.GradedByID = nil
		if err := database.DB.Save(&submission).Error; err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"message": "Failed to update submission"})
			return
		}
	} else {
		// Create a brand new submission
		submission = models.Submission{
			TaskID:  req.TaskID,
			UserID:  userID,
			FileURL: req.ObjectKey,
			Status:  "Pending",
		}
		if err := database.DB.Create(&submission).Error; err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"message": "Failed to register submission record"})
			return
		}
	}

	// 3. Dispatch to background worker for file validation in Redis queue (Asynq)
	if jobs.AsynqClient != nil {
		payload := jobs.TaskSubmitPayload{
			SubmissionID: submission.ID,
			FileURL:      submission.FileURL, // S3 Object Key
		}
		payloadBytes, err := json.Marshal(payload)
		if err == nil {
			taskJob := asynq.NewTask(jobs.TypeTaskSubmit, payloadBytes)
			_, err = jobs.AsynqClient.Enqueue(taskJob, asynq.Queue("critical"), asynq.MaxRetry(3))
			if err != nil {
				log.Printf("Warning: failed to enqueue background task validation: %v", err)
			}
		}
	}

	c.JSON(http.StatusOK, gin.H{
		"message":    "Submission successfully registered and enqueued for file validation",
		"submission": submission,
	})
}

// GetSubmissions retrieves list of submissions (Siber & Admin access)
func (h *SubmissionHandler) GetSubmissions(c *gin.Context) {
	var subs []models.Submission
	query := database.DB.Preload("User").Preload("Task")

	// Filter by Task ID
	if taskIDStr := c.Query("task_id"); taskIDStr != "" {
		if taskID, err := strconv.Atoi(taskIDStr); err == nil {
			query = query.Where("task_id = ?", taskID)
		}
	}

	// Filter by Status
	if status := c.Query("status"); status != "" {
		query = query.Where("status = ?", status)
	}

	if err := query.Find(&subs).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"message": "Failed to retrieve submissions"})
		return
	}

	c.JSON(http.StatusOK, subs)
}

// GradeSubmissionRequest defines the payload for grading a task submission
type GradeSubmissionRequest struct {
	Status   string   `json:"status" binding:"required"` // Approved, Rejected, Revisi
	Grade    *float64 `json:"grade"`
	Feedback string   `json:"feedback"`
}

// GradeSubmission handles reviewing, grading, and approving submissions (Siber access)
func (h *SubmissionHandler) GradeSubmission(c *gin.Context) {
	id, err := strconv.Atoi(c.Param("id"))
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"message": "Invalid submission ID"})
		return
	}

	var req GradeSubmissionRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"message": "Invalid request payload. status is required."})
		return
	}

	if req.Status != "Approved" && req.Status != "Rejected" && req.Status != "Revisi" {
		c.JSON(http.StatusBadRequest, gin.H{"message": "Invalid status value. Must be Approved, Rejected, or Revisi"})
		return
	}

	var sub models.Submission
	if err := database.DB.First(&sub, id).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"message": "Submission not found"})
		return
	}

	// Get currently logged-in Siber's user ID from context
	gradedByVal, _ := c.Get("user_id")
	gradedByID := gradedByVal.(uint)

	// Update fields
	sub.Status = req.Status
	sub.Grade = req.Grade
	sub.Feedback = req.Feedback
	sub.GradedByID = &gradedByID

	if err := database.DB.Save(&sub).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"message": "Failed to update grade"})
		return
	}

	c.JSON(http.StatusOK, gin.H{
		"message":    "Submission graded successfully",
		"submission": sub,
	})
}

// GetGroupProgress retrieves list of submissions for a group (PK access)
func (h *SubmissionHandler) GetGroupProgress(c *gin.Context) {
	userIDVal, exists := c.Get("user_id")
	if !exists {
		c.JSON(http.StatusUnauthorized, gin.H{"message": "User not authenticated"})
		return
	}
	userID := userIDVal.(uint)

	// 1. Fetch Group assigned to this PK
	var group models.Group
	if err := database.DB.Where("pk_id = ?", userID).First(&group).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"message": "PK is not assigned to any group"})
		return
	}

	// 2. Fetch list of student IDs in this group
	var studentIDs []uint
	if err := database.DB.Model(&models.User{}).Where("group_id = ?", group.ID).Pluck("id", &studentIDs).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"message": "Failed to retrieve group students"})
		return
	}

	if len(studentIDs) == 0 {
		c.JSON(http.StatusOK, []models.Submission{})
		return
	}

	// 3. Preload and fetch submissions by group students
	var subs []models.Submission
	if err := database.DB.Preload("User").Preload("Task").Where("user_id IN ?", studentIDs).Find(&subs).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"message": "Failed to retrieve group submissions"})
		return
	}

	c.JSON(http.StatusOK, subs)
}

