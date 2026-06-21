export function normalizePhone(value: string): string {
  return value.replace(/[^\d+]/g, "");
}

export function getPhoneDigits(value: string): string {
  return value.replace(/\D/g, "");
}

export function getLastFourDigits(value: string): string {
  return getPhoneDigits(value).slice(-4);
}
