package routes

import (
	"time"

	"github.com/gin-gonic/gin"
	"simo/internal/handlers"
	"simo/internal/middleware"
)

// SetupRoutes registers all app routes under matching prefix groups and middleware
func SetupRoutes(r *gin.Engine) {
	// Instantiate handler components
	authHandler := handlers.NewAuthHandler()
	userHandler := handlers.NewUserHandler()
	taskHandler := handlers.NewTaskHandler()
	submissionHandler := handlers.NewSubmissionHandler()
	announcementHandler := handlers.NewAnnouncementHandler()
	programStudiHandler := handlers.NewProgramStudiHandler()
	healthHandler := handlers.NewHealthCheckHandler()

	// Public Health check telemetry endpoint
	r.GET("/health", healthHandler.HealthCheck)

	// Global /api/v1 Group
	api := r.Group("/api/v1")

	// 1. PUBLIC AUTH ROUTE
	auth := api.Group("/auth")
	{
		auth.POST("/login", middleware.RateLimit(30, time.Minute, "login"), authHandler.Login)
		auth.POST("/refresh", middleware.RateLimit(20, time.Minute, "refresh"), authHandler.RefreshToken)
	}


	// 2. JWT PROTECTED SHARED ROUTES
	protected := api.Group("")
	protected.Use(middleware.JWTMiddleware())
	{
		protected.POST("/auth/logout", authHandler.Logout)
		protected.POST("/auth/change-password", middleware.RateLimit(10, time.Minute, "change-password"), userHandler.ChangePassword)
		protected.GET("/announcements", announcementHandler.GetAnnouncements)
		protected.PUT("/profile", userHandler.UpdateProfile)
		protected.GET("/program-studi", programStudiHandler.GetProgramStudiList)
	}

	// 3. MAHASISWA (STUDENT) SPECIFIC ENDPOINTS
	mhs := protected.Group("/mhs")
	mhs.Use(middleware.RequireRole("Mahasiswa"))
	{
		mhs.POST("/force-reset-password", userHandler.ForceResetPassword)
		mhs.POST("/complete-profile", userHandler.CompleteProfile)
		mhs.POST("/submissions/upload-url", submissionHandler.RequestUploadURL)
		mhs.POST("/submissions", submissionHandler.SubmitTask)
		mhs.POST("/submissions/direct", submissionHandler.UploadTaskDirect)
		mhs.GET("/program-studi", programStudiHandler.GetProgramStudiList)
	}

	// Dynamic shared Task viewing endpoints (Mhs, Admin, Siber, PK)
	mhsTasks := protected.Group("/mhs")
	mhsTasks.Use(middleware.RequireRole("Mahasiswa", "Admin", "Siber", "PK"))
	{
		mhsTasks.GET("/tasks", taskHandler.GetTasks)
		mhsTasks.GET("/tasks/:id", taskHandler.GetTaskByID)
	}

	// 4. ADMIN SPECIFIC ENDPOINTS
	admin := protected.Group("/admin")
	admin.Use(middleware.RequireRole("Admin"))
	{
		admin.POST("/users", userHandler.CreateUser)
		admin.GET("/users", userHandler.GetUsers)
		admin.PUT("/users/:id", userHandler.UpdateUser)
		admin.DELETE("/users/:id", userHandler.DeleteUser)
		admin.POST("/users/bulk-import", userHandler.BulkImport)
		admin.GET("/users/export-credentials", userHandler.ExportCredentials)
		admin.GET("/groups", userHandler.GetGroupsList)
		admin.GET("/stats", userHandler.GetDashboardStats)
		admin.POST("/tasks", taskHandler.CreateTask)
		admin.POST("/tasks/upload-url", taskHandler.UploadAttachment)
		admin.PUT("/tasks/:id", taskHandler.UpdateTask)
		admin.DELETE("/tasks/:id", taskHandler.DeleteTask)
		admin.POST("/announcements", announcementHandler.CreateAnnouncement)
		admin.PUT("/announcements/:id", announcementHandler.UpdateAnnouncement)
		admin.DELETE("/announcements/:id", announcementHandler.DeleteAnnouncement)
		// Program Studi CRUD
		admin.GET("/program-studi", programStudiHandler.GetProgramStudiList)
		admin.POST("/program-studi", programStudiHandler.CreateProgramStudi)
		admin.PUT("/program-studi/:id", programStudiHandler.UpdateProgramStudi)
		admin.DELETE("/program-studi/:id", programStudiHandler.DeleteProgramStudi)
	}

	siberSubmissions := protected.Group("/siber")
	siberSubmissions.Use(middleware.RequireRole("Siber", "Admin"))
	{
		siberSubmissions.GET("/submissions", submissionHandler.GetSubmissions)
		siberSubmissions.GET("/groups", userHandler.GetGroupsList)
	}
	// 5. SIBER GRADING ENDPOINTS (Siber only)
	siberGrading := protected.Group("/siber")
	siberGrading.Use(middleware.RequireRole("Siber"))
	{
		siberGrading.POST("/submissions/:id/grade", submissionHandler.GradeSubmission)
	}

	// 6. PK SPECIFIC ENDPOINTS
	pk := protected.Group("/pk")
	pk.Use(middleware.RequireRole("PK"))
	{
		pk.GET("/progress", submissionHandler.GetGroupProgress)
	}
}


