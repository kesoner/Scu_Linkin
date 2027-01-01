import "server-only";

import { createHmac, randomBytes, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";

const cookieName = "linkin_admin";
const sessionSeconds = 60 * 60 * 8;

function configuration() {
  const password = process.env.LINKIN_ADMIN_PASSWORD;
  const secret = process.env.LINKIN_AUTH_SECRET;
  return password && secret ? { password, secret } : null;
}

function sign(secret: string, payload: string) {
  return createHmac("sha256", secret).update(`linkin-admin-v2.${payload}`).digest("base64url");
}

function safeEqual(a: string, b: string) {
  const left = Buffer.from(a);
  const right = Buffer.from(b);
  return left.length === right.length && timingSafeEqual(left, right);
}

// Token format: <expiresAt>.<nonce>.<signature>. Each login gets a new token
// that stops working after eight hours, instead of one fixed value forever.
function createToken(secret: string) {
  const expiresAt = Math.floor(Date.now() / 1000) + sessionSeconds;
  const payload = `${expiresAt}.${randomBytes(16).toString("base64url")}`;
  return `${payload}.${sign(secret, payload)}`;
}

function tokenIsValid(secret: string, token: string) {
  const parts = token.split(".");
  if (parts.length !== 3) return false;
  const [expiresAt, nonce, signature] = parts;
  if (!/^\d+$/.test(expiresAt) || Number(expiresAt) < Math.floor(Date.now() / 1000)) return false;
  return safeEqual(signature, sign(secret, `${expiresAt}.${nonce}`));
}

export function isAuthConfigured() {
  return Boolean(configuration());
}

export async function isAdmin() {
  const config = configuration();
  if (!config) return false;
  const token = (await cookies()).get(cookieName)?.value;
  return Boolean(token && tokenIsValid(config.secret, token));
}

export async function createAdminSession() {
  const config = configuration();
  if (!config) return false;
  (await cookies()).set(cookieName, createToken(config.secret), { httpOnly: true, sameSite: "lax", path: "/", secure: process.env.NODE_ENV === "production", maxAge: sessionSeconds });
  return true;
}

export async function clearAdminSession() {
  (await cookies()).delete(cookieName);
}

export function passwordMatches(input: string) {
  const config = configuration();
  if (!config) return false;
  return safeEqual(config.password, input);
}
