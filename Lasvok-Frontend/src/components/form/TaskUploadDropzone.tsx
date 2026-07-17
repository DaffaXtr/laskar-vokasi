"use client";
import React, { useState } from "react";

interface TaskUploadDropzoneProps {
    onFileSelect: (file: File) => void;
    selectedFile: File | null;
    onClear: () => void;
    isLoading: boolean;
}

export default function TaskUploadDropzone({
    onFileSelect,
    selectedFile,
    onClear,
    isLoading,
}: TaskUploadDropzoneProps) {
    const [isDragActive, setIsDragActive] = useState(false);

    const handleDrag = (e: React.DragEvent) => {
        e.preventDefault();
        e.stopPropagation();
        if (e.type === "dragenter" || e.type === "dragover") {
            setIsDragActive(true);
        } else if (e.type === "dragleave") {
            setIsDragActive(false);
        }
    };

    const handleDrop = (e: React.DragEvent) => {
        e.preventDefault();
        e.stopPropagation();
        setIsDragActive(false);
        if (!isLoading && e.dataTransfer.files && e.dataTransfer.files[0]) {
            onFileSelect(e.dataTransfer.files[0]);
        }
    };

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (!isLoading && e.target.files && e.target.files[0]) {
            onFileSelect(e.target.files[0]);
        }
    };

    return (
        <div className="space-y-4">
            <div
                onDragEnter={handleDrag}
                onDragOver={handleDrag}
                onDragLeave={handleDrag}
                onDrop={handleDrop}
                className={`relative border-2 border-dashed rounded-2xl p-6 text-center transition-all duration-200 flex flex-col items-center justify-center cursor-pointer min-h-48 ${isDragActive
                        ? "border-brand-500 bg-brand-50/50 dark:bg-brand-500/10 scale-[0.99]"
                        : "border-gray-200 dark:border-gray-800 hover:border-brand-300 dark:hover:border-brand-500/50 bg-gray-50 dark:bg-gray-800/10"
                    } ${isLoading ? "opacity-60 cursor-not-allowed" : ""}`}
            >
                <div className="flex flex-col items-center justify-center space-y-3">
                    <div className="h-12 w-12 rounded-full bg-brand-50 dark:bg-brand-500/10 flex items-center justify-center">
                        <svg
                            className="w-6 h-6 text-brand-500"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                        >
                            <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={1.5}
                                d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"
                            />
                        </svg>
                    </div>

                    {selectedFile ? (
                        <div className="space-y-1 min-w-0 max-w-xs px-2">
                            <span className="block text-theme-xs font-semibold text-gray-700 dark:text-gray-200 truncate">
                                {selectedFile.name}
                            </span>
                            <span className="block text-[10px] text-gray-400 font-medium">
                                {(selectedFile.size / 1024 / 1024).toFixed(2)} MB
                            </span>
                        </div>
                    ) : (
                        <div className="space-y-1">
                            <span className="block text-theme-sm font-semibold text-gray-700 dark:text-gray-200">
                                Tarik & Lepas berkas Anda di sini
                            </span>
                            <span className="block text-theme-xs text-gray-400 font-medium">
                                atau klik untuk memilih file dari komputer
                            </span>
                            <span className="block text-[10px] text-gray-400 font-medium pt-1">
                                Format yang didukung: PDF, ZIP, Gambar (max 10MB)
                            </span>
                        </div>
                    )}
                </div>

                {!isLoading && (
                    <>
                        <input
                            type="file"
                            onChange={handleFileChange}
                            className="absolute inset-0 opacity-0 cursor-pointer w-full h-full"
                            id="sub-file-uploader"
                        />
                        <label htmlFor="sub-file-uploader" className="absolute inset-0 cursor-pointer" />
                    </>
                )}
            </div>

            {selectedFile && !isLoading && (
                <button
                    type="button"
                    onClick={onClear}
                    className="w-full py-2 border border-error-200 dark:border-error-500/20 bg-error-50 dark:bg-error-500/10 hover:bg-error-100 dark:hover:bg-error-500/20 text-error-700 dark:text-error-400 text-theme-xs font-medium rounded-xl transition"
                >
                    Batalkan Pilihan
                </button>
            )}
        </div>
    );
}
