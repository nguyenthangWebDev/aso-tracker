// Pure helpers for password forms (tested in test/password.test.ts).
export const PASSWORD_MIN = 8;
export const PASSWORD_MAX = 72; // bcrypt limit used by Supabase Auth

export type PasswordProblem = 'tooShort' | 'tooLong' | 'mismatch' | null;

export function checkNewPassword(password: string, confirm: string): PasswordProblem {
  if (password.length < PASSWORD_MIN) return 'tooShort';
  if (password.length > PASSWORD_MAX) return 'tooLong';
  if (password !== confirm) return 'mismatch';
  return null;
}

export const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function normalizeEmail(raw: unknown): string | null {
  const email = String(raw ?? '').trim().toLowerCase();
  return EMAIL_RE.test(email) && email.length <= 254 ? email : null;
}
