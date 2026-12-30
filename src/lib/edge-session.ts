import type { UserRole } from "./types";

export const SESSION_COOKIE_NAME = "gm_session";

export interface SessionPayload {
  userId: string;
  email: string;
  fullName: string;
  phone: string;
  role: UserRole;
  verified: boolean;
  exp: number; // unix epoch ms
}

function getSecret(): string {
  return (
    process.env.AUTH_SESSION_SECRET ||
    "grand-moments-dev-session-secret-change-in-production-2026"
  );
}

function base64UrlEncode(bytes: Uint8Array): string {
  let binary = "";
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function base64UrlDecode(str: string): Uint8Array {
  const padded = str.replace(/-/g, "+").replace(/_/g, "/");
  const binary = atob(padded + "=".repeat((4 - (padded.length % 4)) % 4));
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

async function importHmacKey() {
  const enc = new TextEncoder();
  return crypto.subtle.importKey(
    "raw",
    enc.encode(getSecret()),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign", "verify"]
  );
}

export async function signSessionToken(payload: SessionPayload): Promise<string> {
  const enc = new TextEncoder();
  const data = base64UrlEncode(enc.encode(JSON.stringify(payload)));
  const key = await importHmacKey();
  const sig = new Uint8Array(
    await crypto.subtle.sign("HMAC", key, enc.encode(data))
  );
  return `${data}.${base64UrlEncode(sig)}`;
}

export async function verifySessionToken(
  token: string | undefined | null
): Promise<SessionPayload | null> {
  if (!token) return null;
  const parts = token.split(".");
  if (parts.length !== 2) return null;
  const [data, sig] = parts;
  if (!data || !sig) return null;

  try {
    const enc = new TextEncoder();
    const key = await importHmacKey();
    const sigBytes = base64UrlDecode(sig);
    const valid = await crypto.subtle.verify(
      "HMAC",
      key,
      sigBytes as unknown as BufferSource,
      enc.encode(data)
    );
    if (!valid) return null;

    const decoded = JSON.parse(
      new TextDecoder().decode(base64UrlDecode(data))
    ) as SessionPayload;

    if (!decoded.userId || !decoded.role || !decoded.exp) return null;
    if (decoded.exp <= Date.now()) return null;
    return decoded;
  } catch {
    return null;
  }
}
