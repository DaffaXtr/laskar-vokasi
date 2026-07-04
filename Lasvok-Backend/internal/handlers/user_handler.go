package handlers

import (
	"github.com/gofiber/fiber/v2"
)

// UserHandler holds dependencies for user management
type UserHandler struct{}

// NewUserHandler creates a new instance of UserHandler
func NewUserHandler() *UserHandler {
	return &UserHandler{}
}

// CompleteProfile handles student completing their profile details
func (h *UserHandler) CompleteProfile(c *fiber.Ctx) error {
	return c.JSON(fiber.Map{"message": "Complete profile placeholder"})
}

// ForceResetPassword handles mandatory password change on first login
func (h *UserHandler) ForceResetPassword(c *fiber.Ctx) error {
	return c.JSON(fiber.Map{"message": "Force reset password placeholder"})
}

// CreateUser handles single user creation (Admin only)
func (h *UserHandler) CreateUser(c *fiber.Ctx) error {
	return c.JSON(fiber.Map{"message": "Create user placeholder"})
}

// GetUsers retrieves list of users with pagination/filtering (Admin only)
func (h *UserHandler) GetUsers(c *fiber.Ctx) error {
	return c.JSON(fiber.Map{"message": "Get users placeholder"})
}

// UpdateUser handles updating user records (Admin only)
func (h *UserHandler) UpdateUser(c *fiber.Ctx) error {
	return c.JSON(fiber.Map{"message": "Update user placeholder"})
}

// DeleteUser handles user soft deletion (Admin only)
func (h *UserHandler) DeleteUser(c *fiber.Ctx) error {
	return c.JSON(fiber.Map{"message": "Delete user placeholder"})
}

// BulkImport handles bulk user provisioning via Excel upload (Admin only)
func (h *UserHandler) BulkImport(c *fiber.Ctx) error {
	return c.JSON(fiber.Map{"message": "Bulk import users placeholder"})
}

// ExportCredentials handles exporting newly created user credentials for panitia (Admin only)
func (h *UserHandler) ExportCredentials(c *fiber.Ctx) error {
	return c.JSON(fiber.Map{"message": "Export credentials placeholder"})
}
