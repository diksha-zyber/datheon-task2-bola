
import { describe, it, expect, beforeEach } from "vitest";
import { NextRequest } from "next/server";
import { POST as login } from "../app/api/auth/login/route";
import { GET as getSession } from "../app/api/auth/me/route";
import { POST as logout } from "../app/api/auth/logout/route";
import { resetRateLimit } from "../lib/rate-limit";
import { SESSION_COOKIE_NAME } from "../lib/auth";

const demoEmail = "student@example.test";
const demoPassword = "SecurePass123!";

function makeRequest(
  url: string,
  options: {
    method?: string;
    body?: unknown;
    cookie?: string;
    ip?: string;
  } = {}
) {
  const headers = new Headers();

  if (options.body !== undefined) {
    headers.set("content-type", "application/json");
  }

  if (options.cookie) {
    headers.set("cookie", options.cookie);
  }

  if (options.ip) {
    headers.set("x-forwarded-for", options.ip);
  }

  return new NextRequest(url, {
    method: options.method ?? "GET",
    headers,
    body:
      options.body !== undefined
        ? JSON.stringify(options.body)
        : undefined,
  });
}

describe("Task 3 - Secure Session Authentication", () => {
  beforeEach(() => {
    resetRateLimit();
  });

  it("successfully logs in and sets a secure session cookie", async () => {
    const request = makeRequest(
      "http://localhost:3000/api/auth/login",
      {
        method: "POST",
        body: {
          email: demoEmail,
          password: demoPassword,
        },
        ip: "192.0.2.1",
      }
    );

    const response = await login(request);
    const setCookie = response.headers.get("set-cookie") ?? "";

    expect(response.status).toBe(200);
    expect(setCookie).toContain(SESSION_COOKIE_NAME);
    expect(setCookie.toLowerCase()).toContain("httponly");
    expect(setCookie.toLowerCase()).toContain("samesite=lax");
  });

  it("rejects incorrect credentials", async () => {
    const request = makeRequest(
      "http://localhost:3000/api/auth/login",
      {
        method: "POST",
        body: {
          email: demoEmail,
          password: "WrongPassword",
        },
        ip: "192.0.2.2",
      }
    );

    const response = await login(request);

    expect(response.status).toBe(401);
  });

  it("rejects a request with missing credentials", async () => {
    const request = makeRequest(
      "http://localhost:3000/api/auth/login",
      {
        method: "POST",
        body: { email: demoEmail },
        ip: "192.0.2.3",
      }
    );

    const response = await login(request);

    expect(response.status).toBe(400);
  });

  it("blocks login after five attempts in the same window", async () => {
    for (let i = 0; i < 5; i++) {
      await login(
        makeRequest("http://localhost:3000/api/auth/login", {
          method: "POST",
          body: {
            email: demoEmail,
            password: "WrongPassword",
          },
          ip: "192.0.2.4",
        })
      );
    }

    const response = await login(
      makeRequest("http://localhost:3000/api/auth/login", {
        method: "POST",
        body: {
          email: demoEmail,
          password: demoPassword,
        },
        ip: "192.0.2.4",
      })
    );

    expect(response.status).toBe(429);
    expect(response.headers.get("Retry-After")).toBeTruthy();
  });

  it("rejects access when no session cookie exists", async () => {
    const request = makeRequest(
      "http://localhost:3000/api/auth/me"
    );

    const response = await getSession(request);

    expect(response.status).toBe(401);
  });

  it("accepts a valid session cookie", async () => {
    const loginResponse = await login(
      makeRequest("http://localhost:3000/api/auth/login", {
        method: "POST",
        body: {
          email: demoEmail,
          password: demoPassword,
        },
        ip: "192.0.2.5",
      })
    );

    const setCookie = loginResponse.headers.get("set-cookie") ?? "";
    const token = setCookie
      .split(";")[0]
      .split("=")
      .slice(1)
      .join("=");

    const request = makeRequest(
      "http://localhost:3000/api/auth/me",
      {
        cookie: `${SESSION_COOKIE_NAME}=${token}`,
      }
    );

    const response = await getSession(request);
    const data = await response.json();

    expect(response.status).toBe(200);
    expect(data.authenticated).toBe(true);
    expect(data.user.email).toBe(demoEmail);
  });

  it("rejects an invalid session token", async () => {
    const request = makeRequest(
      "http://localhost:3000/api/auth/me",
      {
        cookie: `${SESSION_COOKIE_NAME}=invalid-token`,
      }
    );

    const response = await getSession(request);

    expect(response.status).toBe(401);
  });

  it("clears the session cookie during logout", async () => {
    const response = await logout();
    const setCookie = response.headers.get("set-cookie") ?? "";

    expect(response.status).toBe(200);
    expect(setCookie).toContain(SESSION_COOKIE_NAME);
    expect(setCookie.toLowerCase()).toContain("max-age=0");
  });
});
