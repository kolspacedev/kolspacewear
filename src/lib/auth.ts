import { cookies } from "next/headers";
import { SignJWT, jwtVerify, JWTPayload } from "jose";

const COOKIE_NAME = "session";
const secretKey = new TextEncoder().encode(process.env.SESSION_SECRET || "dev-secret");

export interface SessionPayload {
  username: string;
  role: string;
}

export async function createSession(payload: SessionPayload) {
  const token = await new SignJWT(payload as unknown as JWTPayload)
    .setProtectedHeader({ alg: "HS256" })
    .setExpirationTime("7d")
    .sign(secretKey);

  // ✅ make sure cookies() is awaited
  const cookieStore = await cookies();
  cookieStore.set(COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 7, // 7 days
  });
}

export async function getSession(): Promise<SessionPayload | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(COOKIE_NAME)?.value;

  if (!token) return null;

  try {
    const { payload } = await jwtVerify(token, secretKey);

    // Type guard: make sure payload has the required fields
    if (
      typeof payload.username === "string" &&
      typeof payload.role === "string"
    ) {
      return payload as unknown as SessionPayload;
    }

    return null; // invalid payload
  } catch {
    return null;
  }
}

export async function deleteSession() {
  const cookieStore = await cookies();
  cookieStore.delete(COOKIE_NAME);
}
