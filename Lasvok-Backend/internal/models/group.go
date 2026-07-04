package models

import "time"

// Group represents a student mentoring group supervised by a PK
type Group struct {
	ID        uint      `gorm:"primaryKey" json:"id"`
	Name      string    `gorm:"size:100;uniqueIndex;not null" json:"name"`
	PKID      *uint     `gorm:"index" json:"pk_id"` // FK to User (representing the PK panitia)
	CreatedAt time.Time `json:"created_at"`
	UpdatedAt time.Time `json:"updated_at"`
}
