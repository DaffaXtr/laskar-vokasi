package config

import (
	"os"
	"strconv"

	"github.com/joho/godotenv"
)

// Config holds all config variables for the application
type Config struct {
	Port int
	Env  string

	DBHost     string
	DBPort     int
	DBUser     string
	DBPassword string
	DBName     string
	DBSslMode  string

	RedisHost     string
	RedisPort     int
	RedisPassword string
	RedisDB       int

	S3Endpoint  string
	S3AccessKey string
	S3SecretKey string
	S3Region    string
	S3Bucket    string
	S3UseSSL    bool

	JWTSecret             string
	JWTExpiryHours        int
	JWTRefreshExpiryDays  int
	RecaptchaSecret string

	// AllowedOrigins is a comma-separated list of allowed CORS origins.
	// Example: "http://localhost:3000,https://simo.lasvok.id"
	AllowedOrigins string
}

// AppConfig is the global configuration instance
var AppConfig *Config

// LoadConfig loads variables from .env and maps them to AppConfig
func LoadConfig() *Config {
	// Try loading .env file, ignore error if it doesn't exist
	_ = godotenv.Load()

	AppConfig = &Config{
		Port:           getEnvAsInt("PORT", 8080),
		Env:            getEnv("ENV", "development"),
		DBHost:         getEnv("DB_HOST", "127.0.0.1"),
		DBPort:         getEnvAsInt("DB_PORT", 5432),
		DBUser:         getEnv("DB_USER", "postgres"),
		DBPassword:     getEnv("DB_PASSWORD", "postgres"),
		DBName:         getEnv("DB_NAME", "simo_db"),
		DBSslMode:      getEnv("DB_SSLMODE", "disable"),
		RedisHost:      getEnv("REDIS_HOST", "127.0.0.1"),
		RedisPort:      getEnvAsInt("REDIS_PORT", 6379),
		RedisPassword:  getEnv("REDIS_PASSWORD", ""),
		RedisDB:        getEnvAsInt("REDIS_DB", 0),
		S3Endpoint:     getEnv("S3_ENDPOINT", ""),
		S3AccessKey:    getEnv("S3_ACCESS_KEY", ""),
		S3SecretKey:    getEnv("S3_SECRET_KEY", ""),
		S3Region:       getEnv("S3_REGION", ""),
		S3Bucket:       getEnv("S3_BUCKET", ""),
		S3UseSSL:       getEnvAsBool("S3_USE_SSL", true),
		JWTSecret:            getEnv("JWT_SECRET", "default_secret_key"),
		JWTExpiryHours:       getEnvAsInt("JWT_EXPIRY_HOURS", 24),
		JWTRefreshExpiryDays: getEnvAsInt("JWT_REFRESH_EXPIRY_DAYS", 7),
		RecaptchaSecret:      getEnv("RECAPTCHA_SECRET", ""),
		// Default: localhost saja. Di production isi dengan origin frontend yang nyata.
		AllowedOrigins:       getEnv("ALLOWED_ORIGINS", "http://localhost:3000"),
	}

	return AppConfig
}

func getEnv(key, defaultVal string) string {
	if value, exists := os.LookupEnv(key); exists {
		return value
	}
	return defaultVal
}

func getEnvAsInt(key string, defaultVal int) int {
	valStr := getEnv(key, "")
	if val, err := strconv.Atoi(valStr); err == nil {
		return val
	}
	return defaultVal
}

func getEnvAsBool(key string, defaultVal bool) bool {
	valStr := getEnv(key, "")
	if val, err := strconv.ParseBool(valStr); err == nil {
		return val
	}
	return defaultVal
}
