/**
 * Sessions: an HMAC-signed cookie holding a user id. Every visitor gets an anonymous user on first
 * API call, so pantry, routines and orders work before login; OTP login attaches a phone number to
 * that same user (and merges into an existing account for that phone).
 *
 * Only route handlers import this file.
 */

import { createHmac, randomBytes, timingSafeEqual } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { cookies } from "next/headers";
import { eq } from "drizzle-orm";
import { db, ready, schema } from "./db/client";

const COOKIE = "sb_sid";
const ADMIN_COOKIE = "sb_admin";
const YEAR = 60 * 60 * 24 * 365;

function secret(): string {
  if (process.env.SESSION_SECRET) return process.env.SESSION_SECRET;
  if (process.env.VERCEL || process.env.NODE_ENV === "production") {
    // The serverless filesystem is read-only, and a key that changes per instance would log everyone out.
    throw new Error("SESSION_SECRET is not set. Add a long random value to the environment variables.");
  }
  // Local development: one random key, kept beside the database so sessions survive restarts.
  const file = path.join(process.cwd(), ".data", "session.key");
  if (!existsSync(file)) {
    mkdirSync(path.dirname(file), { recursive: true });
    writeFileSync(file, randomBytes(32).toString("hex"));
  }
  return readFileSync(file, "utf8").trim();
}

function sign(value: string) {
  return `${value}.${createHmac("sha256", secret()).update(value).digest("base64url")}`;
}

function unsign(signed: string | undefined): string | null {
  if (!signed) return null;
  const i = signed.lastIndexOf(".");
  if (i < 1) return null;
  const value = signed.slice(0, i);
  const expected = Buffer.from(sign(value));
  const given = Buffer.from(signed);
  return expected.length === given.length && timingSafeEqual(expected, given) ? value : null;
}

export const newId = (prefix: string) => `${prefix}_${randomBytes(6).toString("base64url")}`;
export const nowIso = () => new Date().toISOString();

const cookieOpts = { httpOnly: true, sameSite: "lax" as const, path: "/", secure: process.env.NODE_ENV === "production" };

/** The current user id, or null when the visitor has no session yet. */
export async function currentUserId(): Promise<string | null> {
  return unsign((await cookies()).get(COOKIE)?.value);
}

/** The current user, creating an anonymous one (and its cookie) when needed. */
export async function ensureUser(): Promise<typeof schema.users.$inferSelect> {
  // Read the cookie first: it marks the route as dynamic, so `next build` never reaches the database.
  const id = await currentUserId();
  await ready();
  if (id) {
    const row = await db.query.users.findFirst({ where: eq(schema.users.id, id) });
    if (row) return row;
  }
  const user = { id: newId("u"), anonymous: true, referralCode: `SB${randomBytes(3).toString("hex").toUpperCase()}`, createdAt: nowIso() };
  await db.insert(schema.users).values(user);
  (await cookies()).set(COOKIE, sign(user.id), { ...cookieOpts, maxAge: YEAR });
  return (await db.query.users.findFirst({ where: eq(schema.users.id, user.id) }))!;
}

export async function setUserCookie(userId: string) {
  (await cookies()).set(COOKIE, sign(userId), { ...cookieOpts, maxAge: YEAR });
}

export async function clearUserCookie() {
  (await cookies()).delete(COOKIE);
}

/* ───────── Admin ───────── */

// Production without ADMIN_PASSWORD gets a random per-process value, so nobody can log in with the dev default.
export const ADMIN_PASSWORD =
  process.env.ADMIN_PASSWORD ?? (process.env.VERCEL || process.env.NODE_ENV === "production" ? randomBytes(24).toString("hex") : "superbeing-admin");

export async function isAdmin(): Promise<boolean> {
  return unsign((await cookies()).get(ADMIN_COOKIE)?.value) === "admin";
}

export async function setAdminCookie() {
  (await cookies()).set(ADMIN_COOKIE, sign("admin"), { ...cookieOpts, maxAge: 60 * 60 * 12 });
}

/* ───────── Small helpers for route handlers ───────── */

export function bad(message: string, status = 400) {
  return Response.json({ error: message }, { status });
}

export async function readJson<T = Record<string, unknown>>(req: Request, maxBytes = 64_000): Promise<T | null> {
  const text = await req.text();
  if (text.length > maxBytes) return null;
  try {
    const v = JSON.parse(text);
    return v && typeof v === "object" ? (v as T) : null;
  } catch {
    return null;
  }
}
