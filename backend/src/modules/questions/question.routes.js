import { Router } from "express";
import { body, query } from "express-validator";
import { authenticate } from "../../middleware/authenticate.js";
import { handleValidation } from "../auth/auth.validation.js";
import { answerFit, create, detail, draftCoach, list, semanticSearch, similar } from "./question.controller.js";

export const questionRouter = Router();
questionRouter.use(authenticate);
questionRouter.post("/", body("title").trim().isLength({ min: 10, max: 255 }).withMessage("Title must be 10 to 255 characters"), body("content").trim().isLength({ min: 20 }).withMessage("Question details must be at least 20 characters"), handleValidation, create);
questionRouter.get("/", list);
questionRouter.get("/search", query("q").trim().isLength({ min: 2 }).withMessage("Search text must be at least 2 characters"), handleValidation, semanticSearch);
questionRouter.post("/draft-coach", body("title").trim().isLength({ min: 3 }), body("content").trim().isLength({ min: 10 }), handleValidation, draftCoach);
questionRouter.get("/:questionHash/similar", similar);
questionRouter.post("/:questionHash/answer-fit", body("answer").trim().isLength({ min: 10 }), handleValidation, answerFit);
questionRouter.get("/:questionHash", detail);
