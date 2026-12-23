import { BrowserRouter, Route, Routes } from "react-router-dom";
import { Layout } from "./components/Layout.jsx";
import { ProtectedRoute } from "./components/ProtectedRoute.jsx";
import { AuthProvider } from "./context/AuthContext.jsx";
import { AskQuestion } from "./pages/AskQuestion.jsx";
import { Auth } from "./pages/Auth.jsx";
import { Dashboard } from "./pages/Dashboard.jsx";
import { KnowledgeBase } from "./pages/KnowledgeBase.jsx";
import { Landing } from "./pages/Landing.jsx";
import { QuestionDetail } from "./pages/QuestionDetail.jsx";

export default function App() {
  return <BrowserRouter><AuthProvider><Routes><Route path="/" element={<Landing />} /><Route path="/auth" element={<Auth />} /><Route element={<ProtectedRoute><Layout /></ProtectedRoute>}><Route path="/dashboard" element={<Dashboard />} /><Route path="/my-questions" element={<Dashboard />} /><Route path="/rag-documents" element={<KnowledgeBase />} /><Route path="/knowledge-base" element={<KnowledgeBase />} /><Route path="/questions/ask" element={<AskQuestion />} /><Route path="/questions/:questionHash" element={<QuestionDetail />} /></Route></Routes></AuthProvider></BrowserRouter>;
}
