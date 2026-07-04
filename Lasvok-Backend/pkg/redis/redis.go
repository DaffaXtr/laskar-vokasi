package redis

import (
	"context"
	"fmt"
	"time"

	"github.com/redis/go-redis/v9"
	appConfig "simo/internal/config"
)

// RedisClient is the global instance of the go-redis client
var RedisClient *redis.Client

// InitRedis initializes and tests the connection to Redis
func InitRedis() (*redis.Client, error) {
	cfg := appConfig.AppConfig

	client := redis.NewClient(&redis.Options{
		Addr:     fmt.Sprintf("%s:%d", cfg.RedisHost, cfg.RedisPort),
		Password: cfg.RedisPassword,
		DB:       cfg.RedisDB,
	})

	ctx, cancel := context.WithTimeout(context.Background(), 5*time.Second)
	defer cancel()

	// Ping to verify connection
	if err := client.Ping(ctx).Err(); err != nil {
		return nil, err
	}

	RedisClient = client
	return RedisClient, nil
}
