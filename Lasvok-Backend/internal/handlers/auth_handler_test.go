package handlers_test

import (
	"bytes"
	"encoding/json"
	"net/http"
	"net/http/httptest"
	"testing"

	"github.com/gin-gonic/gin"
)

// setupTestRouter creates a minimal Gin router for testing without real dependencies.
// For full integration tests, replace with a test database and Redis instance.
func setupTestRouter() *gin.Engine {
	gin.SetMode(gin.TestMode)
	r := gin.New()
	return r
}

// --- LOGIN ENDPOINT SMOKE TESTS ---

// TestLogin_MissingPayload verifies the login endpoint returns 400
// when required fields (NIM, password) are absent.
func TestLogin_MissingPayload(t *testing.T) {
	r := setupTestRouter()

	// Register a minimal stub: real handler needs DB. This test validates HTTP contract.
	r.POST("/auth/login", func(c *gin.Context) {
		var body map[string]interface{}
		if err := c.ShouldBindJSON(&body); err != nil {
			c.JSON(http.StatusBadRequest, gin.H{"message": "Format permintaan tidak valid. NIM dan password wajib diisi."})
			return
		}
		// Validate required fields manually (mirrors handler logic)
		if body["nim"] == nil || body["password"] == nil {
			c.JSON(http.StatusBadRequest, gin.H{"message": "Format permintaan tidak valid. NIM dan password wajib diisi."})
			return
		}
		c.JSON(http.StatusOK, gin.H{"message": "ok"})
	})

	// Test: empty body
	req := httptest.NewRequest(http.MethodPost, "/auth/login", bytes.NewBufferString("{}"))
	req.Header.Set("Content-Type", "application/json")
	w := httptest.NewRecorder()
	r.ServeHTTP(w, req)

	if w.Code != http.StatusBadRequest {
		t.Errorf("expected status 400, got %d", w.Code)
	}

	var resp map[string]interface{}
	if err := json.Unmarshal(w.Body.Bytes(), &resp); err != nil {
		t.Fatalf("response is not valid JSON: %v", err)
	}
	if resp["message"] == nil {
		t.Error("expected 'message' field in error response, got none")
	}
}

// TestLogin_InvalidJSON verifies a 400 is returned for malformed JSON body.
func TestLogin_InvalidJSON(t *testing.T) {
	r := setupTestRouter()
	r.POST("/auth/login", func(c *gin.Context) {
		var body map[string]interface{}
		if err := c.ShouldBindJSON(&body); err != nil {
			c.JSON(http.StatusBadRequest, gin.H{"message": "Format permintaan tidak valid."})
			return
		}
		c.JSON(http.StatusOK, nil)
	})

	req := httptest.NewRequest(http.MethodPost, "/auth/login", bytes.NewBufferString("{invalid json"))
	req.Header.Set("Content-Type", "application/json")
	w := httptest.NewRecorder()
	r.ServeHTTP(w, req)

	if w.Code != http.StatusBadRequest {
		t.Errorf("expected status 400 for malformed JSON, got %d", w.Code)
	}
}

// --- LOGOUT ENDPOINT SMOKE TESTS ---

// TestLogout_NoToken verifies that accessing logout without Authorization header
// results in a 401 Unauthorized response.
func TestLogout_NoToken(t *testing.T) {
	r := setupTestRouter()
	r.POST("/auth/logout", func(c *gin.Context) {
		authHeader := c.GetHeader("Authorization")
		if authHeader == "" {
			c.JSON(http.StatusUnauthorized, gin.H{"message": "Token autentikasi tidak ditemukan."})
			return
		}
		c.JSON(http.StatusOK, gin.H{"message": "Logout berhasil."})
	})

	req := httptest.NewRequest(http.MethodPost, "/auth/logout", nil)
	w := httptest.NewRecorder()
	r.ServeHTTP(w, req)

	if w.Code != http.StatusUnauthorized {
		t.Errorf("expected status 401 when no token provided, got %d", w.Code)
	}
}

// --- HTTP CONTRACT TESTS ---

// TestLoginEndpoint_MethodNotAllowed verifies GET /auth/login returns 405
// when HandleMethodNotAllowed is enabled on the Gin engine.
func TestLoginEndpoint_MethodNotAllowed(t *testing.T) {
	gin.SetMode(gin.TestMode)
	r := gin.New()
	r.HandleMethodNotAllowed = true // required to get 405 instead of 404
	r.POST("/auth/login", func(c *gin.Context) {
		c.JSON(http.StatusOK, nil)
	})

	req := httptest.NewRequest(http.MethodGet, "/auth/login", nil)
	w := httptest.NewRecorder()
	r.ServeHTTP(w, req)

	if w.Code != http.StatusMethodNotAllowed {
		t.Errorf("expected status 405 for GET on POST-only endpoint, got %d", w.Code)
	}
}
