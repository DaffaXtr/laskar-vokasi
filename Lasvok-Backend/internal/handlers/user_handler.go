package handlers

import (
	"encoding/csv"
	"encoding/json"
	"fmt"
	"log"
	"net/http"
	"path/filepath"
	"strconv"
	"strings"
	"time"

	"github.com/gin-gonic/gin"
	"github.com/google/uuid"
	"github.com/hibiken/asynq"
	"github.com/xuri/excelize/v2"
	"gorm.io/gorm"
	"simo/database"
	"simo/internal/jobs"
	"simo/internal/middleware"
	"simo/internal/models"
	"simo/pkg/hash"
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
	WhatsApp       string `json:"whatsapp" binding:"required"`
	PhotoURL       string `json:"photo_url" binding:"required"`
	ProgramStudiID *uint  `json:"program_studi_id" binding:"required"`
}

// CompleteProfile handles student completing their profile details
func (h *UserHandler) CompleteProfile(c *gin.Context) {
	userIDVal, exists := c.Get("user_id")
	if !exists {
		c.JSON(http.StatusUnauthorized, gin.H{"message": "Pengguna tidak terautentikasi."})
		return
	}
	userID := userIDVal.(uint)

	var req CompleteProfileRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"message": "Format permintaan tidak valid. whatsapp, photo_url, dan program_studi_id wajib diisi."})
		return
	}

	// 1. Update user profile information
	if err := database.DB.Model(&models.User{}).Where("id = ?", userID).Updates(map[string]interface{}{
		"whats_app":           req.WhatsApp,
		"photo_url":           req.PhotoURL,
		"program_studi_id":    req.ProgramStudiID,
		"is_profile_complete": true,
	}).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"message": "Gagal memperbarui profil."})
		return
	}

	// 2. Fetch updated user details to regenerate token
	var user models.User
	if err := database.DB.Preload("Role").Preload("Group").Preload("ProgramStudi").First(&user, userID).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"message": "Gagal mengambil data profil yang diperbarui."})
		return
	}

	// 3. Generate updated JWT token
	token, err := middleware.GenerateToken(user.ID, user.NIM, user.Role.Name, user.IsFirstLogin, user.IsProfileComplete)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"message": "Gagal memperbarui token sesi."})
		return
	}

	c.JSON(http.StatusOK, gin.H{
		"message": "Profil berhasil dilengkapi.",
		"token":   token,
		"user": gin.H{
			"id":                  user.ID,
			"nim":                 user.NIM,
			"name":                user.Name,
			"role":                user.Role.Name,
			"group_id":            user.GroupID,
			"group":               user.Group,
			"program_studi_id":    user.ProgramStudiID,
			"program_studi":       user.ProgramStudi,
			"whatsapp":            user.WhatsApp,
			"photo_url":           user.PhotoURL,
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
		c.JSON(http.StatusUnauthorized, gin.H{"message": "Pengguna tidak terautentikasi."})
		return
	}
	userID := userIDVal.(uint)

	var req UpdateProfileRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"message": "Format permintaan tidak valid."})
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
			c.JSON(http.StatusInternalServerError, gin.H{"message": "Gagal memperbarui profil."})
			return
		}
	}

	// Fetch updated user details to regenerate token
	var user models.User
	if err := database.DB.Preload("Role").Preload("Group").Preload("ProgramStudi").First(&user, userID).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"message": "Gagal mengambil data profil yang diperbarui."})
		return
	}

	// Regenerate JWT token
	token, err := middleware.GenerateToken(user.ID, user.NIM, user.Role.Name, user.IsFirstLogin, user.IsProfileComplete)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"message": "Gagal memperbarui token sesi."})
		return
	}

	c.JSON(http.StatusOK, gin.H{
		"message": "Profil berhasil diperbarui.",
		"token":   token,
		"user": gin.H{
			"id":                  user.ID,
			"nim":                 user.NIM,
			"name":                user.Name,
			"role":                user.Role.Name,
			"group_id":            user.GroupID,
			"group":               user.Group,
			"program_studi_id":    user.ProgramStudiID,
			"program_studi":       user.ProgramStudi,
			"is_first_login":      user.IsFirstLogin,
			"is_profile_complete": user.IsProfileComplete,
			"whatsapp":            user.WhatsApp,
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
		c.JSON(http.StatusUnauthorized, gin.H{"message": "Pengguna tidak terautentikasi."})
		return
	}
	userID := userIDVal.(uint)

	var req ResetPasswordRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"message": "Format permintaan tidak valid. new_password (min 6 karakter) dan confirm_password harus cocok."})
		return
	}

	// 1. Hash new password
	hashedPassword, err := hash.HashPassword(req.NewPassword)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"message": "Gagal mengenkripsi password baru."})
		return
	}

	// 2. Update user password and flag
	if err := database.DB.Model(&models.User{}).Where("id = ?", userID).Updates(map[string]interface{}{
		"password":       hashedPassword,
		"is_first_login": false,
	}).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"message": "Gagal memperbarui password."})
		return
	}

	// 3. Fetch updated user details to regenerate token
	var user models.User
	if err := database.DB.Preload("Role").Preload("Group").Preload("ProgramStudi").First(&user, userID).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"message": "Gagal mengambil data pengguna yang diperbarui."})
		return
	}

	// 4. Generate updated JWT token
	token, err := middleware.GenerateToken(user.ID, user.NIM, user.Role.Name, user.IsFirstLogin, user.IsProfileComplete)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"message": "Gagal memperbarui token sesi."})
		return
	}

	c.JSON(http.StatusOK, gin.H{
		"message": "Password berhasil diperbarui.",
		"token":   token,
		"user": gin.H{
			"id":                  user.ID,
			"nim":                 user.NIM,
			"name":                user.Name,
			"role":                user.Role.Name,
			"group_id":            user.GroupID,
			"group":               user.Group,
			"program_studi_id":    user.ProgramStudiID,
			"program_studi":       user.ProgramStudi,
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
		c.JSON(http.StatusBadRequest, gin.H{"message": "Format tidak valid. nim, name, password (min 6 karakter), dan role_id wajib diisi."})
		return
	}

	// 1. Check if role exists
	var role models.Role
	if err := database.DB.First(&role, req.RoleID).Error; err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"message": "Role tidak ditemukan."})
		return
	}

	// 2. Hash password
	hashedPassword, err := hash.HashPassword(req.Password)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"message": "Gagal mengenkripsi password."})
		return
	}

	// 3. Create user
	newUser := models.User{
		NIM:               req.NIM,
		Name:              req.Name,
		Password:          hashedPassword,
		RoleID:            req.RoleID,
		GroupID:           req.GroupID,
		ProgramStudiID:    req.ProgramStudiID,
		WhatsApp:          req.WhatsApp,
		IsFirstLogin:      true,
		IsProfileComplete: false,
	}

	if err := database.DB.Create(&newUser).Error; err != nil {
		log.Printf("CreateUser DB Error: %v", err)
		c.JSON(http.StatusInternalServerError, gin.H{"message": fmt.Sprintf("Gagal membuat pengguna: %v", err)})
		return
	}

	c.JSON(http.StatusCreated, gin.H{
		"message": "Pengguna berhasil dibuat.",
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

	// Filter by Role ID or Role Name (supports both numeric ID and role name matching)
	if roleIDStr := c.Query("role_id"); roleIDStr != "" {
		if roleID, err := strconv.Atoi(roleIDStr); err == nil {
			var roleNames = map[int]string{1: "Admin", 2: "Siber", 3: "PK", 4: "Mahasiswa"}
			if name, ok := roleNames[roleID]; ok {
				query = query.Where("users.role_id = ? OR users.role_id IN (SELECT id FROM roles WHERE LOWER(name) = LOWER(?))", roleID, name)
			} else {
				query = query.Where("users.role_id = ?", roleID)
			}
		} else {
			query = query.Where("users.role_id IN (SELECT id FROM roles WHERE LOWER(name) = LOWER(?))", roleIDStr)
		}
	}


	// Filter by Search Keyword (NIM or Name)
	if search := c.Query("search"); search != "" {
		searchLower := "%" + strings.ToLower(search) + "%"
		query = query.Where("LOWER(nim) LIKE ? OR LOWER(name) LIKE ?", searchLower, searchLower)
	}

	// Count Total Rows matching criteria
	var total int64
	tx := query.Session(&gorm.Session{})
	if err := tx.Model(&models.User{}).Count(&total).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"message": "Gagal menghitung jumlah pengguna."})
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
		c.JSON(http.StatusInternalServerError, gin.H{"message": "Gagal mengambil data pengguna."})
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
		c.JSON(http.StatusBadRequest, gin.H{"message": "ID pengguna tidak valid."})
		return
	}

	var user models.User
	if err := database.DB.First(&user, id).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"message": "Pengguna tidak ditemukan."})
		return
	}

	var req UpdateUserRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"message": "Format permintaan tidak valid."})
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
			c.JSON(http.StatusBadRequest, gin.H{"message": "Role baru tidak ditemukan."})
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
		c.JSON(http.StatusInternalServerError, gin.H{"message": "Gagal memperbarui data pengguna."})
		return
	}

	c.JSON(http.StatusOK, gin.H{"message": "Data pengguna berhasil diperbarui."})
}

// DeleteUser handles user soft deletion (Admin only)
func (h *UserHandler) DeleteUser(c *gin.Context) {
	id, err := strconv.Atoi(c.Param("id"))
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"message": "ID pengguna tidak valid."})
		return
	}

	if err := database.DB.Delete(&models.User{}, id).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"message": "Gagal menghapus pengguna."})
		return
	}

	c.JSON(http.StatusOK, gin.H{"message": "Pengguna berhasil dihapus."})
}

// BulkImport handles bulk user provisioning via Excel upload (Admin only)
func (h *UserHandler) BulkImport(c *gin.Context) {
	file, err := c.FormFile("file")
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"message": "File tidak ditemukan. Pastikan menggunakan form-data dengan key 'file'."})
		return
	}

	importType := c.DefaultQuery("type", "mahasiswa")
	if importType != "mahasiswa" && importType != "panitia" {
		c.JSON(http.StatusBadRequest, gin.H{"message": "Tipe impor tidak valid. Pilih antara 'mahasiswa' atau 'panitia'."})
		return
	}

	// --- Security: File Validation ---
	// 1. Check file extension (only .xlsx and .xls are allowed)
	ext := strings.ToLower(filepath.Ext(file.Filename))
	if ext != ".xlsx" && ext != ".xls" {
		c.JSON(http.StatusBadRequest, gin.H{"message": "Format file tidak valid. Hanya file Excel (.xlsx, .xls) yang diperbolehkan."})
		return
	}
	// 2. Check file size (max 5MB)
	const maxFileSize = 5 * 1024 * 1024 // 5 MB
	if file.Size > maxFileSize {
		c.JSON(http.StatusBadRequest, gin.H{"message": "Ukuran file terlalu besar. Maksimal 5MB."})
		return
	}
	// --- End Security Validation ---

	src, err := file.Open()
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"message": "Gagal membuka file yang diunggah."})
		return
	}
	defer src.Close()

	// Open Excel reader
	f, err := excelize.OpenReader(src)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"message": "Format file Excel tidak valid."})
		return
	}
	defer f.Close()

	sheetName := f.GetSheetName(0)
	rows, err := f.GetRows(sheetName)
	if err != nil || len(rows) < 2 {
		c.JSON(http.StatusBadRequest, gin.H{"message": "Sheet Excel kosong atau tidak memiliki header."})
		return
	}

	var students []jobs.StudentRow
	var committees []jobs.CommitteeRow

	if importType == "panitia" {
		for i, row := range rows {
			if i == 0 { // Skip header row
				continue
			}
			if len(row) < 4 { // Minimum needs: No (index 0), Divisi (1), Nama (2), NIM (3)
				continue
			}
			division := strings.TrimSpace(row[1])
			name := strings.TrimSpace(row[2])
			nim := strings.TrimSpace(row[3])

			if nim == "" || name == "" {
				continue
			}

			// Filter out any divisions not explicitly matched
			divClean := strings.ToLower(division)
			isValidDiv := false
			switch divClean {
			case "screening committee", "ketua panitia", "wakil ketua panitia", "sekretaris", "bendahara", "divisi acara", "divisi pk", "divisi siber":
				isValidDiv = true
			}
			if !isValidDiv {
				continue
			}

			programStudi := ""
			if len(row) > 4 {
				programStudi = strings.TrimSpace(row[4])
			}
			whatsApp := ""
			if len(row) > 5 {
				whatsApp = strings.TrimSpace(row[5])
			}

			committees = append(committees, jobs.CommitteeRow{
				Division:     division,
				Name:         name,
				NIM:          nim,
				ProgramStudi: programStudi,
				WhatsApp:     whatsApp,
			})
		}
	} else {
		for i, row := range rows {
			if i == 0 { // Skip header row
				continue
			}
			if len(row) < 2 {
				continue
			}
			nim := strings.TrimSpace(row[0])
			name := strings.TrimSpace(row[1])

			groupName := ""
			if len(row) >= 3 {
				groupName = strings.TrimSpace(row[2])
			}

			if nim == "" || name == "" {
				continue
			}
			students = append(students, jobs.StudentRow{
				NIM:       nim,
				Name:      name,
				GroupName: groupName,
			})
		}
	}

	var count int
	if importType == "panitia" {
		count = len(committees)
	} else {
		count = len(students)
	}

	if count == 0 {
		c.JSON(http.StatusBadRequest, gin.H{"message": fmt.Sprintf("Tidak ditemukan data %s yang valid (NIM dan Nama) di sheet Excel.", importType)})
		return
	}

	// Generate a unique Job ID for this import session
	jobID := uuid.New().String()

	// Prepare payload for Asynq job
	payload := jobs.PasswordGeneratePayload{
		JobID:      jobID,
		ImportType: importType,
		Students:   students,
		Committees: committees,
	}
	payloadBytes, err := json.Marshal(payload)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"message": "Gagal mempersiapkan job latar belakang."})
		return
	}

	// Enqueue Asynq task
	task := asynq.NewTask(jobs.TypePasswordGenerate, payloadBytes)
	info, err := jobs.AsynqClient.Enqueue(task, asynq.Queue("default"), asynq.MaxRetry(3))
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"message": "Gagal mengirim job pembuatan password ke antrian."})
		return
	}
	log.Printf(" [*] Enqueued background password generate task: id=%s queue=%s", info.ID, info.Queue)

	c.JSON(http.StatusAccepted, gin.H{
		"message": fmt.Sprintf("File Excel berhasil diproses. Pembuatan akun %s sedang berjalan di latar belakang.", importType),
		"job_id":  jobID,
		"count":   count,
	})
}

// ExportCredentials handles exporting newly created user credentials for panitia (Admin only)
func (h *UserHandler) ExportCredentials(c *gin.Context) {
	jobID := c.Query("job_id")
	if jobID == "" {
		c.JSON(http.StatusBadRequest, gin.H{"message": "Parameter job_id wajib disertakan."})
		return
	}

	// Fetch credentials from Redis cache
	redisKey := fmt.Sprintf("import_credentials:%s", jobID)
	var credsJSON string
	if redis.RedisClient != nil {
		var err error
		credsJSON, err = redis.RedisClient.Get(c.Request.Context(), redisKey).Result()
		if err != nil {
			c.JSON(http.StatusNotFound, gin.H{"message": "Kredensial tidak ditemukan atau sudah kedaluwarsa. Hanya tersedia 2 jam setelah import."})
			return
		}
		// Kunci Redis akan terhapus otomatis setelah 2 jam TTL habis.
	} else {
		c.JSON(http.StatusInternalServerError, gin.H{"message": "Layanan Redis cache tidak tersedia."})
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
	c.Header("Content-Type", "text/csv; charset=utf-8")

	// Write UTF-8 BOM to support UTF-8 characters in Excel
	c.Writer.Write([]byte{0xEF, 0xBB, 0xBF})
	// Write separator hint to force Excel to use comma delimiter regardless of OS regional settings
	c.Writer.Write([]byte("sep=,\n"))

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

	// Agregasi Submission Status demi mengurangi query count terpisah
	type StatusCount struct {
		Status string
		Count  int64
	}
	var statusCounts []StatusCount
	database.DB.Model(&models.Submission{}).Select("status, count(*) as count").Group("status").Scan(&statusCounts)

	var approvedCount, pendingCount, rejectedCount, revisiCount int64
	for _, sc := range statusCounts {
		switch sc.Status {
		case "Approved":
			approvedCount = sc.Count
		case "Pending":
			pendingCount = sc.Count
		case "Rejected":
			rejectedCount = sc.Count
		case "Revisi":
			revisiCount = sc.Count
		}
	}

	// Agregasi weekly trend demi mengurangi query di dalam perulangan
	type TrendRow struct {
		DateStr string `gorm:"column:date_str"`
		Status  string `gorm:"column:status"`
		Count   int64  `gorm:"column:count"`
	}
	var trendRows []TrendRow
	sevenDaysAgo := time.Now().AddDate(0, 0, -6)
	startOfPeriod := time.Date(sevenDaysAgo.Year(), sevenDaysAgo.Month(), sevenDaysAgo.Day(), 0, 0, 0, 0, sevenDaysAgo.Location())

	// Hubungkan dengan penyesuaian dialek database demi kompatibilitas (Co-existence / Adaptability)
	var dateExpr string
	switch database.DB.Dialector.Name() {
	case "sqlite", "sqlite3":
		dateExpr = "strftime('%Y-%m-%d', created_at)"
	case "mysql":
		dateExpr = "DATE_FORMAT(created_at, '%Y-%m-%d')"
	default:
		dateExpr = "TO_CHAR(created_at, 'YYYY-MM-DD')"
	}

	database.DB.Model(&models.Submission{}).
		Select(fmt.Sprintf("%s AS date_str, status, count(*) AS count", dateExpr)).
		Where("created_at >= ?", startOfPeriod).
		Group(fmt.Sprintf("%s, status", dateExpr)).
		Scan(&trendRows)

	uploadedMap := make(map[string]int64)
	approvedMap := make(map[string]int64)
	for _, row := range trendRows {
		uploadedMap[row.DateStr] += row.Count
		if row.Status == "Approved" {
			approvedMap[row.DateStr] += row.Count
		}
	}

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
		categories = append(categories, daysIndo[d.Weekday()])
		ymd := d.Format("2006-01-02")
		uploaded = append(uploaded, uploadedMap[ymd])
		approved = append(approved, approvedMap[ymd])
	}

	// Calculate students who have completed all active tasks
	var studentsCompletedAll int64
	if totalTasks > 0 {
		subQuery := database.DB.Model(&models.Submission{}).
			Select("user_id").
			Group("user_id").
			Having("COUNT(DISTINCT task_id) >= ?", totalTasks)
		database.DB.Table("(?) as completed_students", subQuery).Count(&studentsCompletedAll)
	}

	belumLengkap := totalStudents - studentsCompletedAll
	if belumLengkap < 0 {
		belumLengkap = 0
	}
	var submissionRatio float64
	if totalStudents > 0 {
		submissionRatio = (float64(studentsCompletedAll) * 100.0) / float64(totalStudents)
		if submissionRatio > 100.0 {
			submissionRatio = 100.0
		}
	}

	// 1. Count completed profiles
	var completedProfilesCount int64
	if mhsRole.ID != 0 {
		database.DB.Model(&models.User{}).Where("role_id = ? AND is_profile_complete = ?", mhsRole.ID, true).Count(&completedProfilesCount)
	}

	// 2. Count tasks ending today
	var tasksEndingToday int64
	todayStart := time.Now().Local().Truncate(24 * time.Hour)
	todayEnd := todayStart.Add(24 * time.Hour)
	database.DB.Model(&models.Task{}).Where("deadline >= ? AND deadline < ?", todayStart, todayEnd).Count(&tasksEndingToday)

	// Combine stats into response map
	stats := gin.H{
		"total_students":           totalStudents,
		"total_tasks":              totalTasks,
		"completed_profiles_count": completedProfilesCount,
		"tasks_ending_today":       tasksEndingToday,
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
			"students_submitted": studentsCompletedAll,
			"students_pending":   belumLengkap,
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

// ChangePasswordRequest defines the structure for general password change payload
type ChangePasswordRequest struct {
	OldPassword     string `json:"old_password" binding:"required"`
	NewPassword     string `json:"new_password" binding:"required,min=6"`
	ConfirmPassword string `json:"confirm_password" binding:"required,eqfield=NewPassword"`
}

// ChangePassword handles voluntary or initial password changes for all authenticated roles (Admin, Siber, PK, Mahasiswa)
func (h *UserHandler) ChangePassword(c *gin.Context) {
	userIDVal, exists := c.Get("user_id")
	if !exists {
		c.JSON(http.StatusUnauthorized, gin.H{"message": "Pengguna tidak terautentikasi."})
		return
	}
	userID := userIDVal.(uint)

	var req ChangePasswordRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"message": "Format request salah. new_password minimal 6 karakter dan confirm_password harus cocok."})
		return
	}

	// 1. Fetch user to verify old password
	var user models.User
	if err := database.DB.Preload("Role").First(&user, userID).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"message": "Gagal mengambil data user"})
		return
	}

	// 2. Verify old password using pkg/hash
	if !hash.VerifyPassword(req.OldPassword, user.Password) {
		c.JSON(http.StatusBadRequest, gin.H{"message": "Password lama tidak cocok"})
		return
	}

	// 3. Hash new password
	hashedPassword, err := hash.HashPassword(req.NewPassword)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"message": "Gagal mengenkripsi password baru"})
		return
	}

	// 4. Update password and reset is_first_login
	if err := database.DB.Model(&models.User{}).Where("id = ?", userID).Updates(map[string]interface{}{
		"password":       hashedPassword,
		"is_first_login": false,
	}).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"message": "Gagal memperbarui password"})
		return
	}

	// 5. Generate updated JWT token
	token, err := middleware.GenerateToken(user.ID, user.NIM, user.Role.Name, false, user.IsProfileComplete)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"message": "Gagal memperbarui token sesi."})
		return
	}

	c.JSON(http.StatusOK, gin.H{
		"message": "Password berhasil diperbarui",
		"token":   token,
	})
}

// GetGroupsList returns a list of all mentoring groups
func (h *UserHandler) GetGroupsList(c *gin.Context) {
	var list []models.Group
	if err := database.DB.Order("name ASC").Find(&list).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"message": "Gagal mengambil daftar kelompok."})
		return
	}
	c.JSON(http.StatusOK, gin.H{"data": list, "total": len(list)})
}

