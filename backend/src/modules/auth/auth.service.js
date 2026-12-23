import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { query } from "../../config/database.js";
import { env } from "../../config/env.js";
import { AppError } from "../../middleware/error-handler.js";

function publicUser(user) {
  return {
    id: user.user_id,
    firstName: user.first_name,
    lastName: user.last_name,
    email: user.email,
  };
}

export async function registerUser({ firstName, lastName, email, password }) {
  const normalizedEmail = email.trim().toLowerCase();
  const existing = await query("SELECT user_id FROM users WHERE email = ? LIMIT 1", [normalizedEmail]);

  if (existing.length > 0) {
    throw new AppError(409, "An account with this email already exists");
  }

  const passwordHash = await bcrypt.hash(password, 12);
  const result = await query(
    "INSERT INTO users (first_name, last_name, email, password_hash) VALUES (?, ?, ?, ?)",
    [firstName.trim(), lastName.trim(), normalizedEmail, passwordHash],
  );

  return {
    id: result.insertId,
    firstName: firstName.trim(),
    lastName: lastName.trim(),
    email: normalizedEmail,
  };
}

export async function loginUser({ email, password }) {
  const users = await query(
    "SELECT user_id, first_name, last_name, email, password_hash FROM users WHERE email = ? LIMIT 1",
    [email.trim().toLowerCase()],
  );
  const user = users[0];

  if (!user || !(await bcrypt.compare(password, user.password_hash))) {
    throw new AppError(401, "Invalid email or password");
  }

  const profile = publicUser(user);
  const token = jwt.sign(profile, env.jwtSecret, { expiresIn: env.jwtExpiresIn });

  return { user: profile, token };
}

