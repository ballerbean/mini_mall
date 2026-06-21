import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";

const SESSION_COOKIE = "session";
const SESSION_MAX_AGE = 7 * 24 * 60 * 60; // 7 days in seconds

function getSecret(): string {
  const secret = process.env.AUTH_SECRET;
  if (!secret) {
    throw new Error("AUTH_SECRET is not set");
  }
  return secret;
}

// ─── Password Helpers ───────────────────────────────────────

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 10);
}

export async function verifyPassword(
  password: string,
  hash: string
): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

// ─── Session Crypto ─────────────────────────────────────────

async function sign(payload: string): Promise<string> {
  const secret = getSecret();
  const encoder = new TextEncoder();
  const key = await crypto.subtle.importKey(
    "raw",
    encoder.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"]
  );
  const signature = await crypto.subtle.sign(
    "HMAC",
    key,
    encoder.encode(payload)
  );
  return btoa(String.fromCharCode(...new Uint8Array(signature)));
}

async function verify(payload: string, signatureBase64: string): Promise<boolean> {
  try {
    const expected = await sign(payload);
    // Constant-time comparison to prevent timing attacks
    if (expected.length !== signatureBase64.length) return false;
    let diff = 0;
    for (let i = 0; i < expected.length; i++) {
      diff |= expected.charCodeAt(i) ^ signatureBase64.charCodeAt(i);
    }
    return diff === 0;
  } catch {
    return false;
  }
}

// ─── Session Helpers ────────────────────────────────────────

export interface SessionPayload {
  userId: string;
  role: string;
}

export async function setSession(userId: string, role: string): Promise<void> {
  const payload: SessionPayload = { userId, role };
  const payloadStr = JSON.stringify(payload);
  const payloadEncoded = btoa(payloadStr);
  const signatureEncoded = await sign(payloadStr);
  const token = `${payloadEncoded}.${signatureEncoded}`;

  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_MAX_AGE,
  });
}

export async function getSession(): Promise<SessionPayload | null> {
  const cookieStore = await cookies();
  const cookie = cookieStore.get(SESSION_COOKIE);
  if (!cookie?.value) return null;

  const parts = cookie.value.split(".");
  if (parts.length !== 2) return null;

  const [payloadEncoded, signatureEncoded] = parts;

  let payloadStr: string;
  try {
    payloadStr = atob(payloadEncoded);
  } catch {
    return null;
  }

  const isValid = await verify(payloadStr, signatureEncoded);
  if (!isValid) return null;

  try {
    return JSON.parse(payloadStr) as SessionPayload;
  } catch {
    return null;
  }
}

export async function getCurrentUser() {
  const session = await getSession();
  if (!session) return null;

  const user = await prisma.user.findUnique({
    where: { id: session.userId },
    select: {
      id: true,
      email: true,
      name: true,
      role: true,
      membershipLevel: true,
      totalSpent: true,
      createdAt: true,
    },
  });

  return user;
}

export async function clearSession(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE, "", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 0,
  });
}

// ─── Admin Helpers ─────────────────────────────────────────

export function requireAdmin(
  session: { userId: string; role: string } | null
): NextResponse | null {
  if (!session || session.role !== "admin") {
    return NextResponse.json({ error: "无权限" }, { status: 403 });
  }
  return null;
}
