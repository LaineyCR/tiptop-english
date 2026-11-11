// Shared rules for the student's secret code (browser + server safe).
export const PIN_RE = /^\d{4}$/;
export const MAX_ATTEMPTS = 5;
export const LOCK_MINUTES = 5;
export const nameKey = (name: string) => name.normalize("NFC").trim().replace(/\s+/g, " ").toLocaleLowerCase("fr-FR").slice(0, 40);
