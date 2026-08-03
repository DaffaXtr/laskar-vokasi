package models

import (
	"time"

	"gorm.io/gorm"
)

// User represents a system user (Admin, Siber, PK, or Mahasiswa)
type User struct {
	ID                uint           `gorm:"primaryKey" json:"id"`
	NIM               string         `gorm:"size:50;uniqueIndex;not null" json:"nim"` // NIM/Username
	Name              string         `gorm:"size:255;not null;index" json:"name"`
	Password          string         `gorm:"size:255;not null" json:"-"`
	RoleID            uint           `gorm:"not null;index" json:"role_id"`
	Role              Role           `gorm:"foreignKey:RoleID" json:"role,omitempty"`
	GroupID           *uint          `gorm:"index" json:"group_id,omitempty"`
	Group             *Group         `gorm:"foreignKey:GroupID" json:"group,omitempty"`
	ProgramStudiID    *uint          `gorm:"index" json:"program_studi_id,omitempty"`
	ProgramStudi      *ProgramStudi  `gorm:"foreignKey:ProgramStudiID" json:"program_studi,omitempty"`
	WhatsApp          string         `gorm:"size:20" json:"whatsapp"`
	PhotoURL          string         `gorm:"type:text" json:"photo_url"`

	IsFirstLogin      bool           `gorm:"default:true;not null" json:"is_first_login"`
	IsProfileComplete bool           `gorm:"default:false;not null" json:"is_profile_complete"`
	CreatedAt         time.Time      `json:"created_at"`
	UpdatedAt         time.Time      `json:"updated_at"`
	DeletedAt         gorm.DeletedAt `gorm:"index" json:"-"`
}
