import axios from "axios";

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:5500/api",
  headers: { "Content-Type": "application/json" },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("forum_token");

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem("forum_token");
      localStorage.removeItem("forum_user");
      if (window.location.pathname !== "/auth") {
        window.location.assign("/auth?reason=session-expired");
      }
    }
    return Promise.reject(error);
  },
);

export async function registerUser(formData) {
  const { data } = await api.post("/auth/register", formData);
  return data;
}

export async function loginUser(credentials) {
  const { data } = await api.post("/auth/login", credentials);
  return data;
}

export async function getQuestions(params = {}) {
  const { data } = await api.get("/questions", { params });
  return data.questions;
}

export async function getQuestion(questionHash) {
  const { data } = await api.get(`/questions/${questionHash}`);
  return data.question;
}

export async function createQuestion(question) {
  const { data } = await api.post("/questions", question);
  return data.question;
}

export async function createAnswer(answer) {
  const { data } = await api.post("/answers", answer);
  return data.answer;
}

export async function semanticSearchQuestions(q) {
  const { data } = await api.get("/questions/search", { params: { q } });
  return data.questions;
}

export async function reviewQuestionDraft(payload) {
  const { data } = await api.post("/questions/draft-coach", payload);
  return data.review;
}

export async function assessAnswerFit(questionHash, answer) {
  const { data } = await api.post(`/questions/${questionHash}/answer-fit`, { answer });
  return data.evaluation;
}

export async function getSimilarQuestions(questionHash) {
  const { data } = await api.get(`/questions/${questionHash}/similar`);
  return data.questions;
}

export async function getDocuments() {
  const { data } = await api.get("/rag/documents");
  return data.documents;
}

export async function uploadDocument(file) {
  const form = new FormData();
  form.append("file", file);
  const { data } = await api.post("/rag/documents", form, { headers: { "Content-Type": "multipart/form-data" } });
  return data.document;
}

export async function deleteDocument(documentId) {
  await api.delete(`/rag/documents/${documentId}`);
}

export async function searchDocument(documentId, q) {
  const { data } = await api.get(`/rag/documents/${documentId}/search`, { params: { q } });
  return data.results;
}

export async function askDocument(documentId, question) {
  const { data } = await api.post(`/rag/documents/${documentId}/query`, { question });
  return data.result;
}

export async function getDocumentPreview(documentId) {
  const { data } = await api.get(`/rag/documents/${documentId}/file`, { responseType: "blob" });
  return URL.createObjectURL(data);
}


