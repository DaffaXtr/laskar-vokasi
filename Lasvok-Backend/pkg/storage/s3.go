package storage

import (
	"context"
	"mime"
	"path/filepath"
	"strings"
	"time"

	"github.com/aws/aws-sdk-go-v2/aws"
	"github.com/aws/aws-sdk-go-v2/config"
	"github.com/aws/aws-sdk-go-v2/credentials"
	"github.com/aws/aws-sdk-go-v2/service/s3"
	appConfig "simo/internal/config"
)

// S3Storage provides operations on S3-compatible Object Storage
type S3Storage struct {
	Client        *s3.Client
	PresignClient *s3.PresignClient
	Bucket        string
}

// StorageClient is the global instance of the S3-compatible client
var StorageClient *S3Storage

// InitS3 initializes the S3 client using credentials from the AppConfig
func InitS3() (*S3Storage, error) {
	cfg := appConfig.AppConfig

	awsCfg, err := config.LoadDefaultConfig(context.TODO(),
		config.WithRegion(cfg.S3Region),
		config.WithCredentialsProvider(credentials.NewStaticCredentialsProvider(
			cfg.S3AccessKey,
			cfg.S3SecretKey,
			"",
		)),
	)
	if err != nil {
		return nil, err
	}

	// Initialize S3 client with optional custom endpoint for S3-compatible storage providers
	client := s3.NewFromConfig(awsCfg, func(o *s3.Options) {
		if cfg.S3Endpoint != "" {
			o.BaseEndpoint = aws.String(cfg.S3Endpoint)
		}
	})

	presignClient := s3.NewPresignClient(client)

	StorageClient = &S3Storage{
		Client:        client,
		PresignClient: presignClient,
		Bucket:        cfg.S3Bucket,
	}

	return StorageClient, nil
}

// GeneratePresignedUploadURL generates a Pre-signed URL for direct file upload from frontend
func (s *S3Storage) GeneratePresignedUploadURL(ctx context.Context, objectKey string, expiresAfter time.Duration) (string, error) {
	presignedReq, err := s.PresignClient.PresignPutObject(ctx, &s3.PutObjectInput{
		Bucket: aws.String(s.Bucket),
		Key:    aws.String(objectKey),
	}, s3.WithPresignExpires(expiresAfter))
	if err != nil {
		return "", err
	}

	return presignedReq.URL, nil
}

// getMimeType returns standard MIME types based on file extension
func getMimeType(key string) string {
	ext := strings.ToLower(filepath.Ext(key))
	switch ext {
	case ".pdf":
		return "application/pdf"
	case ".png":
		return "image/png"
	case ".jpg", ".jpeg":
		return "image/jpeg"
	case ".gif":
		return "image/gif"
	case ".webp":
		return "image/webp"
	case ".txt":
		return "text/plain"
	case ".html", ".htm":
		return "text/html"
	}
	if mimeType := mime.TypeByExtension(ext); mimeType != "" {
		return mimeType
	}
	return ""
}

// GeneratePresignedDownloadURL generates a Pre-signed URL for downloading/viewing files securely
func (s *S3Storage) GeneratePresignedDownloadURL(ctx context.Context, objectKey string, expiresAfter time.Duration) (string, error) {
	input := &s3.GetObjectInput{
		Bucket:                     aws.String(s.Bucket),
		Key:                        aws.String(objectKey),
		ResponseContentDisposition: aws.String("inline"),
	}

	if mimeType := getMimeType(objectKey); mimeType != "" {
		input.ResponseContentType = aws.String(mimeType)
	}

	presignedReq, err := s.PresignClient.PresignGetObject(ctx, input, s3.WithPresignExpires(expiresAfter))
	if err != nil {
		return "", err
	}

	return presignedReq.URL, nil
}
