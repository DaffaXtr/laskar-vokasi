package routes

import (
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

	// Global /api/v1 Group
	api := r.Group("/api/v1")

	// 1. PUBLIC AUTH ROUTE
	auth := api.Group("/auth")
	{
		auth.POST("/login", authHandler.Login)
	}

	// 2. JWT PROTECTED SHARED ROUTES
	protected := api.Group("")
	protected.Use(middleware.JWTMiddleware())
	{
		protected.POST("/auth/logout", authHandler.Logout)
		protected.GET("/announcements", announcementHandler.GetAnnouncements)
	}

	// 3. MAHASISWA (STUDENT) SPECIFIC ENDPOINTS
	mhs := protected.Group("/mhs")
	mhs.Use(middleware.RequireRole("Mahasiswa"))
	{
		mhs.POST("/force-reset-password", userHandler.ForceResetPassword)
		mhs.POST("/complete-profile", userHandler.CompleteProfile)
		mhs.GET("/tasks", taskHandler.GetTasks)
		mhs.GET("/tasks/:id", taskHandler.GetTaskByID)
		mhs.POST("/submissions/upload-url", submissionHandler.RequestUploadURL)
		mhs.POST("/submissions", submissionHandler.SubmitTask)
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
		admin.GET("/stats", userHandler.GetDashboardStats)
		admin.POST("/tasks", taskHandler.CreateTask)
		admin.PUT("/tasks/:id", taskHandler.UpdateTask)
		admin.DELETE("/tasks/:id", taskHandler.DeleteTask)
		admin.POST("/announcements", announcementHandler.CreateAnnouncement)
		admin.PUT("/announcements/:id", announcementHandler.UpdateAnnouncement)
		admin.DELETE("/announcements/:id", announcementHandler.DeleteAnnouncement)
	}

	// 5. SIBER SPECIFIC ENDPOINTS
	siber := protected.Group("/siber")
	siber.Use(middleware.RequireRole("Siber"))
	{
		siber.GET("/submissions", submissionHandler.GetSubmissions)
		siber.POST("/submissions/:id/grade", submissionHandler.GradeSubmission)
	}

	// 6. PK SPECIFIC ENDPOINTS
	pk := protected.Group("/pk")
	pk.Use(middleware.RequireRole("PK"))
	{
		pk.GET("/progress", submissionHandler.GetGroupProgress)
	}
}

