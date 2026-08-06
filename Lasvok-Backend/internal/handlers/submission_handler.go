package handlers

import (
	"encoding/json"
	"errors"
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
	"github.com/hibiken/asynq"
	"gorm.io/gorm"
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
		c.JSON(http.StatusUnauthorized, gin.H{"message": "Pengguna tidak terautentikasi."})
		return
	}
	userID := userIDVal.(uint)

	var req UploadURLRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"message": "Format permintaan tidak valid. task_id dan file_name wajib diisi."})
		return
	}

	// 1. Verify task exists and deadline has not passed
	var task models.Task
	if err := database.DB.First(&task, req.TaskID).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"message": "Tugas tidak ditemukan."})
		return
	}

	if time.Now().After(task.Deadline) {
		c.JSON(http.StatusBadRequest, gin.H{"message": "Tidak dapat mengunggah file: batas waktu pengumpulan tugas telah lewat."})
		return
	}

	// --- Security Validation: File Type Exclusion ---
	allowedExts := map[string]bool{
		".pdf":  true,
		".zip":  true,
		".png":  true,
		".jpg":  true,
		".jpeg": true,
	}
	ext := strings.ToLower(filepath.Ext(req.FileName))
	if !allowedExts[ext] {
		c.JSON(http.StatusBadRequest, gin.H{"message": "Format dokumen tugas tidak diizinkan. Hanya file .pdf, .zip, .png, .jpg, .jpeg yang diperbolehkan."})
		return
	}
	// --- End Security Validation ---

	// 2. Generate a unique S3 object key
	timestamp := time.Now().Unix()
	baseName := filepath.Base(req.FileName)
	sanitizedName := strings.ReplaceAll(baseName, " ", "_")
	objectKey := fmt.Sprintf("submissions/task_%d/user_%d_%d_%s", req.TaskID, userID, timestamp, sanitizedName)

	// 3. Request pre-signed URL from storage client
	if storage.StorageClient == nil {
		c.JSON(http.StatusInternalServerError, gin.H{"message": "Layanan penyimpanan S3 belum diinisialisasi."})
		return
	}

	uploadURL, err := storage.StorageClient.GeneratePresignedUploadURL(c.Request.Context(), objectKey, 15*time.Minute)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"message": "Gagal membuat URL upload. Silakan coba lagi."})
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

// processSubmission handles verifying deadline, saving/updating submission record in DB, dispatching background validation job, and generating presigned URL.
func (h *SubmissionHandler) processSubmission(c *gin.Context, taskID, userID uint, objectKey string) (*models.Submission, int, string) {
	// 1. Verify task exists and deadline has not passed
	var task models.Task
	if err := database.DB.First(&task, taskID).Error; err != nil {
		return nil, http.StatusNotFound, "Tugas tidak ditemukan."
	}

	if time.Now().After(task.Deadline) {
		return nil, http.StatusBadRequest, "Batas waktu pengumpulan tugas telah lewat."
	}

	// 2. Check if a submission already exists for this task + user (for re-submitting revisions)
	var submission models.Submission
	err := database.DB.Where("task_id = ? AND user_id = ?", taskID, userID).First(&submission).Error

	if err == nil {
		// Update existing record and reset state to Pending
		submission.FileURL = objectKey
		submission.Status = "Pending"
		submission.Grade = nil
		submission.Feedback = ""
		submission.GradedByID = nil
		if err := database.DB.Save(&submission).Error; err != nil {
			return nil, http.StatusInternalServerError, "Gagal memperbarui data pengumpulan."
		}
	} else {
		// Create a brand new submission
		submission = models.Submission{
			TaskID:  taskID,
			UserID:  userID,
			FileURL: objectKey,
			Status:  "Pending",
		}
		if err := database.DB.Create(&submission).Error; err != nil {
			return nil, http.StatusInternalServerError, "Gagal menyimpan data pengumpulan."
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

	// Generate temporary pre-signed download URL for the client response
	if storage.StorageClient != nil && submission.FileURL != "" {
		if presignedURL, err := storage.StorageClient.GeneratePresignedDownloadURL(c.Request.Context(), submission.FileURL, 1*time.Hour); err == nil {
			submission.FileURL = presignedURL
		}
	}

	return &submission, http.StatusOK, ""
}

// SubmitTask registers a task submission metadata and enqueues background validation
func (h *SubmissionHandler) SubmitTask(c *gin.Context) {
	userIDVal, exists := c.Get("user_id")
	if !exists {
		c.JSON(http.StatusUnauthorized, gin.H{"message": "Pengguna tidak terautentikasi."})
		return
	}
	userID := userIDVal.(uint)

	var req SubmitTaskRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"message": "Format permintaan tidak valid. task_id dan object_key wajib diisi."})
		return
	}

	submission, status, errMsg := h.processSubmission(c, req.TaskID, userID, req.ObjectKey)
	if errMsg != "" {
		c.JSON(status, gin.H{"message": errMsg})
		return
	}

	c.JSON(http.StatusOK, gin.H{
		"message":    "Tugas berhasil dikumpulkan dan sedang divalidasi.",
		"submission": submission,
	})
}

// GetSubmissions retrieves list of submissions (Siber & Admin access)
func (h *SubmissionHandler) GetSubmissions(c *gin.Context) {
	var subs []models.Submission
	query := database.DB.Preload("User").Preload("User.Group").Preload("Task")
	// Filter by Task ID
	if taskIDStr := c.Query("task_id"); taskIDStr != "" {
		if taskID, err := strconv.Atoi(taskIDStr); err == nil {
			query = query.Where("submissions.task_id = ?", taskID)
		}
	}

	// Filter by Status
	if status := c.Query("status"); status != "" {
		query = query.Where("submissions.status = ?", status)
	}

	// Filter by Group ID
	if groupIDStr := c.Query("group_id"); groupIDStr != "" {
		if groupID, err := strconv.Atoi(groupIDStr); err == nil {
			query = query.Joins("JOIN users ON users.id = submissions.user_id").Where("users.group_id = ?", groupID)
		}
	}
	// --- Pagination ---
	page := 1
	limit := 10

	if pageStr := c.Query("page"); pageStr != "" {
		if p, err := strconv.Atoi(pageStr); err == nil && p > 0 {
			page = p
		}
	}
	if limitStr := c.Query("limit"); limitStr != "" {
		if l, err := strconv.Atoi(limitStr); err == nil && l > 0 {
			limit = l
		}
	}
	offset := (page - 1) * limit

	var total int64
	// Gunakan session clone agar modifikasi query limit tidak mempengaruhi pencatatan total count
	tx := query.Session(&gorm.Session{})
	if err := tx.Model(&models.Submission{}).Count(&total).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"message": "Gagal menghitung jumlah pengumpulan."})
		return
	}

	if err := query.Limit(limit).Offset(offset).Find(&subs).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"message": "Gagal mengambil data pengumpulan tugas."})
		return
	}

	// Generate temporary pre-signed download URLs for matching submissions
	if storage.StorageClient != nil {
		for i := range subs {
			if subs[i].FileURL != "" {
				if presignedURL, err := storage.StorageClient.GeneratePresignedDownloadURL(c.Request.Context(), subs[i].FileURL, 1*time.Hour); err == nil {
					subs[i].FileURL = presignedURL
				}
			}
		}
	}

	c.JSON(http.StatusOK, gin.H{
		"data":  subs,
		"total": total,
		"page":  page,
		"limit": limit,
	})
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
		c.JSON(http.StatusBadRequest, gin.H{"message": "ID pengumpulan tidak valid."})
		return
	}

	var req GradeSubmissionRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"message": "Format permintaan tidak valid. status wajib diisi."})
		return
	}

	if req.Status != "Approved" && req.Status != "Rejected" && req.Status != "Revisi" {
		c.JSON(http.StatusBadRequest, gin.H{"message": "Nilai status tidak valid. Harus: Approved, Rejected, atau Revisi."})
		return
	}

	var sub models.Submission
	if err := database.DB.First(&sub, id).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"message": "Data pengumpulan tidak ditemukan."})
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
		c.JSON(http.StatusInternalServerError, gin.H{"message": "Gagal menyimpan penilaian."})
		return
	}

	c.JSON(http.StatusOK, gin.H{
		"message":    "Pengumpulan berhasil dinilai.",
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
	var pkUser models.User

	if err := database.DB.First(&pkUser, userID).Error; err != nil {
		if errors.Is(err, gorm.ErrRecordNotFound) {
			c.JSON(http.StatusUnauthorized, gin.H{"message": "User not found"})
		} else {
			c.JSON(http.StatusInternalServerError, gin.H{"message": "Failed to retrieve user profile"})
		}
		return
	}

	if pkUser.GroupID != nil {
		if err := database.DB.First(&group, *pkUser.GroupID).Error; err != nil && !errors.Is(err, gorm.ErrRecordNotFound) {
			c.JSON(http.StatusInternalServerError, gin.H{"message": "Failed to retrieve group details"})
			return
		}
	}

	// Fallback to querying group by pk_id if not found via GroupID
	if group.ID == 0 {
		if err := database.DB.Where("pk_id = ?", userID).First(&group).Error; err != nil {
			if errors.Is(err, gorm.ErrRecordNotFound) {
				c.JSON(http.StatusNotFound, gin.H{"message": "PK is not assigned to any group"})
			} else {
				c.JSON(http.StatusInternalServerError, gin.H{"message": "Failed to query assigned group"})
			}
			return
		}
	}

	// 2. Fetch list of tasks
	var tasks []models.Task
	if err := database.DB.Order("id ASC").Find(&tasks).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"message": "Failed to retrieve tasks"})
		return
	}
	totalTasks := len(tasks)

	// 3. Fetch list of students (Mahasiswa) in this group
	var mhsRole models.Role
	if err := database.DB.Where("name = ?", "Mahasiswa").First(&mhsRole).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"message": "Failed to retrieve Mahasiswa role"})
		return
	}

	var students []models.User
	if err := database.DB.Preload("ProgramStudi").Where("group_id = ? AND role_id = ?", group.ID, mhsRole.ID).Order("name ASC").Find(&students).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"message": "Failed to retrieve group students"})
		return
	}

	if len(students) == 0 {
		c.JSON(http.StatusOK, []interface{}{})
		return
	}

	// 4. Preload and fetch submissions by group students
	var studentIDs []uint
	for _, s := range students {
		studentIDs = append(studentIDs, s.ID)
	}

	var subs []models.Submission
	if err := database.DB.Preload("Task").Where("user_id IN ?", studentIDs).Find(&subs).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"message": "Failed to retrieve group submissions"})
		return
	}

	// Map user_id -> submissions
	subMap := make(map[uint][]models.Submission)
	for _, sub := range subs {
		subMap[sub.UserID] = append(subMap[sub.UserID], sub)
	}

	// 5. Aggregate responses
	type SubmissionProgressResponse struct {
		TaskTitle string `json:"taskTitle"`
		Status    string `json:"status"`
		Score     *int   `json:"score,omitempty"`
	}

	type StudentProgressResponse struct {
		ID             uint                         `json:"id"`
		NIM            string                       `json:"nim"`
		Nama           string                       `json:"nama"`
		WhatsApp       string                       `json:"whatsapp"`
		PhotoURL       string                       `json:"photo_url"`
		ProgramStudi   string                       `json:"program_studi"`
		TasksCompleted int                          `json:"tasksCompleted"`
		TotalTasks     int                          `json:"totalTasks"`
		Submissions    []SubmissionProgressResponse `json:"submissions"`
	}

	var resp []StudentProgressResponse
	for _, s := range students {

		completedCount := 0
		var subResponses []SubmissionProgressResponse

		for _, t := range tasks {
			var foundSub *models.Submission
			if sList, ok := subMap[s.ID]; ok {
				for _, sub := range sList {
					if sub.TaskID == t.ID {
						foundSub = &sub
						break
					}
				}
			}

			status := "Belum Mengumpulkan"
			var score *int
			if foundSub != nil {
				status = foundSub.Status
				if foundSub.Grade != nil {
					val := int(*foundSub.Grade)
					score = &val
				}
				if status == "Approved" {
					completedCount++
				}
			}

			subResp := SubmissionProgressResponse{
				TaskTitle: t.Title,
				Status:    status,
				Score:     score,
			}
			subResponses = append(subResponses, subResp)
		}

		prodiName := "-"
		if s.ProgramStudi != nil {
			prodiName = s.ProgramStudi.Name
		}

		userPhotoURL := s.PhotoURL
		if storage.StorageClient != nil && userPhotoURL != "" {
			if presignedURL, err := storage.StorageClient.GeneratePresignedDownloadURL(c.Request.Context(), userPhotoURL, 1*time.Hour); err == nil {
				userPhotoURL = presignedURL
			}
		}

		resp = append(resp, StudentProgressResponse{
			ID:             s.ID,
			NIM:            s.NIM,
			Nama:           s.Name,
			WhatsApp:       s.WhatsApp,
			PhotoURL:       userPhotoURL,
			ProgramStudi:   prodiName,
			TasksCompleted: completedCount,
			TotalTasks:     totalTasks,
			Submissions:    subResponses,
		})
	}

	c.JSON(http.StatusOK, resp)
}

// UploadTaskDirect handles multipart file upload from frontend and pushes to S3 directly
func (h *SubmissionHandler) UploadTaskDirect(c *gin.Context) {
	// 1. Get user ID from context
	userIDVal, exists := c.Get("user_id")
	if !exists {
		c.JSON(http.StatusUnauthorized, gin.H{"message": "User not authenticated"})
		return
	}
	userID := userIDVal.(uint)

	// 2. Parse form-data
	taskIDStr := c.PostForm("task_id")
	taskIDInt, err := strconv.Atoi(taskIDStr)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"message": "Invalid task_id"})
		return
	}
	taskID := uint(taskIDInt)

	file, err := c.FormFile("file")
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"message": "File is required"})
		return
	}

	// 3. Verify task exists and deadline has not passed
	var task models.Task
	if err := database.DB.First(&task, taskID).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"message": "Task not found"})
		return
	}

	if time.Now().After(task.Deadline) {
		c.JSON(http.StatusBadRequest, gin.H{"message": "Cannot upload file: The deadline for this task has passed"})
		return
	}

	// 4. Open multipart file content
	fileContent, err := file.Open()
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"message": "Failed to read upload file"})
		return
	}
	defer fileContent.Close()

	// 5. Generate a unique S3 object key
	timestamp := time.Now().Unix()
	baseName := filepath.Base(file.Filename)
	sanitizedName := strings.ReplaceAll(baseName, " ", "_")
	objectKey := fmt.Sprintf("submissions/task_%d/user_%d_%d_%s", taskID, userID, timestamp, sanitizedName)

	// 6. Upload directly to S3
	if storage.StorageClient == nil {
		c.JSON(http.StatusInternalServerError, gin.H{"message": "S3 storage service is not initialized"})
		return
	}

	_, err = storage.StorageClient.Client.PutObject(c.Request.Context(), &s3.PutObjectInput{
		Bucket:      aws.String(storage.StorageClient.Bucket),
		Key:         aws.String(objectKey),
		Body:        fileContent,
		ContentType: aws.String(file.Header.Get("Content-Type")),
	})
	if err != nil {
		log.Printf("Direct S3 upload failed: %v", err)
		c.JSON(http.StatusInternalServerError, gin.H{"message": "Failed to upload file to S3 storage"})
		return
	}

	// 6. Process submission record (save DB, enqueue validation, generate presigned URL)
	submission, status, errMsg := h.processSubmission(c, taskID, userID, objectKey)
	if errMsg != "" {
		c.JSON(status, gin.H{"message": errMsg})
		return
	}

	c.JSON(http.StatusOK, gin.H{
		"message":    "Submission successfully registered and enqueued for file validation",
		"submission": submission,
	})
}


