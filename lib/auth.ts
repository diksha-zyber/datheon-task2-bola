
import {
  SignJWT,
  jwtVerify,
  type JWTPayload,
} from "jose";
import {
  randomBytes,
  scrypt as scryptCallback,
  timingSafeEqual,
} from "node:crypto";
import { promisify } from "node:util";

const scrypt = promisify(scryptCallback);

const SESSION_DURATION_SECONDS = 60 * 15;

const DEMO_EMAIL = "student@example.test";
const DEMO_PASSWORD = "SecurePass123!";

// Generate a password hash once for this synthetic lab account.
const demoSalt = randomBytes(16);

let demoPasswordHash: Buffer | undefined;

async function getDemoPasswordHash(): Promise<Buffer> {
  if (!demoPasswordHash) {
    demoPasswordHash = (await scrypt(
      DEMO_PASSWORD,
      demoSalt,
      64
    )) as Buffer;
  }

  return demoPasswordHash;
}

export async function verifyCredentials(
  email: string,
  password: string
): Promise<{ id: string; email: string } | null> {
  const expectedHash = await getDemoPasswordHash();

  const suppliedHash = (await scrypt(
    password,
    demoSalt,
    64
  )) as Buffer;

  const passwordMatches = timingSafeEqual(
    expectedHash,
    suppliedHash
  );

  const emailMatches =
    email.trim().toLowerCase() === DEMO_EMAIL;

  if (!emailMatches || !passwordMatches) {
    return null;
  }

  return {
    id: "demo-user-1",
    email: DEMO_EMAIL,
  };
}

function getSessionSecret(): Uint8Array {
  const secret = process.env.SESSION_JWT_SECRET;

  if (!secret || secret.length < 32) {
    throw new Error(
      "SESSION_JWT_SECRET must contain at least 32 characters"
    );
  }

  return new TextEncoder().encode(secret);
}

export async function createSessionToken(
  user: { id: string; email: string }
): Promise<string> {
  return new SignJWT({ email: user.email })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(user.id)
    .setIssuedAt()
    .setExpirationTime(`${SESSION_DURATION_SECONDS}s`)
    .sign(getSessionSecret());
}

export async function verifySessionToken(
  token: string
): Promise<JWTPayload | null> {
  try {
    const { payload } = await jwtVerify(
      token,
      getSessionSecret(),
      { algorithms: ["HS256"] }
    );

    if (
      typeof payload.sub !== "string" ||
      typeof payload.email !== "string"
    ) {
      return null;
    }

    return payload;
  } catch {
    return null;
  }
}

export const SESSION_COOKIE_NAME = "datheon_session";

export const SESSION_MAX_AGE = SESSION_DURATION_SECONDS;
