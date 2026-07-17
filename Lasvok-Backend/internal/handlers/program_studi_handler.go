package handlers

import (
	"net/http"
	"strconv"

	"github.com/gin-gonic/gin"
	"simo/database"
	"simo/internal/models"
)

// ProgramStudiHandler holds dependencies for program studi operations
type ProgramStudiHandler struct{}

// NewProgramStudiHandler creates a new instance of ProgramStudiHandler
func NewProgramStudiHandler() *ProgramStudiHandler {
	return &ProgramStudiHandler{}
}

// CreateProgramStudiRequest defines the payload for creating/updating a program studi
type CreateProgramStudiRequest struct {
	Name string `json:"name" binding:"required"`
}

// GetProgramStudiList returns all program studi (Admin only)
func (h *ProgramStudiHandler) GetProgramStudiList(c *gin.Context) {
	var list []models.ProgramStudi
	if err := database.DB.Order("name ASC").Find(&list).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"message": "Failed to retrieve program studi list"})
		return
	}
	c.JSON(http.StatusOK, gin.H{"data": list, "total": len(list)})
}

// CreateProgramStudi handles creating a new program studi (Admin only)
func (h *ProgramStudiHandler) CreateProgramStudi(c *gin.Context) {
	var req CreateProgramStudiRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"message": "Invalid request payload. name is required."})
		return
	}

	ps := models.ProgramStudi{Name: req.Name}
	if err := database.DB.Create(&ps).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"message": "Failed to create program studi. Name might already exist."})
		return
	}

	c.JSON(http.StatusCreated, gin.H{"message": "Program studi created successfully", "data": ps})
}

// UpdateProgramStudi handles updating a program studi by ID (Admin only)
func (h *ProgramStudiHandler) UpdateProgramStudi(c *gin.Context) {
	id, err := strconv.Atoi(c.Param("id"))
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"message": "Invalid program studi ID"})
		return
	}

	var ps models.ProgramStudi
	if err := database.DB.First(&ps, id).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"message": "Program studi not found"})
		return
	}

	var req CreateProgramStudiRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"message": "Invalid request payload. name is required."})
		return
	}

	if err := database.DB.Model(&ps).Update("name", req.Name).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"message": "Failed to update program studi"})
		return
	}

	c.JSON(http.StatusOK, gin.H{"message": "Program studi updated successfully", "data": ps})
}

// DeleteProgramStudi handles deleting a program studi by ID (Admin only)
func (h *ProgramStudiHandler) DeleteProgramStudi(c *gin.Context) {
	id, err := strconv.Atoi(c.Param("id"))
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"message": "Invalid program studi ID"})
		return
	}

	// Nullify program_studi_id on associated users before deleting
	if err := database.DB.Model(&models.User{}).Where("program_studi_id = ?", id).Update("program_studi_id", nil).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"message": "Failed to detach users from program studi"})
		return
	}

	if err := database.DB.Delete(&models.ProgramStudi{}, id).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"message": "Failed to delete program studi"})
		return
	}

	c.JSON(http.StatusOK, gin.H{"message": "Program studi deleted successfully"})
}
