package handlers

import (
	"encoding/csv"
	"encoding/json"
	"fmt"
	"log"
	"net/http"
	"strconv"
	"strings"
	"time"

	"github.com/gin-gonic/gin"
	"github.com/google/uuid"
	"github.com/hibiken/asynq"
	"github.com/xuri/excelize/v2"
	"golang.org/x/crypto/bcrypt"
	"simo/database"
	"simo/internal/jobs"
	"simo/internal/middleware"
	"simo/internal/models"
	"simo/pkg/redis"
)

// UserHandler holds dependencies for user management
type UserHandler struct{}

// NewUserHandler creates a new instance of UserHandler
func NewUserHandler() *UserHandler {
	return &UserHandler{}
}

// CompleteProfileRequest defines the structure for profile completion payload
type CompleteProfileRequest struct {
	WhatsApp string `json:"whatsapp" binding:"required"`
	PhotoURL string `json:"photo_url" binding:"required"`
}

// CompleteProfile handles student completing their profile details
func (h *UserHandler) CompleteProfile(c *gin.Context) {
	userIDVal, exists := c.Get("user_id")
	if !exists {
		c.JSON(http.StatusUnauthorized, gin.H{"message": "User not authenticated"})
		return
	}
	userID := userIDVal.(uint)

	var req CompleteProfileRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"message": "Invalid request payload. whatsapp and photo_url are required."})
		return
	}

	// 1. Update user profile information
	if err := database.DB.Model(&models.User{}).Where("id = ?", userID).Updates(map[string]interface{}{
		"whats_app":           req.WhatsApp,
		"photo_url":           req.PhotoURL,
		"is_profile_complete": true,
	}).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"message": "Failed to update profile"})
		return
	}

	// 2. Fetch updated user details to regenerate token
	var user models.User
	if err := database.DB.Preload("Role").First(&user, userID).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"message": "Failed to retrieve updated user"})
		return
	}

	// 3. Generate updated JWT token
	token, err := middleware.GenerateToken(user.ID, user.NIM, user.Role.Name, user.IsFirstLogin, user.IsProfileComplete)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"message": "Failed to generate updated session token"})
		return
	}

	c.JSON(http.StatusOK, gin.H{
		"message": "Profile completed successfully",
		"token":   token,
		"user": gin.H{
			"id":                  user.ID,
			"nim":                 user.NIM,
			"name":                user.Name,
			"role":                user.Role.Name,
			"is_first_login":      user.IsFirstLogin,
			"is_profile_complete": user.IsProfileComplete,
		},
	})
}

// UpdateProfileRequest defines payload for user-self update profile settings
type UpdateProfileRequest struct {
	Name     string `json:"name"`
	WhatsApp string `json:"whatsapp"`
	PhotoURL string `json:"photo_url"`
}

// UpdateProfile handles a user updating their own profile details
func (h *UserHandler) UpdateProfile(c *gin.Context) {
	userIDVal, exists := c.Get("user_id")
	if !exists {
		c.JSON(http.StatusUnauthorized, gin.H{"message": "User not authenticated"})
		return
	}
	userID := userIDVal.(uint)

	var req UpdateProfileRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"message": "Invalid request payload"})
		return
	}

	updates := map[string]interface{}{}
	if req.Name != "" {
		updates["name"] = req.Name
	}
	if req.WhatsApp != "" {
		updates["whats_app"] = req.WhatsApp
	}
	if req.PhotoURL != "" {
		updates["photo_url"] = req.PhotoURL
	}

	if len(updates) > 0 {
		if err := database.DB.Model(&models.User{}).Where("id = ?", userID).Updates(updates).Error; err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"message": "Failed to update profile"})
			return
		}
	}

	// Fetch updated user details to regenerate token
	var user models.User
	if err := database.DB.Preload("Role").Preload("Group").First(&user, userID).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"message": "Failed to retrieve updated user"})
		return
	}

	// Regenerate JWT token
	token, err := middleware.GenerateToken(user.ID, user.NIM, user.Role.Name, user.IsFirstLogin, user.IsProfileComplete)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"message": "Failed to generate updated session token"})
		return
	}

	c.JSON(http.StatusOK, gin.H{
		"message": "Profile updated successfully",
		"token":   token,
		"user": gin.H{
			"id":                  user.ID,
			"nim":                 user.NIM,
			"name":                user.Name,
			"role":                user.Role.Name,
			"is_first_login":      user.IsFirstLogin,
			"is_profile_complete": user.IsProfileComplete,
			"whats_app":           user.WhatsApp,
			"photo_url":           user.PhotoURL,
		},
	})
}

// ResetPasswordRequest defines the structure for mandatory password change payload
type ResetPasswordRequest struct {
	NewPassword     string `json:"new_password" binding:"required,min=6"`
	ConfirmPassword string `json:"confirm_password" binding:"required,eqfield=NewPassword"`
}

// ForceResetPassword handles mandatory password change on first login
func (h *UserHandler) ForceResetPassword(c *gin.Context) {
	userIDVal, exists := c.Get("user_id")
	if !exists {
		c.JSON(http.StatusUnauthorized, gin.H{"message": "User not authenticated"})
		return
	}
	userID := userIDVal.(uint)

	var req ResetPasswordRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"message": "Invalid request payload. new_password (min 6 chars) and confirm_password must match."})
		return
	}

	// 1. Hash new password
	hashedPassword, err := bcrypt.GenerateFromPassword([]byte(req.NewPassword), bcrypt.DefaultCost)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"message": "Failed to encrypt password"})
		return
	}

	// 2. Update user password and flag
	if err := database.DB.Model(&models.User{}).Where("id = ?", userID).Updates(map[string]interface{}{
		"password":       string(hashedPassword),
		"is_first_login": false,
	}).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"message": "Failed to update password"})
		return
	}

	// 3. Fetch updated user details to regenerate token
	var user models.User
	if err := database.DB.Preload("Role").First(&user, userID).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"message": "Failed to retrieve updated user"})
		return
	}

	// 4. Generate updated JWT token
	token, err := middleware.GenerateToken(user.ID, user.NIM, user.Role.Name, user.IsFirstLogin, user.IsProfileComplete)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"message": "Failed to generate updated session token"})
		return
	}

	c.JSON(http.StatusOK, gin.H{
		"message": "Password updated successfully",
		"token":   token,
		"user": gin.H{
			"id":                  user.ID,
			"nim":                 user.NIM,
			"name":                user.Name,
			"role":                user.Role.Name,
			"is_first_login":      user.IsFirstLogin,
			"is_profile_complete": user.IsProfileComplete,
		},
	})
}

// CreateUserRequest defines payload for Admin single user creation
type CreateUserRequest struct {
	NIM            string `json:"nim" binding:"required"`
	Name           string `json:"name" binding:"required"`
	Password       string `json:"password" binding:"required,min=6"`
	RoleID         uint   `json:"role_id" binding:"required"`
	GroupID        *uint  `json:"group_id"`
	ProgramStudiID *uint  `json:"program_studi_id"`
	WhatsApp       string `json:"whatsapp"`
}

// CreateUser handles single user creation (Admin only)
func (h *UserHandler) CreateUser(c *gin.Context) {
	var req CreateUserRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"message": "Invalid payload. nim, name, password (min 6 chars), and role_id are required."})
		return
	}

	// 1. Check if role exists
	var role models.Role
	if err := database.DB.First(&role, req.RoleID).Error; err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"message": "Role not found"})
		return
	}

	// 2. Hash password
	hashedPassword, err := bcrypt.GenerateFromPassword([]byte(req.Password), bcrypt.DefaultCost)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"message": "Failed to encrypt password"})
		return
	}

	// 3. Create user
	newUser := models.User{
		NIM:               req.NIM,
		Name:              req.Name,
		Password:          string(hashedPassword),
		RoleID:            req.RoleID,
		GroupID:           req.GroupID,
		ProgramStudiID:    req.ProgramStudiID,
		WhatsApp:          req.WhatsApp,
		IsFirstLogin:      true,
		IsProfileComplete: false,
	}

	if err := database.DB.Create(&newUser).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"message": "Failed to create user. NIM might already exist."})
		return
	}

	c.JSON(http.StatusCreated, gin.H{
		"message": "User created successfully",
		"user": gin.H{
			"id":   newUser.ID,
			"nim":  newUser.NIM,
			"name": newUser.Name,
			"role": role.Name,
		},
	})
}

// GetUsers retrieves list of users with pagination/filtering (Admin only)
func (h *UserHandler) GetUsers(c *gin.Context) {
	var users []models.User
	query := database.DB.Preload("Role").Preload("Group").Preload("ProgramStudi")

	// Filter by Role ID
	if roleIDStr := c.Query("role_id"); roleIDStr != "" {
		if roleID, err := strconv.Atoi(roleIDStr); err == nil {
			query = query.Where("role_id = ?", roleID)
		}
	}

	// Filter by Search Keyword (NIM or Name)
	if search := c.Query("search"); search != "" {
		query = query.Where("nim LIKE ? OR name LIKE ?", "%"+search+"%", "%"+search+"%")
	}

	// Count Total Rows matching criteria
	var total int64
	if err := query.Model(&models.User{}).Count(&total).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"message": "Failed to count users"})
		return
	}

	// Paginasi
	page, _ := strconv.Atoi(c.DefaultQuery("page", "1"))
	limit, _ := strconv.Atoi(c.DefaultQuery("limit", "10"))
	if page < 1 {
		page = 1
	}
	if limit < 1 {
		limit = 10
	}
	offset := (page - 1) * limit

	if err := query.Limit(limit).Offset(offset).Find(&users).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"message": "Failed to retrieve users"})
		return
	}

	c.JSON(http.StatusOK, gin.H{
		"data":  users,
		"total": total,
		"page":  page,
		"limit": limit,
	})
}

// UpdateUserRequest defines payload for updating a user
type UpdateUserRequest struct {
	Name           string `json:"name"`
	RoleID         uint   `json:"role_id"`
	GroupID        *uint  `json:"group_id"`
	ProgramStudiID *uint  `json:"program_studi_id"`
	WhatsApp       string `json:"whatsapp"`
}

// UpdateUser handles updating user records (Admin only)
func (h *UserHandler) UpdateUser(c *gin.Context) {
	id, err := strconv.Atoi(c.Param("id"))
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"message": "Invalid user ID"})
		return
	}

	var user models.User
	if err := database.DB.First(&user, id).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"message": "User not found"})
		return
	}

	var req UpdateUserRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"message": "Invalid request payload"})
		return
	}

	updates := map[string]interface{}{}
	if req.Name != "" {
		updates["name"] = req.Name
	}
	if req.RoleID != 0 {
		// Check if new role exists
		var role models.Role
		if err := database.DB.First(&role, req.RoleID).Error; err != nil {
			c.JSON(http.StatusBadRequest, gin.H{"message": "New role not found"})
			return
		}
		updates["role_id"] = req.RoleID
	}
	updates["group_id"] = req.GroupID
	updates["program_studi_id"] = req.ProgramStudiID
	if req.WhatsApp != "" {
		updates["whats_app"] = req.WhatsApp
	}

	if err := database.DB.Model(&user).Updates(updates).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"message": "Failed to update user"})
		return
	}

	c.JSON(http.StatusOK, gin.H{"message": "User updated successfully"})
}

// DeleteUser handles user soft deletion (Admin only)
func (h *UserHandler) DeleteUser(c *gin.Context) {
	id, err := strconv.Atoi(c.Param("id"))
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"message": "Invalid user ID"})
		return
	}

	if err := database.DB.Delete(&models.User{}, id).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"message": "Failed to delete user"})
		return
	}

	c.JSON(http.StatusOK, gin.H{"message": "User deleted successfully"})
}

// BulkImport handles bulk user provisioning via Excel upload (Admin only)
func (h *UserHandler) BulkImport(c *gin.Context) {
	file, err := c.FormFile("file")
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"message": "Missing file in form data under 'file' key"})
		return
	}

	src, err := file.Open()
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"message": "Failed to open uploaded file"})
		return
	}
	defer src.Close()

	// Open Excel reader
	f, err := excelize.OpenReader(src)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"message": "Invalid Excel file format"})
		return
	}
	defer f.Close()

	sheetName := f.GetSheetName(0)
	rows, err := f.GetRows(sheetName)
	if err != nil || len(rows) < 2 {
		c.JSON(http.StatusBadRequest, gin.H{"message": "Excel sheet is empty or missing headers"})
		return
	}

	var students []jobs.StudentRow
	for i, row := range rows {
		if i == 0 { // Skip header row
			continue
		}
		if len(row) < 2 {
			continue
		}
		nim := strings.TrimSpace(row[0])
		name := strings.TrimSpace(row[1])
		if nim == "" || name == "" {
			continue
		}
		students = append(students, jobs.StudentRow{
			NIM:  nim,
			Name: name,
		})
	}

	if len(students) == 0 {
		c.JSON(http.StatusBadRequest, gin.H{"message": "No valid student records (NIM, Name) found in Excel sheet"})
		return
	}

	// Generate a unique Job ID for this import session
	jobID := uuid.New().String()

	// Prepare payload for Asynq job
	payload := jobs.PasswordGeneratePayload{
		JobID:    jobID,
		Students: students,
	}
	payloadBytes, err := json.Marshal(payload)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"message": "Failed to prepare background job payload"})
		return
	}

	// Enqueue Asynq task
	task := asynq.NewTask(jobs.TypePasswordGenerate, payloadBytes)
	info, err := jobs.AsynqClient.Enqueue(task, asynq.Queue("default"), asynq.MaxRetry(3))
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"message": "Failed to dispatch background password generation task"})
		return
	}
	log.Printf(" [*] Enqueued background password generate task: id=%s queue=%s", info.ID, info.Queue)

	c.JSON(http.StatusAccepted, gin.H{
		"message": "Excel parsing successful. User provisioning has been dispatched in the background.",
		"job_id":  jobID,
		"count":   len(students),
	})
}

// ExportCredentials handles exporting newly created user credentials for panitia (Admin only)
func (h *UserHandler) ExportCredentials(c *gin.Context) {
	jobID := c.Query("job_id")
	if jobID == "" {
		c.JSON(http.StatusBadRequest, gin.H{"message": "job_id query parameter is required"})
		return
	}

	// Fetch credentials from Redis cache
	redisKey := fmt.Sprintf("import_credentials:%s", jobID)
	var credsJSON string
	if redis.RedisClient != nil {
		var err error
		credsJSON, err = redis.RedisClient.Get(c.Request.Context(), redisKey).Result()
		if err != nil {
			c.JSON(http.StatusNotFound, gin.H{"message": "Credentials not found or expired. They are only available for 2 hours after import."})
			return
		}
	} else {
		c.JSON(http.StatusInternalServerError, gin.H{"message": "Redis cache is unavailable"})
		return
	}

	type Credential struct {
		NIM      string `json:"nim"`
		Name     string `json:"name"`
		Password string `json:"password"`
	}
	var creds []Credential
	if err := json.Unmarshal([]byte(credsJSON), &creds); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"message": "Failed to parse cached credentials payload"})
		return
	}

	// Set CSV Response headers
	c.Header("Content-Disposition", fmt.Sprintf("attachment; filename=credentials-%s.csv", jobID))
	c.Header("Content-Type", "text/csv")

	writer := csv.NewWriter(c.Writer)
	// Write header row
	writer.Write([]string{"NIM", "Nama", "Password"})

	// Write data rows
	for _, cred := range creds {
		writer.Write([]string{cred.NIM, cred.Name, cred.Password})
	}
	writer.Flush()
}

// GetDashboardStats returns high-level system statistics (Admin only)
func (h *UserHandler) GetDashboardStats(c *gin.Context) {
	ctx := c.Request.Context()
	redisKey := "admin_dashboard_stats"

	// 1. Try reading from Redis cache
	if redis.RedisClient != nil {
		statsJSON, err := redis.RedisClient.Get(ctx, redisKey).Result()
		if err == nil && statsJSON != "" {
			c.Header("X-Cache", "HIT")
			c.Data(http.StatusOK, "application/json", []byte(statsJSON))
			return
		}
	}

	c.Header("X-Cache", "MISS")

	// 2. Fetch statistics from Database
	// Total Mahasiswa
	var mhsRole models.Role
	var totalStudents int64
	if err := database.DB.Where("name = ?", "Mahasiswa").First(&mhsRole).Error; err == nil {
		database.DB.Model(&models.User{}).Where("role_id = ?", mhsRole.ID).Count(&totalStudents)
	}

	// Total Tasks
	var totalTasks int64
	database.DB.Model(&models.Task{}).Count(&totalTasks)

	// Submissions counts by status
	var approvedCount int64
	var pendingCount int64
	var rejectedCount int64
	var revisiCount int64

	database.DB.Model(&models.Submission{}).Where("status = ?", "Approved").Count(&approvedCount)
	database.DB.Model(&models.Submission{}).Where("status = ?", "Pending").Count(&pendingCount)
	database.DB.Model(&models.Submission{}).Where("status = ?", "Rejected").Count(&rejectedCount)
	database.DB.Model(&models.Submission{}).Where("status = ?", "Revisi").Count(&revisiCount)

	// Calculate weekly trend (last 7 days)
	var categories []string
	var uploaded []int64
	var approved []int64

	daysIndo := map[time.Weekday]string{
		time.Sunday:    "Minggu",
		time.Monday:    "Senin",
		time.Tuesday:   "Selasa",
		time.Wednesday: "Rabu",
		time.Thursday:  "Kamis",
		time.Friday:    "Jumat",
		time.Saturday:  "Sabtu",
	}

	now := time.Now()
	for i := 6; i >= 0; i-- {
		d := now.AddDate(0, 0, -i)
		startOfDay := time.Date(d.Year(), d.Month(), d.Day(), 0, 0, 0, 0, d.Location())
		endOfDay := time.Date(d.Year(), d.Month(), d.Day(), 23, 59, 59, 999999999, d.Location())

		categories = append(categories, daysIndo[d.Weekday()])

		var upCount int64
		database.DB.Model(&models.Submission{}).
			Where("created_at >= ? AND created_at <= ?", startOfDay, endOfDay).
			Count(&upCount)
		uploaded = append(uploaded, upCount)

		var appCount int64
		database.DB.Model(&models.Submission{}).
			Where("created_at >= ? AND created_at <= ? AND status = ?", startOfDay, endOfDay, "Approved").
			Count(&appCount)
		approved = append(approved, appCount)
	}

	// Calculate unique students who have submitted
	var studentsWithSubmissions int64
	database.DB.Model(&models.Submission{}).Distinct("user_id").Count(&studentsWithSubmissions)

	belumKumpul := totalStudents - studentsWithSubmissions
	var submissionRatio float64
	if totalStudents > 0 {
		submissionRatio = (float64(studentsWithSubmissions) * 100.0) / float64(totalStudents)
	}

	// Combine stats into response map
	stats := gin.H{
		"total_students": totalStudents,
		"total_tasks":    totalTasks,
		"submissions": gin.H{
			"approved": approvedCount,
			"pending":  pendingCount,
			"rejected": rejectedCount,
			"revisi":   revisiCount,
		},
		"weekly_trend": gin.H{
			"categories": categories,
			"uploaded":   uploaded,
			"approved":   approved,
		},
		"submission_target": gin.H{
			"ratio":              submissionRatio,
			"students_submitted": studentsWithSubmissions,
			"students_pending":   belumKumpul,
		},
		"generated_at": time.Now().Format(time.RFC3339),
	}

	// 3. Save to Redis cache (1 minute TTL)
	if redis.RedisClient != nil {
		statsBytes, err := json.Marshal(stats)
		if err == nil {
			redis.RedisClient.Set(ctx, redisKey, string(statsBytes), 60*time.Second)
		}
	}

	c.JSON(http.StatusOK, stats)
}

