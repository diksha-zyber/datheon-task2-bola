
import { NextRequest, NextResponse } from "next/server";
import { jwtVerify } from "jose";

// Synthetic student records for the educational lab
const students = {
  "101": {
    id: 101,
    name: "Student A",
    email: "studenta@example.test",
    ownerId: "user-a",
  },
  "104": {
    id: 104,
    name: "Student B",
    email: "studentb@example.test",
    ownerId: "user-b",
  },
};

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  // 1. Require an authentication token
  const authHeader = request.headers.get("authorization");

  if (!authHeader?.startsWith("Bearer ")) {
    return NextResponse.json(
      { error: "Authentication required" },
      { status: 401 }
    );
  }

  // 2. Verify the JWT signature
  const token = authHeader.substring(7);
  const secret = process.env.JWT_SECRET;

  if (!secret) {
    return NextResponse.json(
      { error: "Server authentication configuration error" },
      { status: 500 }
    );
  }

  let currentUser: string;

  try {
    const secretKey = new TextEncoder().encode(secret);

    const { payload } = await jwtVerify(token, secretKey, {
      algorithms: ["HS256"],
    });

    if (typeof payload.sub !== "string" || !payload.sub) {
      throw new Error("Invalid token subject");
    }

    currentUser = payload.sub;
  } catch {
    return NextResponse.json(
      { error: "Invalid or expired authentication token" },
      { status: 401 }
    );
  }

  // 3. Read the requested student ID
  const { id } = await context.params;
  const student = students[id as keyof typeof students];

  if (!student) {
    return NextResponse.json(
      { error: "Student not found" },
      { status: 404 }
    );
  }

  // 4. Verify resource ownership
  if (student.ownerId !== currentUser) {
    return NextResponse.json(
      { error: "Access denied: You do not own this student record" },
      { status: 403 }
    );
  }

  // 5. Return only authorized student information
  return NextResponse.json({
    message: "Access granted",
    student: {
      id: student.id,
      name: student.name,
      email: student.email,
    },
  });
}
