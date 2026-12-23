import { Router } from "express";
import { login, register } from "./auth.controller.js";
import { handleValidation, loginValidation, registerValidation } from "./auth.validation.js";

export const authRouter = Router();

authRouter.post("/register", registerValidation, handleValidation, register);
authRouter.post("/login", loginValidation, handleValidation, login);

