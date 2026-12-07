export function formatKenyanWhatsApp(phone: string): string {
  const digits = String(phone || "").replace(/\D/g, "");
  if (digits.startsWith("254")) return digits;
  if (digits.startsWith("0")) return "254" + digits.slice(1);
  if (digits.startsWith("1")) return "254" + digits;
  return digits;
}

export function buildWhatsAppUrl(phone: string, message?: string): string {
  const url = `https://wa.me/${formatKenyanWhatsApp(phone)}`;
  return message ? `${url}?text=${encodeURIComponent(message)}` : url;
}