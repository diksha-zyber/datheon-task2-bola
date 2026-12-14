# BOLA / IDOR Protection Using Next.js and JWT

## Datheon Application Security & API Pentesting Internship – Task 2

### Project Overview

This project demonstrates how to identify and remediate Broken Object Level Authorization (BOLA), also known as Insecure Direct Object Reference (IDOR), in a Next.js API.

The application uses JWT-based authentication and resource ownership validation to prevent unauthorized users from accessing another user's student records.

This is an educational security lab using synthetic student data and an in-memory mock data store.

### Objectives

- Understand BOLA/IDOR vulnerabilities in REST APIs.
- Implement JWT-based authentication.
- Validate resource ownership before returning sensitive information.
- Prevent unauthorized cross-user access.
- Test API security using automated integration-style tests.

### Technology Stack

- Next.js 16
- TypeScript
- Node.js
- JSON Web Tokens (JWT)
- jose
- Vitest
- dotenv

### Security Implementation

The API endpoint is:

`GET /api/students/{id}`

The endpoint follows these security checks:

1. Checks whether an Authorization Bearer token is provided.
2. Verifies the JWT signature and expiration.
3. Extracts the authenticated user's identity from the JWT subject (`sub`).
4. Retrieves the requested student record.
5. Checks whether the authenticated user owns that record.
6. Returns student information only after successful authorization.

### HTTP Response Codes

| Scenario | HTTP Status |
|---|---:|
| Missing authentication token | 401 Unauthorized |
| Invalid JWT | 401 Unauthorized |
| Expired JWT | 401 Unauthorized |
| JWT without user identity | 401 Unauthorized |
| Authorized owner accessing own record | 200 OK |
| User accessing another user's record | 403 Forbidden |
| Nonexistent student record | 404 Not Found |

### Automated Security Testing

The project includes eight automated tests:

1. Reject requests without authentication.
2. Reject invalid JWT tokens.
3. Reject expired JWT tokens.
4. Reject JWT tokens without a user identity.
5. Allow User A to access their own record.
6. Block User A from accessing User B's record.
7. Allow User B to access their own record.
8. Return 404 for nonexistent student records.

Run the test suite:

```bash
npm test
```

**Latest test result: 8 tests passed.**

### Project Setup

**1. Clone the repository**

```bash
git clone https://github.com/diksha-zyber/datheon-task2-bola.git
cd datheon-task2-bola
```

**2. Install dependencies**

```bash
npm install
```

**3. Configure the JWT secret**

Create a `.env.local` file in the project root:

```env
JWT_SECRET=YOUR_RANDOM_SECRET_VALUE
```

Use your own strong random secret. Never commit `.env.local` or share your secret publicly.

**4. Start the development server**

```bash
npm run dev
```

The application will be available at:

`http://localhost:3000`

**5. Run automated tests**

```bash
npm test
```

### Project Structure

```text
datheon-task2-bola/
│
├── app/
│   └── api/
│       └── students/
│           └── [id]/
│               └── route.ts
│
├── tests/
│   ├── api.test.ts
│   └── setup.ts
│
├── .env.local
├── vitest.config.ts
├── package.json
└── README.md
```

### Security Limitations

This project is an educational proof of concept.

- Student records are synthetic and stored in memory.
- JWTs are generated locally for automated tests; a complete user login and token-issuing workflow is not implemented.
- The data store is not connected to a production database.
- A production implementation should use a persistent database and enforce ownership in the database query itself, filtering by both resource ID and authenticated owner ID.
- Production deployments also require secure secret management, appropriate token lifecycle controls, and additional security testing.

### Expected Security Outcome

An authenticated user can access only the student records they own. Requests attempting to access another user's records are rejected with HTTP 403.

The implementation demonstrates a practical authorization control against BOLA/IDOR attacks.

### Disclaimer

This project was developed for educational purposes as part of the Datheon Application Security & API Pentesting Internship. All testing uses locally controlled resources and synthetic data.