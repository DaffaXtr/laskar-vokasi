package handlers

import (
	"log"
	"net/http"
	"strconv"
	"time"

	"github.com/gin-gonic/gin"
	"simo/database"
	"simo/internal/models"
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
	var tasks []models.Task
	if err := database.DB.Preload("Attachments").Find(&tasks).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"message": "Failed to retrieve tasks"})
		return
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

	// If requester is Mahasiswa, check if they have submitted work
	role, exists := c.Get("role")
	if exists && role.(string) == "Mahasiswa" {
		userIDVal, _ := c.Get("user_id")
		userID := userIDVal.(uint)

		var sub models.Submission
		if err := database.DB.Where("task_id = ? AND user_id = ?", task.ID, userID).First(&sub).Error; err == nil {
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

	c.JSON(http.StatusOK, gin.H{"message": "Task deleted successfully"})
}

