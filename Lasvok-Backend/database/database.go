package database

import (
	"fmt"
	"log"
	"time"

	"golang.org/x/crypto/bcrypt"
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
		sqlDB.SetMaxIdleConns(30)
		sqlDB.SetMaxOpenConns(250)
		sqlDB.SetConnMaxLifetime(time.Hour)
		sqlDB.SetConnMaxIdleTime(10 * time.Minute)
	}

	DB = db

	// Auto-run schema migration
	if err := Migrate(); err != nil {
		log.Printf("Migration failed: %v", err)
		return nil, err
	}

	// Auto-run database seeding
	if err := Seed(); err != nil {
		log.Printf("Seeding failed: %v", err)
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
		&models.ProgramStudi{},
		&models.User{},
		&models.Task{},
		&models.Attachment{},
		&models.Submission{},
		&models.Announcement{},
	)
}

// Seed checks if roles and admin user exist, and seeds them if they don't
func Seed() error {
	log.Println("Checking database seeds...")

	// 1. Seed Roles
	var roleCount int64
	if err := DB.Model(&models.Role{}).Count(&roleCount).Error; err != nil {
		return fmt.Errorf("failed to count roles: %w", err)
	}

	if roleCount == 0 {
		log.Println("Seeding default roles (Admin, Siber, PK, Mahasiswa)...")
		roles := []models.Role{
			{Name: "Admin"},
			{Name: "Siber"},
			{Name: "PK"},
			{Name: "Mahasiswa"},
		}
		if err := DB.Create(&roles).Error; err != nil {
			return fmt.Errorf("failed to seed roles: %w", err)
		}
		log.Println("Default roles seeded successfully.")
	}

	// 2. Seed Default Admin User
	var adminRole models.Role
	if err := DB.Where("name = ?", "Admin").First(&adminRole).Error; err != nil {
		return fmt.Errorf("failed to find Admin role: %w", err)
	}

	var adminCount int64
	if err := DB.Model(&models.User{}).Where("role_id = ?", adminRole.ID).Count(&adminCount).Error; err != nil {
		return fmt.Errorf("failed to count admin users: %w", err)
	}

	if adminCount == 0 {
		log.Println("Seeding default admin user...")
		// Hash default password 'admin123'
		hashedPassword, err := bcrypt.GenerateFromPassword([]byte("admin123"), bcrypt.DefaultCost)
		if err != nil {
			return fmt.Errorf("failed to hash password: %w", err)
		}

		adminUser := models.User{
			NIM:               "admin",
			Name:              "Administrator SIMO",
			Password:          string(hashedPassword),
			RoleID:            adminRole.ID,
			IsFirstLogin:      false, // Admin doesn't need to force change password
			IsProfileComplete: true,
		}

		if err := DB.Create(&adminUser).Error; err != nil {
			return fmt.Errorf("failed to seed admin user: %w", err)
		}
		log.Println("Default admin user (NIM: admin, Password: admin123) seeded successfully.")
	}

	// 3. Seed Program Studi
	var prodiCount int64
	if err := DB.Model(&models.ProgramStudi{}).Count(&prodiCount).Error; err != nil {
		return fmt.Errorf("failed to count program studi: %w", err)
	}

	if prodiCount == 0 {
		log.Println("Seeding program studi...")
		prodis := []models.ProgramStudi{
			{Name: "D3 Akuntansi"},
			{Name: "D3 Bahasa Inggris"},
			{Name: "D3 Keperawatan"},
			{Name: "D3 Manajemen Pemasaran"},
			{Name: "D3 Perpajakan"},
			{Name: "D4 Akuntansi Bisnis Digital"},
			{Name: "D4 Destinasi Pariwisata"},
			{Name: "D4 Fisioterapi"},
			{Name: "D4 Kearsipan dan Informasi Digital"},
			{Name: "D4 Keselamatan dan Kesehatan Kerja"},
			{Name: "D4 Manajemen Pemasaran Digital"},
			{Name: "D4 Manajemen Perhotelan"},
			{Name: "D4 Manajemen Perkantoran Digital"},
			{Name: "D4 Pengobatan Tradisional"},
			{Name: "D4 Perbankan dan Keuangan"},
			{Name: "D4 Teknik Informatika"},
			{Name: "D4 Teknologi Kesehatan Gigi"},
			{Name: "D4 Teknologi Laboratorium Medik"},
			{Name: "D4 Teknologi Radiologi Pencitraan"},
			{Name: "D4 Teknologi Rekayasa Instrumentasi dan Kontrol"},
			{Name: "D4 Teknologi Veteriner"},
		}
		if err := DB.Create(&prodis).Error; err != nil {
			return fmt.Errorf("failed to seed program studi: %w", err)
		}
		log.Println("Program studi seeded successfully.")
	}

	return nil
}
