package models

import "time"

// ProgramStudi represents a study program (faculty department)
// that has a one-to-many relationship with User
type ProgramStudi struct {
	ID        uint      `gorm:"primaryKey" json:"id"`
	Name      string    `gorm:"size:100;uniqueIndex;not null" json:"name"`
	CreatedAt time.Time `json:"created_at"`
	UpdatedAt time.Time `json:"updated_at"`
}
