package models

import (
	"time"

	"gorm.io/gorm"
)

// Submission represents task work submitted by a student
type Submission struct {
	ID         uint           `gorm:"primaryKey" json:"id"`
	TaskID     uint           `gorm:"not null;uniqueIndex:idx_task_user" json:"task_id"`
	Task       Task           `gorm:"foreignKey:TaskID" json:"task,omitempty"`
	UserID     uint           `gorm:"not null;uniqueIndex:idx_task_user" json:"user_id"`
	User       User           `gorm:"foreignKey:UserID" json:"user,omitempty"`
	FileURL    string         `gorm:"size:512;not null" json:"file_url"`
	Status     string         `gorm:"size:20;default:'Pending';not null;index" json:"status"` // "Pending", "Approved", "Rejected", "Revisi"
	Grade      *float64       `gorm:"type:decimal(5,2)" json:"grade"`
	Feedback   string         `gorm:"type:text" json:"feedback"`
	GradedByID *uint          `gorm:"index" json:"graded_by_id"`
	GradedBy   *User          `gorm:"foreignKey:GradedByID" json:"graded_by,omitempty"`
	CreatedAt  time.Time      `gorm:"index" json:"created_at"`
	UpdatedAt  time.Time      `json:"updated_at"`
	DeletedAt  gorm.DeletedAt `gorm:"index" json:"-"`
}
