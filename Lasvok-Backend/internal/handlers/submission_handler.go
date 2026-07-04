package handlers

import (
	"net/http"

	"github.com/gin-gonic/gin"
)

// SubmissionHandler holds dependencies for submissions logic
type SubmissionHandler struct{}

// NewSubmissionHandler creates a new instance of SubmissionHandler
func NewSubmissionHandler() *SubmissionHandler {
	return &SubmissionHandler{}
}

// RequestUploadURL handles generating a pre-signed URL for direct upload to S3
func (h *SubmissionHandler) RequestUploadURL(c *gin.Context) {
	c.JSON(http.StatusOK, gin.H{"message": "Request upload pre-signed URL placeholder"})
}

// SubmitTask registers a task submission metadata and enqueues background validation
func (h *SubmissionHandler) SubmitTask(c *gin.Context) {
	c.JSON(http.StatusOK, gin.H{"message": "Submit task placeholder"})
}

// GetSubmissions retrieves list of submissions (Siber & Admin access)
func (h *SubmissionHandler) GetSubmissions(c *gin.Context) {
	c.JSON(http.StatusOK, gin.H{"message": "Get submissions placeholder"})
}

// GradeSubmission handles reviewing, grading, and approving submissions (Siber access)
func (h *SubmissionHandler) GradeSubmission(c *gin.Context) {
	c.JSON(http.StatusOK, gin.H{"message": "Grade submission placeholder"})
}

// GetGroupProgress retrieves list of submissions for a group (PK access)
func (h *SubmissionHandler) GetGroupProgress(c *gin.Context) {
	c.JSON(http.StatusOK, gin.H{"message": "Get group progress placeholder"})
}

