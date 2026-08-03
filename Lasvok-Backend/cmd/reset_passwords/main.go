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

	// Reset Admin password to 'admin123'
	hashAdmin, _ := bcrypt.GenerateFromPassword([]byte("admin123"), 10)
	if err := db.Model(&models.User{}).Where("nim = ?", "admin").Update("password", string(hashAdmin)).Error; err != nil {
		fmt.Printf("Error resetting admin: %v\n", err)
	} else {
		fmt.Println("✅ Admin password reset to 'admin123'")
	}

	// Reset Mahasiswa Daffa (434261001) password to 'admin123'
	if err := db.Model(&models.User{}).Where("nim = ?", "434261001").Update("password", string(hashAdmin)).Error; err != nil {
		fmt.Printf("Error resetting Daffa: %v\n", err)
	} else {
		fmt.Println("✅ Mahasiswa 434261001 (Daffa) password reset to 'admin123'")
	}

	// Reset Mahasiswa Testing (20230101) password to 'admin123'
	if err := db.Model(&models.User{}).Where("nim = ?", "20230101").Update("password", string(hashAdmin)).Error; err != nil {
		fmt.Printf("Error resetting 20230101: %v\n", err)
	} else {
		fmt.Println("✅ Mahasiswa 20230101 password reset to 'admin123'")
	}
}
