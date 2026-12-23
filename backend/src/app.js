import express from "express";
import cors from "cors";
import { env } from "./config/env.js";
import { authRouter } from "./modules/auth/auth.routes.js";
import { questionRouter } from "./modules/questions/question.routes.js";
import { answerRouter } from "./modules/answers/answer.routes.js";
import { ragRouter } from "./modules/rag/rag.routes.js";
import { errorHandler, notFoundHandler } from "./middleware/error-handler.js";

export const app = express();

app.use(cors({ origin: env.clientUrl }));
app.use(express.json({ limit: "1mb" }));

app.get("/api/health", (req, res) => {
  res.json({ success: true, message: "AI Forum API is running" });
});

app.use("/api/auth", authRouter);
app.use("/api/questions", questionRouter);
app.use("/api/answers", answerRouter);
app.use("/api/rag", ragRouter);
app.use(notFoundHandler);
app.use(errorHandler);

