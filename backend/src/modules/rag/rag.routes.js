import fs from "node:fs";
import path from "node:path";
import { randomUUID } from "node:crypto";
import { Router } from "express";
import { body, query } from "express-validator";
import multer from "multer";
import { authenticate } from "../../middleware/authenticate.js";
import { handleValidation } from "../auth/auth.validation.js";
import { ask, detail, file, list, remove, search, upload } from "./rag.controller.js";

const uploadRoot = path.resolve(process.cwd(), process.env.UPLOAD_DIR || "uploads");
fs.mkdirSync(uploadRoot, { recursive: true });
const storage = multer.diskStorage({ destination: uploadRoot, filename: (req, file, callback) => callback(null, `${randomUUID()}.pdf`) });
const uploader = multer({ storage, limits: { fileSize: (Number(process.env.MAX_PDF_SIZE_MB) || 10) * 1024 * 1024 }, fileFilter: (req, file, callback) => file.mimetype === "application/pdf" ? callback(null, true) : callback(new Error("Only PDF files are allowed")) });

export const ragRouter = Router();
ragRouter.use(authenticate);
ragRouter.post("/documents", uploader.single("file"), upload);
ragRouter.get("/documents", list);
ragRouter.get("/documents/:documentId/search", query("q").trim().isLength({ min: 2 }), handleValidation, search);
ragRouter.post("/documents/:documentId/query", body("question").trim().isLength({ min: 3 }), handleValidation, ask);
ragRouter.get("/documents/:documentId/file", file);
ragRouter.get("/documents/:documentId", detail);
ragRouter.delete("/documents/:documentId", remove);
