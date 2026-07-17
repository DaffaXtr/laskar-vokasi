import React, { useState } from "react";

interface FileUploadProps {
    label?: string;
    accept?: string;
    onFileSelect: (file: File | null) => void;
    error?: string;
}

export const FileUpload: React.FC<FileUploadProps> = ({ label, accept, onFileSelect, error }) => {
    const [selectedFile, setSelectedFile] = useState<File | null>(null);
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

        if (e.dataTransfer.files && e.dataTransfer.files[0]) {
            const file = e.dataTransfer.files[0];
            setSelectedFile(file);
            onFileSelect(file);
        }
    };

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            const file = e.target.files[0];
            setSelectedFile(file);
            onFileSelect(file);
        }
    };

    return (
        <div className="space-y-1.5 w-full">
            {label && <label className="text-[10px] uppercase font-bold text-neutral-500 dark:text-neutral-400 block tracking-wider">{label}</label>}

            <div
                onDragEnter={handleDrag}
                onDragOver={handleDrag}
                onDragLeave={handleDrag}
                onDrop={handleDrop}
                className={`border-2 border-dashed rounded-xl p-5 text-center cursor-pointer min-h-[120px] flex flex-col items-center justify-center transition-all ${isDragActive ? "border-brand-gold bg-brand-gold/5" : "border-neutral-200 hover:border-brand-orange/30 bg-neutral-50 dark:border-brand-sand/10 dark:hover:border-brand-orange/30 dark:bg-neutral-950/20"
                    } ${error ? "border-red-500/50" : ""}`}
            >
                {selectedFile ? (
                    <div className="space-y-1 px-4 w-full text-center">
                        <span className="block text-xs font-bold text-neutral-800 dark:text-white truncate">{selectedFile.name}</span>
                        <span className="block text-[10px] text-neutral-500 font-semibold uppercase">{(selectedFile.size / 1024).toFixed(1)} KB</span>
                        <button
                            type="button"
                            onClick={(e) => {
                                e.stopPropagation();
                                setSelectedFile(null);
                                onFileSelect(null);
                            }}
                            className="text-[10px] text-red-500 hover:text-red-600 dark:text-red-400 dark:hover:text-red-300 font-bold underline mt-1"
                        >
                            Hapus File
                        </button>
                    </div>
                ) : (
                    <div className="space-y-1">
                        <span className="block text-xs text-neutral-600 dark:text-neutral-300">Drag & Drop berkas di sini</span>
                        <span className="block text-[10px] text-neutral-400 dark:text-neutral-500">atau klik untuk membuka folder</span>
                    </div>
                )}
                <input
                    type="file"
                    accept={accept}
                    onChange={handleFileChange}
                    className="hidden"
                    id="reusable-file-picker"
                />
                <label htmlFor="reusable-file-picker" className="absolute inset-0 cursor-pointer" />
            </div>
            {error && <span className="text-[10px] text-red-500 font-bold block">{error}</span>}
        </div>
    );
};
