export const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

// Zwraca oczyszczony nick albo null, jeśli jest niepoprawny (2-20 znaków po przycięciu spacji).
export function validateNick(raw: unknown): string | null {
  if (typeof raw !== "string") return null;
  const nick = raw.trim();
  return nick.length >= 2 && nick.length <= 20 ? nick : null;
}
