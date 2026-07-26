package middleware

import (
	"context"
	"fmt"
	"net/http"
	"sync"
	"time"

	"simo/pkg/redis"

	"github.com/gin-gonic/gin"
)

// ─────────────────────────────────────────────
//  Redis Sliding Window Rate Limiter
//
//  Algorithm: fixed-window counter stored in Redis.
//  Key format: ratelimit:<route>:<ip>
//  Falls back to in-memory token bucket if Redis is unavailable.
// ─────────────────────────────────────────────

// RateLimit returns a Gin middleware that enforces a per-IP request limit
// over a sliding time window. Uses Redis when available; falls back to
// an in-memory token bucket so the server never hard-fails.
//
//	limit  – max requests allowed in the window
//	window – duration of the window (e.g. time.Minute)
//	route  – unique label for the key namespace (e.g. "login")
func RateLimit(limit int, window time.Duration, route ...string) gin.HandlerFunc {
	// Build a stable namespace for the Redis key
	namespace := "default"
	if len(route) > 0 && route[0] != "" {
		namespace = route[0]
	}

	// ── Fallback: in-memory token bucket (used when Redis is down) ──
	type visitor struct {
		lastSeen time.Time
		tokens   float64
	}
	var mu sync.Mutex
	visitors := make(map[string]*visitor)

	// Periodically clean up stale in-memory entries
	go func() {
		for {
			time.Sleep(window)
			mu.Lock()
			for ip, v := range visitors {
				if time.Since(v.lastSeen) > window*2 {
					delete(visitors, ip)
				}
			}
			mu.Unlock()
		}
	}()

	inMemoryAllow := func(ip string) bool {
		mu.Lock()
		defer mu.Unlock()

		v, exists := visitors[ip]
		if !exists {
			visitors[ip] = &visitor{lastSeen: time.Now(), tokens: float64(limit - 1)}
			return true
		}

		now := time.Now()
		elapsed := now.Sub(v.lastSeen)
		v.lastSeen = now

		rate := float64(limit) / window.Seconds()
		v.tokens += elapsed.Seconds() * rate
		if v.tokens > float64(limit) {
			v.tokens = float64(limit)
		}

		if v.tokens < 1 {
			return false
		}
		v.tokens--
		return true
	}

	// ── Redis sliding window allow check ──
	redisAllow := func(ip string) (bool, error) {
		client := redis.RedisClient
		if client == nil {
			return false, fmt.Errorf("redis unavailable")
		}

		ctx, cancel := context.WithTimeout(context.Background(), 500*time.Millisecond)
		defer cancel()

		key := fmt.Sprintf("ratelimit:%s:%s", namespace, ip)

		// Atomic INCR + EXPIRE via pipeline
		pipe := client.Pipeline()
		incr := pipe.Incr(ctx, key)
		pipe.Expire(ctx, key, window)
		_, err := pipe.Exec(ctx)
		if err != nil {
			return false, err
		}

		count := incr.Val()
		return count <= int64(limit), nil
	}

	return func(c *gin.Context) {
		ip := c.ClientIP()

		allowed, err := redisAllow(ip)
		if err != nil {
			// Redis unavailable — fall back to in-memory
			allowed = inMemoryAllow(ip)
		}

		if !allowed {
			c.AbortWithStatusJSON(http.StatusTooManyRequests, gin.H{
				"message": "Terlalu banyak percobaan. Silakan tunggu sebentar dan coba lagi.",
			})
			return
		}

		c.Next()
	}
}
