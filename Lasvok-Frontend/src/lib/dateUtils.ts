/**
 * Utility helper untuk menguraikan dan memformat string tanggal
 * agar aman dan kompatibel dengan iOS Safari (WebKit engine).
 */
export function formatSafeDate(
  dateString: string | null | undefined,
  options?: Intl.DateTimeFormatOptions
): string {
  if (!dateString) return "-";

  try {
    // 1. Ubah format spasi "2026-08-10 23:59:59" menjadi "2026-08-10T23:59:59"
    let sanitized = String(dateString).trim();
    if (sanitized.includes(" ") && !sanitized.includes("T")) {
      sanitized = sanitized.replace(" ", "T");
    }

    // 2. Buat objek Date
    let dateObj = new Date(sanitized);

    // 3. Fallback jika masih Invalid Date di browser tua
    if (isNaN(dateObj.getTime())) {
      const parts = sanitized.split(/[T ]/);
      if (parts.length >= 1) {
        const dateParts = parts[0].split("-");
        if (dateParts.length === 3) {
          const year = parseInt(dateParts[0], 10);
          const month = parseInt(dateParts[1], 10) - 1;
          const day = parseInt(dateParts[2], 10);
          dateObj = new Date(year, month, day);
        }
      }
    }

    if (isNaN(dateObj.getTime())) {
      return String(dateString);
    }

    const defaultOptions: Intl.DateTimeFormatOptions = {
      dateStyle: "medium",
      timeStyle: "short",
    };

    return dateObj.toLocaleString("id-ID", options || defaultOptions);
  } catch {
    return String(dateString);
  }
}
