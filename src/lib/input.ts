const EMAIL = /^[^\s@<>"',;:]+@[^\s@<>"',;:]+\.[^\s@<>"',;:]+$/;

/** The trimmed address, or null if it is not a single plain email address. */
export function parseEmail(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const email = value.trim();
  return email.length <= 254 && EMAIL.test(email) ? email : null;
}

/** One line of text with no control characters, or null if it is empty or too long. */
export function parseLine(value: unknown, maxLength: number): string | null {
  if (typeof value !== "string") return null;
  const line = value.replace(/[\u0000-\u001f\u007f]+/g, " ").trim();
  return line && line.length <= maxLength ? line : null;
}
