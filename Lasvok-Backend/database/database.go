package database

import (
	"fmt"
	"log"
	"time"

	"gorm.io/driver/postgres"
	"gorm.io/gorm"
	"gorm.io/gorm/logger"
	"simo/internal/config"
	"simo/internal/models"
)

// DB is the global gorm database connection instance
var DB *gorm.DB

// InitDB initializes and tests connection to PostgreSQL, then runs migrations
func InitDB() (*gorm.DB, error) {
	cfg := config.AppConfig

	dsn := fmt.Sprintf("host=%s user=%s password=%s dbname=%s port=%d sslmode=%s TimeZone=Asia/Jakarta",
		cfg.DBHost,
		cfg.DBUser,
		cfg.DBPassword,
		cfg.DBName,
		cfg.DBPort,
		cfg.DBSslMode,
	)

	db, err := gorm.Open(postgres.Open(dsn), &gorm.Config{
		Logger: logger.Default.LogMode(logger.Info),
	})
	if err != nil {
		return nil, err
	}

	// Configure SQL Connection Pool
	sqlDB, err := db.DB()
	if err == nil {
		sqlDB.SetMaxIdleConns(10)
		sqlDB.SetMaxOpenConns(100)
		sqlDB.SetConnMaxLifetime(time.Hour)
	}

	DB = db

	// Auto-run schema migration
	if err := Migrate(); err != nil {
		log.Printf("Migration failed: %v", err)
		return nil, err
	}

	return DB, nil
}

// Migrate performs GORM auto-migrations for all 3NF tables
func Migrate() error {
	log.Println("Applying schema migrations...")
	return DB.AutoMigrate(
		&models.Role{},
		&models.Group{},
		&models.User{},
		&models.Task{},
		&models.Attachment{},
		&models.Submission{},
		&models.Announcement{},
	)
}
