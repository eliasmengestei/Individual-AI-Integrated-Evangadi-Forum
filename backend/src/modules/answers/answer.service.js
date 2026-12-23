import { query } from "../../config/database.js";
import { AppError } from "../../middleware/error-handler.js";

export async function createAnswer({ userId, questionId, content }) {
  const questions = await query("SELECT user_id FROM questions WHERE question_id = ? LIMIT 1", [questionId]);
  const question = questions[0];

  if (!question) throw new AppError(404, "Question not found");
  if (Number(question.user_id) === Number(userId)) {
    throw new AppError(403, "You cannot answer your own question");
  }

  const result = await query(
    "INSERT INTO answers (question_id, user_id, content) VALUES (?, ?, ?)",
    [questionId, userId, content.trim()],
  );

  return { id: result.insertId, questionId, content: content.trim() };
}

