import { loginUser, registerUser } from "./auth.service.js";

export async function register(req, res, next) {
  try {
    const user = await registerUser(req.body);
    res.status(201).json({ success: true, message: "User registered successfully", user });
  } catch (error) {
    next(error);
  }
}

export async function login(req, res, next) {
  try {
    const result = await loginUser(req.body);
    res.json({ success: true, message: "Login successful", ...result });
  } catch (error) {
    next(error);
  }
}

