import dotenv from "dotenv";
import path from "node:path";

dotenv.config({
  path: path.resolve(process.cwd(), ".env.local"),
});

if (!process.env.JWT_SECRET) {
  throw new Error("JWT_SECRET was not loaded from .env.local");
}

console.log("Test environment loaded successfully.");