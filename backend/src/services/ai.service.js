import { GoogleGenAI } from "@google/genai";

const VECTOR_SIZE = 192;
const SEMANTIC_ALIASES = new Map([
  ["signin", "authentication"], ["login", "authentication"], ["jwt", "authentication"], ["token", "authentication"],
  ["route", "navigation"], ["router", "navigation"], ["redirect", "navigation"],
  ["context", "state"], ["store", "state"], ["redux", "state"],
  ["database", "sql"], ["mysql", "sql"], ["query", "sql"],
  ["crash", "error"], ["exception", "error"], ["failure", "error"],
]);

function words(text) {
  return String(text || "").toLowerCase().match(/[a-z0-9+#.-]{2,}/g) || [];
}

function hashToken(token) {
  let hash = 2166136261;
  for (let index = 0; index < token.length; index += 1) {
    hash ^= token.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

export function createEmbedding(text) {
  const vector = Array(VECTOR_SIZE).fill(0);
  const tokens = words(text);
  for (let index = 0; index < tokens.length; index += 1) {
    const token = tokens[index];
    vector[hashToken(token) % VECTOR_SIZE] += 1;
    const alias = SEMANTIC_ALIASES.get(token);
    if (alias) vector[hashToken(alias) % VECTOR_SIZE] += 0.8;
    if (index < tokens.length - 1) vector[hashToken(`${token}_${tokens[index + 1]}`) % VECTOR_SIZE] += 0.6;
  }
  const magnitude = Math.sqrt(vector.reduce((sum, value) => sum + value * value, 0)) || 1;
  return vector.map((value) => Number((value / magnitude).toFixed(8)));
}

function projectAndNormalize(values) {
  const projected = Array(VECTOR_SIZE).fill(0);
  values.forEach((value, index) => { projected[index % VECTOR_SIZE] += Number(value) || 0; });
  const magnitude = Math.sqrt(projected.reduce((sum, value) => sum + value * value, 0)) || 1;
  return projected.map((value) => Number((value / magnitude).toFixed(8)));
}

export async function createSemanticEmbedding(text) {
  if (process.env.GEMINI_API_KEY) {
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
      const response = await ai.models.embedContent({ model: "gemini-embedding-001", contents: String(text), config: { taskType: "SEMANTIC_SIMILARITY" } });
      const values = response.embeddings?.[0]?.values;
      if (Array.isArray(values) && values.length) return projectAndNormalize(values);
    } catch (error) {
      console.warn("Gemini embedding failed; using local semantic vectors:", error.message);
    }
  }
  return createEmbedding(text);
}

export function cosineSimilarity(left, right) {
  if (!Array.isArray(left) || !Array.isArray(right) || left.length !== right.length) return 0;
  return left.reduce((sum, value, index) => sum + value * right[index], 0);
}

function sharedKeywords(source, target) {
  const sourceWords = new Set(words(source).filter((word) => word.length > 3));
  const targetWords = new Set(words(target).filter((word) => word.length > 3));
  const shared = [...sourceWords].filter((word) => targetWords.has(word));
  return { shared, sourceCount: Math.max(sourceWords.size, 1) };
}

export function coachQuestion({ title, content }) {
  const suggestions = [];
  if (title.trim().length < 18) suggestions.push("Make the title more specific by naming the technology and the symptom.");
  if (content.trim().length < 80) suggestions.push("Add context: what you expected, what happened, and what you already tried.");
  if (!/error|expected|actual|tried|code|environment|version/i.test(content)) suggestions.push("Include an exact error, environment detail, or a minimal reproduction step.");
  if (!/[?]/.test(`${title} ${content}`)) suggestions.push("End with one clear question that a classmate can answer directly.");
  return {
    score: Math.max(25, 100 - suggestions.length * 20),
    summary: suggestions.length ? "Your draft is a useful start. These changes will make it easier to answer." : "This draft has enough context and a focused question.",
    suggestions,
  };
}

export function evaluateAnswer(question, answer) {
  const comparison = sharedKeywords(`${question.title} ${question.content}`, answer);
  const coverage = comparison.shared.length / Math.min(comparison.sourceCount, 12);
  const detail = Math.min(answer.trim().length / 280, 1);
  const score = Math.round(Math.min(100, (coverage * 0.65 + detail * 0.35) * 100));
  return {
    score,
    label: score >= 70 ? "Strong fit" : score >= 45 ? "Partial fit" : "Needs more focus",
    feedback: score >= 70 ? "The answer addresses the question and includes useful detail." : score >= 45 ? "The answer is relevant, but it should connect its explanation more directly to the reported problem." : "Add a direct explanation, concrete steps, and terms from the question so the response clearly addresses the issue.",
    matchedKeywords: comparison.shared.slice(0, 8),
  };
}

async function geminiText(prompt) {
  if (!process.env.GEMINI_API_KEY) return null;
  try {
    const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
    const response = await ai.models.generateContent({ model: "gemini-2.5-flash", contents: prompt });
    return response.text?.trim() || null;
  } catch (error) {
    console.warn("Gemini request failed; using local fallback:", error.message);
    return null;
  }
}

export async function answerFromContext(question, chunks) {
  const context = chunks.map((chunk, index) => `[${index + 1}] ${chunk.content}`).join("\n\n");
  const generated = await geminiText(`Answer the question using only the excerpts. Cite excerpt numbers like [1]. If the excerpts do not contain the answer, say so.\n\nQuestion: ${question}\n\nExcerpts:\n${context}`);
  if (generated) return { answer: generated, mode: "gemini" };
  if (!chunks.length) return { answer: "I could not find relevant passages in this document.", mode: "local" };
  const excerpts = chunks.slice(0, 3).map((chunk, index) => `[${index + 1}] ${chunk.content.slice(0, 420).trim()}`).join("\n\n");
  return { answer: `The most relevant document passages are:\n\n${excerpts}\n\nThese excerpts are returned directly from the uploaded document. Add a Gemini API key for a synthesized answer with citations.`, mode: "local" };
}
