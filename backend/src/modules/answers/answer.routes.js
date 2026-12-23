import { Router } from "express";
import { body } from "express-validator";
import { authenticate } from "../../middleware/authenticate.js";
import { handleValidation } from "../auth/auth.validation.js";
import { create } from "./answer.controller.js";

export const answerRouter = Router();

answerRouter.post(
  "/",
  authenticate,
  body("questionId").isInt({ min: 1 }).withMessage("A valid question is required"),
  body("content").trim().isLength({ min: 10 }).withMessage("Answer must be at least 10 characters"),
  handleValidation,
  create,
);

