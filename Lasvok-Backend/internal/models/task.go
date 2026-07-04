package models

import (
	"time"

	"gorm.io/gorm"
)

// Task represents an Ospek task created by Admin
type Task struct {
	ID          uint           `gorm:"primaryKey" json:"id"`
	Title       string         `gorm:"size:255;not null" json:"title"`
	Description string         `gorm:"type:text" json:"description"`
	Deadline    time.Time      `gorm:"not null" json:"deadline"`
	Attachments []Attachment   `gorm:"foreignKey:TaskID;constraint:OnDelete:CASCADE;" json:"attachments,omitempty"`
	CreatedAt   time.Time      `json:"created_at"`
	UpdatedAt   time.Time      `json:"updated_at"`
	DeletedAt   gorm.DeletedAt `gorm:"index" json:"-"`
}

// Attachment represents attachment briefs/materials for a Task
type Attachment struct {
	ID        uint           `gorm:"primaryKey" json:"id"`
	TaskID    uint           `gorm:"not null;index" json:"task_id"`
	FileName  string         `gorm:"size:255;not null" json:"file_name"`
	FileURL   string         `gorm:"size:512;not null" json:"file_url"`
	CreatedAt time.Time      `json:"created_at"`
	UpdatedAt time.Time      `json:"updated_at"`
	DeletedAt gorm.DeletedAt `gorm:"index" json:"-"`
}
