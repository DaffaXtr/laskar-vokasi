package routes

import (
	"github.com/gofiber/fiber/v2"
	"simo/internal/handlers"
	"simo/internal/middleware"
)

// SetupRoutes registers all app routes under matching prefix groups and middleware
func SetupRoutes(app *fiber.App) {
	// Instantiate handler components
	authHandler := handlers.NewAuthHandler()
	userHandler := handlers.NewUserHandler()
	taskHandler := handlers.NewTaskHandler()
	submissionHandler := handlers.NewSubmissionHandler()
	announcementHandler := handlers.NewAnnouncementHandler()

	// Global /api/v1 Group
	api := app.Group("/api/v1")

	// 1. PUBLIC AUTH ROUTE
	auth := api.Group("/auth")
	auth.Post("/login", authHandler.Login)

	// 2. JWT PROTECTED SHARED ROUTES
	protected := api.Group("", middleware.JWTMiddleware())
	protected.Post("/auth/logout", authHandler.Logout)
	protected.Get("/announcements", announcementHandler.GetAnnouncements)

	// 3. MAHASISWA (STUDENT) SPECIFIC ENDPOINTS
	mhs := protected.Group("/mhs", middleware.RequireRole("Mahasiswa"))
	mhs.Post("/force-reset-password", userHandler.ForceResetPassword)
	mhs.Post("/complete-profile", userHandler.CompleteProfile)
	mhs.Get("/tasks", taskHandler.GetTasks)
	mhs.Get("/tasks/:id", taskHandler.GetTaskByID)
	mhs.Post("/submissions/upload-url", submissionHandler.RequestUploadURL)
	mhs.Post("/submissions", submissionHandler.SubmitTask)

	// 4. ADMIN SPECIFIC ENDPOINTS
	admin := protected.Group("/admin", middleware.RequireRole("Admin"))
	admin.Post("/users", userHandler.CreateUser)
	admin.Get("/users", userHandler.GetUsers)
	admin.Put("/users/:id", userHandler.UpdateUser)
	admin.Delete("/users/:id", userHandler.DeleteUser)
	admin.Post("/users/bulk-import", userHandler.BulkImport)
	admin.Get("/users/export-credentials", userHandler.ExportCredentials)
	admin.Post("/tasks", taskHandler.CreateTask)
	admin.Put("/tasks/:id", taskHandler.UpdateTask)
	admin.Delete("/tasks/:id", taskHandler.DeleteTask)
	admin.Post("/announcements", announcementHandler.CreateAnnouncement)
	admin.Put("/announcements/:id", announcementHandler.UpdateAnnouncement)
	admin.Delete("/announcements/:id", announcementHandler.DeleteAnnouncement)

	// 5. SIBER SPECIFIC ENDPOINTS
	siber := protected.Group("/siber", middleware.RequireRole("Siber"))
	siber.Get("/submissions", submissionHandler.GetSubmissions)
	siber.Post("/submissions/:id/grade", submissionHandler.GradeSubmission)

	// 6. PK SPECIFIC ENDPOINTS
	pk := protected.Group("/pk", middleware.RequireRole("PK"))
	pk.Get("/progress", submissionHandler.GetGroupProgress)
}
