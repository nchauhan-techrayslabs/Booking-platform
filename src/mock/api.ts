export const MSG = {
  invalidEmail: 'Please enter a valid email address.',
  wrongPassword: 'Incorrect password. Try again or reset it.',
  wrongCode: "That code didn't match. Try again.",
  weakPassword: 'Password must be 8+ characters and include a letter, a number, and a symbol.',
  usernameTaken: 'This username is already taken.',
} as const;

export const DEMO = {
  existingEmail: 'aanya@example.com',
  newEmail: 'new.creator@example.com',
  phone: '+91 98765 43210',
  password: 'Aanya@1234',
  otp: '482916',
} as const;

const LATENCY = 300;
const wait = (ms = LATENCY) => (import.meta.env?.MODE === 'test' ? Promise.resolve() : new Promise((r) => setTimeout(r, ms)));

const existingAccounts = new Set<string>([DEMO.existingEmail, DEMO.phone]);
const takenUsernames = new Set<string>(['aanya']);

const norm = (s: string) => s.trim().toLowerCase();

export function validateEmail(email: string): string | null {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim()) ? null : MSG.invalidEmail;
}

export function validatePassword(pw: string): string | null {
  const ok = pw.length >= 8 && /[A-Za-z]/.test(pw) && /\d/.test(pw) && /[^A-Za-z0-9]/.test(pw);
  return ok ? null : MSG.weakPassword;
}

export async function checkAccount(identifier: string): Promise<{ exists: boolean }> {
  await wait();
  return { exists: existingAccounts.has(norm(identifier)) || existingAccounts.has(identifier.trim()) };
}

export async function login(identifier: string, password: string): Promise<void> {
  await wait();
  if (!existingAccounts.has(norm(identifier)) || password !== DEMO.password) throw new Error(MSG.wrongPassword);
}

export async function sendOtp(_phone: string): Promise<void> {
  await wait();
}

export async function verifyOtp(_phone: string, code: string): Promise<void> {
  await wait();
  if (code !== DEMO.otp) throw new Error(MSG.wrongCode);
}

export async function createAccount(email: string, password: string): Promise<void> {
  await wait();
  const bad = validatePassword(password);
  if (bad) throw new Error(bad);
  existingAccounts.add(norm(email));
}

export async function isUsernameTaken(name: string): Promise<boolean> {
  await wait();
  return takenUsernames.has(norm(name));
}

export function suggestUsernames(name: string): string[] {
  const base = norm(name);
  return [`${base}.kapoor`, `${base}_k`, `its${base}`];
}

export async function sendResetLink(_email: string): Promise<void> {
  await wait();
}
