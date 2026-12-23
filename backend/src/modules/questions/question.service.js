import { randomUUID } from "node:crypto";
import { query } from "../../config/database.js";
import { AppError } from "../../middleware/error-handler.js";
import { coachQuestion, cosineSimilarity, createSemanticEmbedding, evaluateAnswer } from "../../services/ai.service.js";

const questionSelect = `SELECT q.question_id AS id, q.question_hash AS questionHash, q.title, q.content, q.created_at AS createdAt, u.user_id AS authorId, u.first_name AS authorFirstName, u.last_name AS authorLastName, COUNT(a.answer_id) AS answerCount FROM questions q JOIN users u ON u.user_id = q.user_id LEFT JOIN answers a ON a.question_id = q.question_id`;

function mapQuestion(row) {
  return { id: row.id, questionHash: row.questionHash, title: row.title, content: row.content, createdAt: row.createdAt, answerCount: Number(row.answerCount || 0), author: { id: row.authorId, firstName: row.authorFirstName, lastName: row.authorLastName } };
}

function parseVector(value) {
  if (Array.isArray(value)) return value;
  try { return JSON.parse(value); } catch { return []; }
}

export async function createQuestion({ userId, title, content }) {
  const questionHash = randomUUID();
  const cleanTitle = title.trim();
  const cleanContent = content.trim();
  const result = await query("INSERT INTO questions (question_hash, user_id, title, content) VALUES (?, ?, ?, ?)", [questionHash, userId, cleanTitle, cleanContent]);
  const embedding = await createSemanticEmbedding(`${cleanTitle}\n${cleanContent}`);
  await query("INSERT INTO question_vectors (question_id, embedding) VALUES (?, ?)", [result.insertId, JSON.stringify(embedding)]);
  return { id: result.insertId, questionHash, title: cleanTitle, content: cleanContent };
}

export async function listQuestions({ userId, search = "", mine = false }) {
  const conditions = []; const values = [];
  if (mine) { conditions.push("q.user_id = ?"); values.push(userId); }
  if (search.trim()) { conditions.push("(q.title LIKE ? OR q.content LIKE ?)"); const keyword = `%${search.trim()}%`; values.push(keyword, keyword); }
  const where = conditions.length ? ` WHERE ${conditions.join(" AND ")}` : "";
  const rows = await query(`${questionSelect}${where} GROUP BY q.question_id, u.user_id ORDER BY q.created_at DESC LIMIT 100`, values);
  return rows.map(mapQuestion);
}

export async function getQuestion(questionHash) {
  const questions = await query(`${questionSelect} WHERE q.question_hash = ? GROUP BY q.question_id, u.user_id LIMIT 1`, [questionHash]);
  if (!questions[0]) throw new AppError(404, "Question not found");
  const answers = await query(`SELECT a.answer_id AS id, a.content, a.created_at AS createdAt, u.user_id AS authorId, u.first_name AS authorFirstName, u.last_name AS authorLastName FROM answers a JOIN users u ON u.user_id = a.user_id WHERE a.question_id = ? ORDER BY a.created_at ASC`, [questions[0].id]);
  return { ...mapQuestion(questions[0]), answers: answers.map((answer) => ({ id: answer.id, content: answer.content, createdAt: answer.createdAt, author: { id: answer.authorId, firstName: answer.authorFirstName, lastName: answer.authorLastName } })) };
}

export async function searchQuestionsSemantic(text, userId) {
  const questions = await listQuestions({ userId });
  const vectorRows = await query("SELECT question_id AS questionId, embedding FROM question_vectors");
  const vectors = new Map(vectorRows.map((row) => [Number(row.questionId), parseVector(row.embedding)]));
  const target = await createSemanticEmbedding(text);
  const scored = [];
  for (const item of questions) {
    const vector = vectors.get(Number(item.id)) || await createSemanticEmbedding(`${item.title} ${item.content}`);
    scored.push({ ...item, similarity: cosineSimilarity(target, vector) });
  }
  return scored.filter((item) => item.similarity > 0).sort((left, right) => right.similarity - left.similarity).slice(0, 20);
}

export async function similarQuestions(questionHash, userId) {
  const source = await getQuestion(questionHash);
  const results = await searchQuestionsSemantic(`${source.title} ${source.content}`, userId);
  return results.filter((item) => item.questionHash !== questionHash).slice(0, 5);
}

export function reviewQuestionDraft(payload) { return coachQuestion(payload); }
export async function reviewAnswer(questionHash, answer) { const question = await getQuestion(questionHash); return evaluateAnswer(question, answer); }
