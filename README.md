# Datheon Application Security & API Pentesting Internship

## Project Overview

This repository documents practical application security and API penetration testing exercises completed as part of the Datheon Application Security & API Pentesting Internship.

The projects demonstrate vulnerability discovery, security testing, and remediation using Python, FastAPI, Next.js, TypeScript, Node.js, JWT, and automated testing.

## Technologies Used

- Python
- FastAPI
- Next.js 16
- TypeScript
- Node.js
- JWT
- jose
- HTTP-only Cookies
- Node.js Crypto
- Vitest
- PowerShell
- Git and GitHub

---

# Task 1 – Black-Box Reconnaissance & URL Parameter Fuzzing (IDOR Discovery)

## Objective

To understand how insecure direct object references can expose sensitive information through API endpoints and demonstrate how URL parameter manipulation can help identify potential IDOR vulnerabilities.

## Implementation

- Created a local FastAPI application using synthetic student records.
- Examined API endpoints through black-box testing.
- Used URL parameter manipulation to identify insecure resource access.
- Developed a Python script to test URL parameters.
- Used browser developer tools and cURL for API inspection.
- Documented the vulnerability and its potential impact.

## Security Concepts

- Black-box reconnaissance
- API endpoint discovery
- URL parameter fuzzing
- IDOR vulnerability identification
- HTTP response analysis
- Vulnerability reporting

## Deliverables

- FastAPI demonstration application.
- Python URL parameter fuzzing script.
- Vulnerability report.
- Evidence screenshots and test results.

## Repository

[Task 1 – IDOR Security Lab](https://github.com/diksha-zyber/idor-bola-security-lab)

**Note:** This is a controlled educational demonstration using synthetic data, not a confirmed vulnerability in a real production application.

---

# Task 2 – BOLA / IDOR Remediation Using Next.js and JWT

## Objective

To identify and remediate Broken Object Level Authorization (BOLA), also known as Insecure Direct Object Reference (IDOR), in a Next.js API.

## Vulnerability Description

BOLA occurs when an application allows users to access resources belonging to other users without properly checking ownership.

For example, an authenticated user might attempt to access another student's information by changing a student ID in an API URL.

## Security Implementation

- JWT-based authentication.
- Token signature verification using the jose library.
- Token expiration validation.
- User identity validation.
- Resource ownership verification.
- Appropriate HTTP error responses.

## API Endpoint

`GET /api/students/{id}`

## Expected Security Responses

| Scenario | HTTP Status |
|---|---:|
| Missing authentication token | 401 |
| Invalid JWT | 401 |
| Expired JWT | 401 |
| User accessing their own record | 200 |
| User accessing another user's record | 403 |
| Nonexistent student record | 404 |

## Automated Testing

Implemented using Vitest.

**Result: 8/8 tests passed.**

## Repository

[Task 2 – BOLA Remediation](https://github.com/diksha-zyber/datheon-task2-bola)

---

# Task 3 – Cryptographic Session Security

## Objective

To implement a secure authentication module using cryptographic session management, HTTP-only cookies, JWT signing, and rate limiting.

## Security Features

### 1. Secure Login

- Validates user email and password.
- Uses Node.js scrypt for password hashing.
- Uses timing-safe password comparison.
- Rejects invalid credentials.

### 2. JWT Signing

- Uses HMAC-SHA256 (HS256).
- Signs session tokens using a secret key.
- Includes user identity and token expiration.
- Verifies token signatures and expiration.

### 3. HTTP-Only Cookie Authentication

Session tokens are stored in an HTTP-only cookie.

Cookie security settings:

- HttpOnly: Enabled.
- Secure: Enabled in production.
- SameSite: Lax.
- Path: `/`.
- Session duration: 15 minutes.

### 4. Protected Dashboard

A Next.js `proxy.ts` protects the dashboard route.

- Missing session: Redirects to login.
- Invalid or expired session: Redirects to login.
- Valid session: Allows dashboard access.

Protected route:

`/dashboard`

### 5. Login Rate Limiting

Implemented a sliding-window rate limiter to reduce repeated login attempts.

Configuration:

- Time window: 60 seconds.
- Maximum attempts: 5.
- Sixth attempt: Blocked.
- HTTP response: 429 Too Many Requests.
- Retry-After header: Included.

### 6. Logout

The logout endpoint clears the authentication cookie.

## Authentication API Endpoints

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/api/auth/login` | Authenticate user |
| GET | `/api/auth/me` | Verify current session |
| POST | `/api/auth/logout` | Clear session cookie |

## Demo Credentials

For local educational testing only:

- Email: `student@example.test`
- Password: `SecurePass123!`

## Automated Testing

Implemented using Vitest.

Test scenarios include:

- Successful login.
- Invalid credentials.
- Missing credentials.
- Login rate limiting.
- Missing session cookie.
- Valid session verification.
- Invalid session token.
- Logout cookie clearing.

**Result: 8/8 tests passed.**

## Manual Testing Results

| Test Scenario | Expected Result |
|---|---|
| Successful login | 200 OK |
| Invalid credentials | 401 Unauthorized |
| Missing session | 401 Unauthorized |
| Successful logout | 200 OK |
| Access after logout | 401 Unauthorized |
| Sixth login attempt | 429 Too Many Requests |
| Dashboard without session | 307 Redirect |
| Dashboard with valid session | 200 OK |

---

# Overall Testing Summary

| Task | Tests Passed |
|---|---:|
| Task 1 – IDOR Discovery | Manual testing and evidence documented |
| Task 2 – BOLA / IDOR Remediation | 8/8 |
| Task 3 – Cryptographic Session Security | 8/8 |
| **Automated tests total** | **16/16** |

---

# Installation and Setup

## Task 1

Refer to the Task 1 repository for its individual setup instructions:

[https://github.com/diksha-zyber/idor-bola-security-lab](https://github.com/diksha-zyber/idor-bola-security-lab)

## Tasks 2 and 3

### 1. Clone the Repository

```bash
git clone https://github.com/diksha-zyber/datheon-task2-bola.git
```

### 2. Navigate to the Project

```bash
cd datheon-task2-bola
```

### 3. Install Dependencies

```bash
npm install
```

### 4. Configure Environment Variables

Create a `.env.local` file in the project root.

Add:

```env
JWT_SECRET=your_task2_secret_at_least_32_characters
SESSION_JWT_SECRET=your_task3_secret_at_least_32_characters
```

Use separate, randomly generated secrets. Never commit `.env.local` or share your actual secrets.

### 5. Run the Development Server

```bash
npm run dev
```

Open `http://localhost:3000`.

### 6. Run Automated Tests

```bash
npm test
```

### 7. Run ESLint

```bash
npm run lint
```

### 8. Build the Project

```bash
npm run build
```

---

# Security Considerations and Limitations

These projects are educational security demonstrations using synthetic data.

- Task 1 uses a local demonstration application, not a real production target.
- Task 2 uses in-memory synthetic student records rather than a persistent production database.
- Task 3 uses a synthetic demo account rather than a persistent user database.
- Task 3's rate limiter uses an in-memory Map and is suitable for a single-process demonstration. Production deployments should use a shared store such as Redis.
- Forwarded client IP headers should only be trusted behind a properly configured reverse proxy.
- Secure cookies require HTTPS and are enabled automatically in production.
- SameSite=Lax is not a complete replacement for CSRF protections on sensitive state-changing operations.
- Production systems require persistent user management, secure secret management, monitoring, and additional security controls.

These projects demonstrate application security concepts and are not intended to be production-ready systems without further hardening.

---

# Author

**GitHub:** [diksha-zyber](https://github.com/diksha-zyber)

**Internship:** Datheon – Application Security & API Pentesting

**Project Focus:** Vulnerability Discovery, API Security, BOLA/IDOR Remediation, JWT Authentication, Session Security, and Rate Limiting.