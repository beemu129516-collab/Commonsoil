import { createHmac, pbkdf2Sync, randomBytes, timingSafeEqual } from "node:crypto";

export type AuthUser = {
  id: string;
  name: string;
  email: string;
};

export type DemoUser = AuthUser & { passwordHash: string };

const globalForAuth = globalThis as typeof globalThis & {
  commonSoilUsers?: Map<string, DemoUser>;
};

export const demoUsers = (globalForAuth.commonSoilUsers ??= new Map<string, DemoUser>());

export function hashPassword(password: string) {
  const salt = randomBytes(16).toString("hex");
  const hash = pbkdf2Sync(password, salt, 120_000, 32, "sha256").toString("hex");
  return `pbkdf2$120000$${salt}$${hash}`;
}

export function verifyPassword(password: string, stored: string) {
  const [scheme, roundsText, salt, expected] = stored.split("$");
  if (scheme !== "pbkdf2" || !salt || !expected) return false;
  const rounds = Number.parseInt(roundsText, 10);
  if (!Number.isInteger(rounds) || rounds < 1) return false;
  const actual = pbkdf2Sync(password, salt, rounds, 32, "sha256");
  const expectedBuffer = Buffer.from(expected, "hex");
  return expectedBuffer.length === actual.length && timingSafeEqual(actual, expectedBuffer);
}

function sessionSecret() {
  return process.env.AUTH_SECRET || (process.env.NODE_ENV === "production" ? "" : "common-soil-local-development-secret");
}

export function createSessionToken(user: AuthUser) {
  const secret = sessionSecret();
  if (!secret) throw new Error("AUTH_SECRET must be configured in production.");
  const payload = Buffer.from(JSON.stringify({ ...user, exp: Date.now() + 7 * 24 * 60 * 60 * 1000 })).toString("base64url");
  const signature = createHmac("sha256", secret).update(payload).digest("base64url");
  return `${payload}.${signature}`;
}

export function readSessionToken(token: string | undefined): AuthUser | null {
  if (!token) return null;
  const secret = sessionSecret();
  if (!secret) return null;
  const [payload, signature, extra] = token.split(".");
  if (!payload || !signature || extra) return null;
  const expected = createHmac("sha256", secret).update(payload).digest("base64url");
  const actualBuffer = Buffer.from(signature);
  const expectedBuffer = Buffer.from(expected);
  if (actualBuffer.length !== expectedBuffer.length || !timingSafeEqual(actualBuffer, expectedBuffer)) return null;
  try {
    const value = JSON.parse(Buffer.from(payload, "base64url").toString("utf8")) as AuthUser & { exp: number };
    if (!value.id || !value.name || !value.email || !value.exp || value.exp < Date.now()) return null;
    return { id: value.id, name: value.name, email: value.email };
  } catch {
    return null;
  }
}

export function cleanEmail(value: unknown) {
  return typeof value === "string" ? value.trim().toLowerCase().slice(0, 254) : "";
}

export function cleanName(value: unknown) {
  return typeof value === "string" ? value.trim().slice(0, 80) : "";
}
