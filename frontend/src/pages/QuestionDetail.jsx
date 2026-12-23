import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import { assessAnswerFit, createAnswer, getQuestion, getSimilarQuestions } from "../services/api.js";

export function QuestionDetail() {
  const { questionHash } = useParams();
  const { user } = useAuth();
  const [question, setQuestion] = useState(null);
  const [related, setRelated] = useState([]);
  const [answer, setAnswer] = useState("");
  const [fit, setFit] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [checking, setChecking] = useState(false);

  async function load() {
    setLoading(true); setError("");
    try { const [item, items] = await Promise.all([getQuestion(questionHash), getSimilarQuestions(questionHash)]); setQuestion(item); setRelated(items); }
    catch (requestError) { setError(requestError.response?.data?.message || "Could not load this discussion."); }
    finally { setLoading(false); }
  }
  useEffect(() => { load(); }, [questionHash]);

  async function checkFit() {
    setChecking(true); setError("");
    try { setFit(await assessAnswerFit(questionHash, answer)); }
    catch (requestError) { setError(requestError.response?.data?.message || "Could not evaluate the answer."); }
    finally { setChecking(false); }
  }

  async function submitAnswer(event) {
    event.preventDefault(); setError(""); setSubmitting(true);
    try { await createAnswer({ questionId: question.id, content: answer }); setAnswer(""); setFit(null); await load(); }
    catch (requestError) { setError(requestError.response?.data?.message || "Could not post your answer."); }
    finally { setSubmitting(false); }
  }

  if (loading) return <main className="content-page"><div className="status-card">Loading discussion…</div></main>;
  if (!question) return <main className="content-page"><div className="alert alert-error">{error}</div></main>;
  const isOwner = Number(question.author.id) === Number(user.id);
  const initials = `${question.author.firstName?.[0] || ""}${question.author.lastName?.[0] || ""}`;

  return <main className="content-page"><Link className="back-link" to="/dashboard">← Back to feed</Link><div className="detail-grid"><div><article className="discussion-card"><header><span className="avatar">{initials}</span><div><b>{question.author.firstName} {question.author.lastName}</b><small>Posted {new Date(question.createdAt).toLocaleDateString()}</small></div></header><h1>{question.title}</h1><div className="markdown-copy">{question.content}</div><footer><span>⌘ Share</span><span>□ {question.answers.length} {question.answers.length === 1 ? "Answer" : "Answers"}</span></footer></article><section className="answers"><h2>Community Answers ({question.answers.length})</h2>{question.answers.length === 0 && <div className="status-card">No answers yet. Be the first classmate to help.</div>}{question.answers.map((item) => <article className="answer-card" key={item.id}><header><span className="avatar avatar-small">{item.author.firstName?.[0]}{item.author.lastName?.[0]}</span><div><b>{item.author.firstName} {item.author.lastName}</b><small>{new Date(item.createdAt).toLocaleDateString()}</small></div></header><p>{item.content}</p></article>)}</section><section className="answer-editor page-card"><h2>Your answer</h2>{error && <div className="alert alert-error">{error}</div>}{isOwner ? <p className="muted">You cannot answer your own question.</p> : <form onSubmit={submitAnswer}><textarea value={answer} onChange={(event) => { setAnswer(event.target.value); setFit(null); }} rows="7" minLength="10" placeholder="Write a clear, reproducible answer…" required /><div className="answer-actions"><button className="outline-button" type="button" onClick={checkFit} disabled={checking || answer.trim().length < 10}>✣ {checking ? "Checking…" : "Check answer fit"}</button><button className="button" disabled={submitting}>{submitting ? "Posting…" : "Post answer"}</button></div>{fit && <article className="fit-result"><b>{fit.label} · {fit.score}/100</b><p>{fit.feedback}</p></article>}</form>}</section></div><aside className="related-panel"><h2>Related Questions</h2>{related.length === 0 && <p className="muted">No similar topics yet.</p>}{related.map((item) => <Link key={item.id} to={`/questions/${item.questionHash}`}><b>{item.title}</b><small>{item.author.firstName} {item.author.lastName}<span>{Math.round(item.similarity * 100)}% match</span></small></Link>)}</aside></div></main>;
}
