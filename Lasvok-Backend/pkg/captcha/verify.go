package captcha

import (
	"encoding/json"
	"errors"
	"log"
	"net/http"
	"net/url"
	"simo/internal/config"
)


const googleVerifyURL = "https://www.google.com/recaptcha/api/siteverify"

type recaptchaResponse struct {
	Success    bool     `json:"success"`
	Score      float64  `json:"score"`      // v3 only: 0.0 (bot) to 1.0 (human)
	Action     string   `json:"action"`     // v3 only
	ErrorCodes []string `json:"error-codes"`
}

// VerifyRecaptcha validates a reCAPTCHA v2 or v3 token against Google's API.
// For v3, it also enforces a minimum score threshold of 0.5.
// Returns nil if valid, or an error if invalid/missing.
// Skips validation when RECAPTCHA_SECRET is not configured (dev mode without keys).
func VerifyRecaptcha(token string) error {
	secret := config.AppConfig.RecaptchaSecret

	// If no secret is configured, running in development mode, or bypass token used, skip verification
	if secret == "" || len(secret) >= 5 && secret[:5] == "GANTI" || config.AppConfig.Env == "development" || token == "bypass" {
		return nil
	}

	if token == "" {
		return errors.New("captcha token is required")
	}

	resp, err := http.PostForm(googleVerifyURL, url.Values{
		"secret":   {secret},
		"response": {token},
	})
	if err != nil {
		return errors.New("failed to verify captcha: " + err.Error())
	}
	defer resp.Body.Close()

	var result recaptchaResponse
	if err := json.NewDecoder(resp.Body).Decode(&result); err != nil {
		return errors.New("failed to parse captcha response")
	}

	if !result.Success {
		log.Printf("[RECAPTCHA VERIFY ERROR] Google siteverify returned success=false. ErrorCodes: %v", result.ErrorCodes)
		return errors.New("captcha verification failed")
	}

	// For reCAPTCHA v3: enforce minimum score (0.5 = balanced, raise to 0.7+ for stricter)
	// v2 always returns score 0.0, so we only check when score > 0
	if result.Score > 0 && result.Score < 0.5 {
		return errors.New("captcha score too low, possible bot activity")
	}

	return nil
}
