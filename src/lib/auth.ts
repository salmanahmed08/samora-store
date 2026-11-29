import crypto from "crypto";
import { cookies } from "next/headers";

const COOKIE_NAME = "samora_admin_session";

function getSessionSecret(): string {
  const secret = process.env.SESSION_SECRET;
  if (!secret || secret.length < 32) {
    throw new Error("SESSION_SECRET must be configured with at least 32 characters.");
  }
  return secret;
}

export interface SessionData {
  adminId: string;
  email: string;
  exp: number;
}

export function createSessionToken(adminId: string, email: string): string {
  const exp = Date.now() + 1000 * 60 * 60 * 24 * 7;
  const payload = JSON.stringify({ adminId, email, exp });
  const hmac = crypto.createHmac("sha256", getSessionSecret()).update(payload).digest("hex");
  return Buffer.from(payload).toString("base64url") + "." + hmac;
}

export function verifySessionToken(token: string): SessionData | null {
  try {
    const secret = getSessionSecret();
    const [payloadB64, signature] = token.split(".");
    if (!payloadB64 || !signature) return null;

    const payload = Buffer.from(payloadB64, "base64url").toString("utf-8");
    const expectedSig = crypto.createHmac("sha256", secret).update(payload).digest("hex");
    const actual = Buffer.from(signature, "utf8");
    const expected = Buffer.from(expectedSig, "utf8");

    if (actual.length !== expected.length || !crypto.timingSafeEqual(actual, expected)) return null;

    const data: SessionData = JSON.parse(payload);
    return data.exp > Date.now() && data.adminId && data.email ? data : null;
  } catch {
    return null;
  }
}

export function getAdminSession(): SessionData | null {
  const token = cookies().get(COOKIE_NAME)?.value;
  return token ? verifySessionToken(token) : null;
}

export function setAdminCookie(token: string) {
  const isHttps = process.env.NEXT_PUBLIC_APP_URL?.startsWith("https://") || process.env.VERCEL === "1";
  cookies().set(COOKIE_NAME, token, {
    httpOnly: true,
    secure: isHttps,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  });
}

export function clearAdminCookie() {
  cookies().delete(COOKIE_NAME);
}
