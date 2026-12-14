
import { loadEnvConfig } from "@next/env";

loadEnvConfig(process.cwd(), true);
import { describe, it, expect } from "vitest";
import { GET } from "../app/api/students/[id]/route";
import { NextRequest } from "next/server";
import { SignJWT } from "jose";

const secret = process.env.JWT_SECRET;

if (!secret) {
  throw new Error("JWT_SECRET is missing. Check your .env.local file.");
}

const secretKey = new TextEncoder().encode(secret);

async function createToken(userId: string) {
  return new SignJWT({})
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(userId)
    .setIssuedAt()
    .setExpirationTime("5m")
    .sign(secretKey);
}

describe("JWT BOLA Protection API Tests", () => {
  async function makeRequest(studentId: string, token?: string) {
    const headers = new Headers();

    if (token) {
      headers.set("Authorization", `Bearer ${token}`);
    }

    const request = new NextRequest(
      `http://localhost:3000/api/students/${studentId}`,
      { headers }
    );

    return GET(request, {
      params: Promise.resolve({ id: studentId }),
    });
  }

  it("should reject requests without authentication", async () => {
    const response = await makeRequest("101");
    expect(response.status).toBe(401);
  });

  it("should reject invalid JWT tokens", async () => {
    const response = await makeRequest("101", "fake-token-123");
    expect(response.status).toBe(401);
  });

  it("should reject expired JWT tokens", async () => {
  const token = await new SignJWT({})
    .setProtectedHeader({ alg: "HS256" })
    .setSubject("user-a")
    .setIssuedAt()
    .setExpirationTime("0s")
    .sign(secretKey);

  const response = await makeRequest("101", token);
  expect(response.status).toBe(401);
});

it("should reject JWT tokens without a user identity", async () => {
  const token = await new SignJWT({})
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("5m")
    .sign(secretKey);

  const response = await makeRequest("101", token);
  expect(response.status).toBe(401);
});

  it("should allow User A to access their own record", async () => {
    const token = await createToken("user-a");
    const response = await makeRequest("101", token);
    expect(response.status).toBe(200);
  });

  it("should block User A from accessing User B's record", async () => {
    const token = await createToken("user-a");
    const response = await makeRequest("104", token);
    expect(response.status).toBe(404);
  });

  it("should allow User B to access their own record", async () => {
    const token = await createToken("user-b");
    const response = await makeRequest("104", token);
    expect(response.status).toBe(200);
  });

  it("should return 404 for nonexistent student records", async () => {
    const token = await createToken("user-a");
    const response = await makeRequest("999", token);
    expect(response.status).toBe(404);
  });
});
