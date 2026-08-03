package main

import (
	"fmt"
	"log"
	"golang.org/x/crypto/bcrypt"
	"simo/database"
	"simo/internal/config"
	"simo/internal/models"
)

func main() {
	config.LoadConfig()
	db, err := database.InitDB()
	if err != nil {
		log.Fatalf("InitDB error: %v", err)
	}

	var mhsRole models.Role
	if err := db.Where("name = ?", "Mahasiswa").First(&mhsRole).Error; err != nil {
		log.Fatalf("Mahasiswa role not found: %v", err)
	}

	hashedPassword, err := bcrypt.GenerateFromPassword([]byte("password123"), bcrypt.DefaultCost)
	if err != nil {
		log.Fatalf("Bcrypt error: %v", err)
	}

	// Hard delete any existing user with these NIMs so we can create completely clean records
	nims := []string{"15231159999", "mabafresh", "mabaprofil"}
	for _, nim := range nims {
		db.Unscoped().Where("nim = ?", nim).Delete(&models.User{})
	}

	// 1. Akun Maba Fresh 1: 15231159999 (Login Pertama Kali)
	freshUser1 := models.User{
		NIM:               "15231159999",
		Name:              "Rian Maba Vokasi",
		Password:          string(hashedPassword),
		RoleID:            mhsRole.ID,
		IsFirstLogin:      true,
		IsProfileComplete: false,
	}
	if err := db.Create(&freshUser1).Error; err != nil {
		log.Fatalf("Failed to create fresh user 1: %v", err)
	}
	fmt.Println("✅ Akun Maba Fresh 1 (15231159999) Berhasil Di-Reset Ke Fresh 100%!")

	// 2. Akun Maba Fresh 2: mabafresh (Login Pertama Kali)
	freshUser2 := models.User{
		NIM:               "mabafresh",
		Name:              "Ksatria Maba Fresh",
		Password:          string(hashedPassword),
		RoleID:            mhsRole.ID,
		IsFirstLogin:      true,
		IsProfileComplete: false,
	}
	if err := db.Create(&freshUser2).Error; err != nil {
		log.Fatalf("Failed to create fresh user 2: %v", err)
	}
	fmt.Println("✅ Akun Maba Fresh 2 (mabafresh) Berhasil Di-Reset Ke Fresh 100%!")

	// 3. Akun Maba Fresh 3: mabaprofil (Tahap 2 Onboarding)
	freshUser3 := models.User{
		NIM:               "mabaprofil",
		Name:              "Siti Maba Isi Profil",
		Password:          string(hashedPassword),
		RoleID:            mhsRole.ID,
		IsFirstLogin:      false,
		IsProfileComplete: false,
	}
	if err := db.Create(&freshUser3).Error; err != nil {
		log.Fatalf("Failed to create fresh user 3: %v", err)
	}
	fmt.Println("✅ Akun Maba Fresh 3 (mabaprofil) Berhasil Di-Reset!")
}
