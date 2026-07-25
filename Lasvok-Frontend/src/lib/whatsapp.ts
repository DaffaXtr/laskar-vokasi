/**
 * Format a phone number into a valid WhatsApp wa.me URL.
 * Automatically cleans non-digits and converts local Indonesian numbers (08...) to international format (628...).
 */
export const formatWhatsAppUrl = (phone?: string, text?: string): string => {
  if (!phone) return "#";

  // Strip all non-numeric characters
  let cleaned = phone.replace(/\D/g, "");
  if (!cleaned) return "#";

  // Handle Indonesian local prefixes
  if (cleaned.startsWith("0")) {
    cleaned = "62" + cleaned.slice(1);
  } else if (cleaned.startsWith("8")) {
    cleaned = "62" + cleaned;
  }

  let url = `https://wa.me/${cleaned}`;
  if (text) {
    url += `?text=${encodeURIComponent(text)}`;
  }
  return url;
};
