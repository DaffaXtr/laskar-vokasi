package handlers

import (
	"net/http"

	"github.com/gin-gonic/gin"
)

// UserHandler holds dependencies for user management
type UserHandler struct{}

// NewUserHandler creates a new instance of UserHandler
func NewUserHandler() *UserHandler {
	return &UserHandler{}
}

// CompleteProfile handles student completing their profile details
func (h *UserHandler) CompleteProfile(c *gin.Context) {
	c.JSON(http.StatusOK, gin.H{"message": "Complete profile placeholder"})
}

// ForceResetPassword handles mandatory password change on first login
func (h *UserHandler) ForceResetPassword(c *gin.Context) {
	c.JSON(http.StatusOK, gin.H{"message": "Force reset password placeholder"})
}

// CreateUser handles single user creation (Admin only)
func (h *UserHandler) CreateUser(c *gin.Context) {
	c.JSON(http.StatusOK, gin.H{"message": "Create user placeholder"})
}

// GetUsers retrieves list of users with pagination/filtering (Admin only)
func (h *UserHandler) GetUsers(c *gin.Context) {
	c.JSON(http.StatusOK, gin.H{"message": "Get users placeholder"})
}

// UpdateUser handles updating user records (Admin only)
func (h *UserHandler) UpdateUser(c *gin.Context) {
	c.JSON(http.StatusOK, gin.H{"message": "Update user placeholder"})
}

// DeleteUser handles user soft deletion (Admin only)
func (h *UserHandler) DeleteUser(c *gin.Context) {
	c.JSON(http.StatusOK, gin.H{"message": "Delete user placeholder"})
}

// BulkImport handles bulk user provisioning via Excel upload (Admin only)
func (h *UserHandler) BulkImport(c *gin.Context) {
	c.JSON(http.StatusOK, gin.H{"message": "Bulk import users placeholder"})
}

// ExportCredentials handles exporting newly created user credentials for panitia (Admin only)
func (h *UserHandler) ExportCredentials(c *gin.Context) {
	c.JSON(http.StatusOK, gin.H{"message": "Export credentials placeholder"})
}

