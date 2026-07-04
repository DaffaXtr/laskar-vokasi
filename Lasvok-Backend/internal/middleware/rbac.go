package middleware

import (
	"github.com/gofiber/fiber/v2"
)

// RequireRole restricts access to routes based on allowed roles.
// It also enforces strict onboarding constraints for "Mahasiswa" role.
func RequireRole(allowedRoles ...string) fiber.Handler {
	return func(c *fiber.Ctx) error {
		roleVal := c.Locals("role")
		if roleVal == nil {
			return c.Status(fiber.StatusUnauthorized).JSON(fiber.Map{
				"message": "Unauthorized: role not found in context",
			})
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
			return c.Status(fiber.StatusForbidden).JSON(fiber.Map{
				"message": "Forbidden: insufficient permissions",
			})
		}

		// Enforce strict onboarding checks for "Mahasiswa" role
		if userRole == "Mahasiswa" {
			isFirstLogin, _ := c.Locals("is_first_login").(bool)
			isProfileComplete, _ := c.Locals("is_profile_complete").(bool)
			currentPath := c.Path()

			// Define bypass endpoints for onboarding steps
			isPasswordRoute := currentPath == "/api/v1/mhs/force-reset-password"
			isProfileRoute := currentPath == "/api/v1/mhs/complete-profile"

			// If first login is true, student is forced to change password
			if isFirstLogin && !isPasswordRoute {
				return c.Status(fiber.StatusForbidden).JSON(fiber.Map{
					"code":    "FORCE_RESET_PASSWORD",
					"message": "Forbidden: You must change your default password first",
				})
			}

			// If first login is completed but profile is incomplete, force completion
			if !isFirstLogin && !isProfileComplete && !isProfileRoute && !isPasswordRoute {
				return c.Status(fiber.StatusForbidden).JSON(fiber.Map{
					"code":    "COMPLETE_PROFILE",
					"message": "Forbidden: You must complete your profile first",
				})
			}
		}

		return c.Next()
	}
}
