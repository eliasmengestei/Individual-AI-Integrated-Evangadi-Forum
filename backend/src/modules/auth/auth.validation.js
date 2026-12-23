import { body, validationResult } from "express-validator";
import { AppError } from "../../middleware/error-handler.js";

export const registerValidation = [
  body("firstName").trim().isLength({ min: 3 }).withMessage("First name must be at least 3 characters"),
  body("lastName").trim().isLength({ min: 3 }).withMessage("Last name must be at least 3 characters"),
  body("email").trim().isEmail().normalizeEmail().withMessage("Enter a valid email address"),
  body("password").isLength({ min: 6 }).withMessage("Password must be at least 6 characters"),
];

export const loginValidation = [
  body("email").trim().isEmail().normalizeEmail().withMessage("Enter a valid email address"),
  body("password").notEmpty().withMessage("Password is required"),
];

export function handleValidation(req, res, next) {
  const result = validationResult(req);

  if (!result.isEmpty()) {
    return next(new AppError(400, "Validation failed", result.array()));
  }

  return next();
}

