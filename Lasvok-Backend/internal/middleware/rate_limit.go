package middleware

import (
	"net/http"
	"sync"
	"time"

	"github.com/gin-gonic/gin"
)

type visitor struct {
	lastSeen time.Time
	tokens   float64
}

// RateLimit implements an IP-based token bucket rate limiter middleware.
func RateLimit(limit int, window time.Duration) gin.HandlerFunc {
	var mu sync.Mutex
	visitors := make(map[string]*visitor)

	// Clean up inactive visitors periodically to prevent memory leak
	go func() {
		for {
			time.Sleep(window)
			mu.Lock()
			for ip, v := range visitors {
				if time.Since(v.lastSeen) > window {
					delete(visitors, ip)
				}
			}
			mu.Unlock()
		}
	}()

	return func(c *gin.Context) {
		ip := c.ClientIP()

		mu.Lock()
		v, exists := visitors[ip]
		if !exists {
			visitors[ip] = &visitor{
				lastSeen: time.Now(),
				tokens:   float64(limit),
			}
			mu.Unlock()
			c.Next()
			return
		}

		now := time.Now()
		elapsed := now.Sub(v.lastSeen)
		v.lastSeen = now

		// Calculate how many tokens to add since last request
		rate := float64(limit) / window.Seconds()
		v.tokens += elapsed.Seconds() * rate
		if v.tokens > float64(limit) {
			v.tokens = float64(limit)
		}

		if v.tokens < 1 {
			mu.Unlock()
			c.AbortWithStatusJSON(http.StatusTooManyRequests, gin.H{
				"message": "Too many requests. Please try again later.",
			})
			return
		}

		v.tokens--
		mu.Unlock()
		c.Next()
	}
}
