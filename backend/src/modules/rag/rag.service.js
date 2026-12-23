import fs from "node:fs/promises";
import path from "node:path";
import { PDFParse } from "pdf-parse";
import { query } from "../../config/database.js";
import { AppError } from "../../middleware/error-handler.js";
import { answerFromContext, cosineSimilarity, createSemanticEmbedding } from "../../services/ai.service.js";

const uploadRoot = path.resolve(process.cwd(), process.env.UPLOAD_DIR || "uploads");

function parseVector(value) { if (Array.isArray(value)) return value; try { return JSON.parse(value); } catch { return []; } }
function documentDto(row) { return { id: row.id, name: row.name, mimeType: row.mimeType, fileSize: Number(row.fileSize), status: row.status, error: row.error || null, createdAt: row.createdAt }; }

function chunkText(text, size = 180, overlap = 30) {
  const tokens = text.replace(/\s+/g, " ").trim().split(" ").filter(Boolean);
  const chunks = [];
  for (let start = 0; start < tokens.length; start += size - overlap) {
    const content = tokens.slice(start, start + size).join(" ").trim();
    if (content.length >= 10) chunks.push(content);
    if (start + size >= tokens.length) break;
  }
  return chunks;
}

async function extractPdf(filePath) {
  const data = await fs.readFile(filePath);
  const parser = new PDFParse({ data });
  try { const result = await parser.getText(); return result.text || ""; }
  finally { await parser.destroy(); }
}

export async function createDocument({ userId, file }) {
  const result = await query("INSERT INTO documents (user_id, original_name, stored_name, mime_type, file_size, status) VALUES (?, ?, ?, ?, ?, 'processing')", [userId, file.originalname, file.filename, file.mimetype, file.size]);
  const documentId = result.insertId;
  try {
    const text = await extractPdf(file.path);
    const chunks = chunkText(text);
    if (!chunks.length) throw new Error("No readable text was found in this PDF");
    for (let index = 0; index < chunks.length; index += 1) await query("INSERT INTO document_chunks (document_id, chunk_index, content, embedding) VALUES (?, ?, ?, ?)", [documentId, index, chunks[index], JSON.stringify(await createSemanticEmbedding(chunks[index]))]);
    await query("UPDATE documents SET status = 'ready', error_message = NULL WHERE document_id = ?", [documentId]);
  } catch (error) {
    await query("UPDATE documents SET status = 'failed', error_message = ? WHERE document_id = ?", [String(error.message).slice(0, 500), documentId]);
  }
  return getDocument(documentId, userId);
}

export async function listDocuments(userId) {
  const rows = await query("SELECT document_id AS id, original_name AS name, mime_type AS mimeType, file_size AS fileSize, status, error_message AS error, created_at AS createdAt FROM documents WHERE user_id = ? ORDER BY created_at DESC", [userId]);
  return rows.map(documentDto);
}

export async function getDocument(documentId, userId) {
  const rows = await query("SELECT document_id AS id, original_name AS name, mime_type AS mimeType, file_size AS fileSize, status, error_message AS error, created_at AS createdAt FROM documents WHERE document_id = ? AND user_id = ? LIMIT 1", [documentId, userId]);
  if (!rows[0]) throw new AppError(404, "Document not found");
  return documentDto(rows[0]);
}

export async function getDocumentFile(documentId, userId) {
  const rows = await query("SELECT original_name AS name, stored_name AS storedName, mime_type AS mimeType FROM documents WHERE document_id = ? AND user_id = ? LIMIT 1", [documentId, userId]);
  if (!rows[0]) throw new AppError(404, "Document not found");
  return { ...rows[0], path: path.join(uploadRoot, rows[0].storedName) };
}

export async function deleteDocument(documentId, userId) {
  const file = await getDocumentFile(documentId, userId);
  await query("DELETE FROM documents WHERE document_id = ? AND user_id = ?", [documentId, userId]);
  await fs.unlink(file.path).catch(() => {});
}

export async function searchDocument(documentId, userId, text, limit = 5) {
  const document = await getDocument(documentId, userId);
  if (document.status !== "ready") throw new AppError(409, "Document is not ready for search");
  const rows = await query("SELECT chunk_id AS id, chunk_index AS chunkIndex, content, embedding FROM document_chunks WHERE document_id = ?", [documentId]);
  const target = await createSemanticEmbedding(text);
  return rows.map((row) => ({ id: row.id, chunkIndex: row.chunkIndex, content: row.content, score: cosineSimilarity(target, parseVector(row.embedding)) })).sort((left, right) => right.score - left.score).slice(0, Math.min(limit, 10));
}

export async function queryDocument(documentId, userId, question) {
  const chunks = await searchDocument(documentId, userId, question, 5);
  const response = await answerFromContext(question, chunks);
  return { ...response, sources: chunks.map((chunk, index) => ({ citation: index + 1, chunkIndex: chunk.chunkIndex, content: chunk.content, score: chunk.score })) };
}
