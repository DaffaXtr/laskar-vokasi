package main

import (
	"fmt"
	"log"
	"simo/database"
	"simo/internal/config"
	"simo/internal/models"
	"simo/pkg/hash"
)

func main() {
	config.LoadConfig()
	db, err := database.InitDB()
	if err != nil {
		log.Fatalf("InitDB error: %v", err)
	}

	var users []models.User
	if err := db.Preload("Role").Find(&users).Error; err != nil {
		log.Fatalf("Find users error: %v", err)
	}

	fmt.Println("=== DATABASE USERS ===")
	for _, u := range users {
		roleName := u.Role.Name
		fmt.Printf("ID: %d | NIM: '%s' | Name: '%s' | Role: '%s'\n", u.ID, u.NIM, u.Name, roleName)

		passwords := []string{"admin123", "password123", "12345678", "maba2026", "lasvok2026", "password", "admin"}
		matchedPass := ""
		for _, p := range passwords {
			if hash.VerifyPassword(p, u.Password) {
				matchedPass = p
				break
			}
		}
		if matchedPass != "" {
			fmt.Printf("   -> VALID PASSWORD FOR LOGIN: '%s'\n", matchedPass)
		} else {
			fmt.Printf("   -> Password Hash: %s\n", u.Password)
		}
	}
	fmt.Println("======================")
}
