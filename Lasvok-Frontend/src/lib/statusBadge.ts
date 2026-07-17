// Mapping status tugas API → Badge color + label UI (Design_System.md §6)
export const STATUS_BADGE = {
    Approved: { color: "success" as const, label: "Disetujui" },
    Pending: { color: "warning" as const, label: "Menunggu Penilaian" },
    Rejected: { color: "error" as const, label: "Ditolak" },
    Revisi: { color: "error" as const, label: "Perlu Revisi" },
};

export type StatusType = keyof typeof STATUS_BADGE;

export function getStatusBadgeClass(status: string): string {
    switch (status) {
        case "Approved":
            return "bg-success-50 border-success-200 text-success-700 dark:bg-success-500/10 dark:border-success-500/20 dark:text-success-400";
        case "Pending":
            return "bg-warning-50 border-warning-200 text-warning-700 dark:bg-warning-500/10 dark:border-warning-500/20 dark:text-warning-400";
        case "Rejected":
            return "bg-error-50 border-error-200 text-error-700 dark:bg-error-500/10 dark:border-error-500/20 dark:text-error-400";
        case "Revisi":
            return "bg-warning-50 border-warning-200 text-warning-700 dark:bg-warning-500/10 dark:border-warning-500/20 dark:text-warning-400";
        default:
            return "bg-gray-50 border-gray-200 text-gray-500 dark:bg-white/[0.03] dark:border-gray-800 dark:text-gray-400";
    }
}

export function getStatusLabel(status: string): string {
    switch (status) {
        case "Approved":
            return "Disetujui";
        case "Pending":
            return "Menunggu Penilaian";
        case "Rejected":
            return "Ditolak";
        case "Revisi":
            return "Perlu Revisi";
        default:
            return "Belum Mengumpulkan";
    }
}
