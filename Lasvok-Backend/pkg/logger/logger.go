package logger

import (
	"context"
	"log/slog"
	"os"
)

var Log *slog.Logger

func init() {
	// Initialize structured JSON logger to standard output
	Log = slog.New(slog.NewJSONHandler(os.Stdout, &slog.HandlerOptions{
		Level: slog.LevelInfo,
	}))
}

// Info logs a structured message at LevelInfo
func Info(msg string, keysAndValues ...interface{}) {
	Log.Info(msg, keysAndValues...)
}

// Error logs a structured message at LevelError
func Error(msg string, err error, keysAndValues ...interface{}) {
	args := append([]interface{}{"error", err.Error()}, keysAndValues...)
	Log.Error(msg, args...)
}

// Warn logs a structured message at LevelWarn
func Warn(msg string, keysAndValues ...interface{}) {
	Log.Warn(msg, keysAndValues...)
}

// WithContext returns a logger bound to a context (traceability)
func WithContext(ctx context.Context) *slog.Logger {
	return Log
}
