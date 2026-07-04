package middleware

import (
	"net/http"

	"github.com/gin-gonic/gin"
)

// RequireRole restricts access to routes based on allowed roles.
// It also enforces strict onboarding constraints for "Mahasiswa" role.
func RequireRole(allowedRoles ...string) gin.HandlerFunc {
	return func(c *gin.Context) {
		roleVal, exists := c.Get("role")
		if !exists || roleVal == nil {
			c.AbortWithStatusJSON(http.StatusUnauthorized, gin.H{
				"message": "Unauthorized: role not found in context",
			})
			return
		}

		userRole := roleVal.(string)

		// Check if user's role is in the allowed list
		roleAllowed := false
		for _, role := range allowedRoles {
			if role == userRole {
				roleAllowed = true
				break
			}
		}

		if !roleAllowed {
			c.AbortWithStatusJSON(http.StatusForbidden, gin.H{
				"message": "Forbidden: insufficient permissions",
			})
			return
		}

		// Enforce strict onboarding checks for "Mahasiswa" role
		if userRole == "Mahasiswa" {
			isFirstLoginVal, _ := c.Get("is_first_login")
			isFirstLogin, _ := isFirstLoginVal.(bool)

			isProfileCompleteVal, _ := c.Get("is_profile_complete")
			isProfileComplete, _ := isProfileCompleteVal.(bool)

			currentPath := c.Request.URL.Path

			// Define bypass endpoints for onboarding steps
			isPasswordRoute := currentPath == "/api/v1/mhs/force-reset-password"
			isProfileRoute := currentPath == "/api/v1/mhs/complete-profile"

			// If first login is true, student is forced to change password
			if isFirstLogin && !isPasswordRoute {
				c.AbortWithStatusJSON(http.StatusForbidden, gin.H{
					"code":    "FORCE_RESET_PASSWORD",
					"message": "Forbidden: You must change your default password first",
				})
				return
			}

			// If first login is completed but profile is incomplete, force completion
			if !isFirstLogin && !isProfileComplete && !isProfileRoute && !isPasswordRoute {
				c.AbortWithStatusJSON(http.StatusForbidden, gin.H{
					"code":    "COMPLETE_PROFILE",
					"message": "Forbidden: You must complete your profile first",
				})
				return
			}
		}

		c.Next()
	}
}

