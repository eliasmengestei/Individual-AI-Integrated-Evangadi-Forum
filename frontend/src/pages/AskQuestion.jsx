import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { createQuestion, reviewQuestionDraft } from "../services/api.js";

export function AskQuestion() {
  const [form, setForm] = useState({ title: "", content: "" });
  const [review, setReview] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [reviewing, setReviewing] = useState(false);
  const navigate = useNavigate();

  async function submit(event) {
    event.preventDefault(); setError("");
    if (form.title.trim().length < 10 || form.content.trim().length < 20) { setError("Use at least 10 characters for the title and 20 characters for the details."); return; }
    setLoading(true);
    try { const question = await createQuestion(form); navigate(`/questions/${question.questionHash}`); }
    catch (requestError) { setError(requestError.response?.data?.message || "Could not publish the question."); }
    finally { setLoading(false); }
  }

  async function requestReview() {
    setError(""); setReviewing(true);
    try { setReview(await reviewQuestionDraft(form)); }
    catch (requestError) { setError(requestError.response?.data?.message || "Could not review this draft."); }
    finally { setReviewing(false); }
  }

  return <main className="content-page ask-page">
    <header className="simple-page-heading"><span className="section-kicker">Ask the cohort</span><h1>Publish to the forum</h1><p>Public threads help the whole cohort. Write as if a classmate will debug your issue tomorrow.</p></header>
    <section className="guidance-card"><h2>Write questions people can answer in one pass</h2><p>Give classmates runnable context, expected versus actual behavior, and a tight scope.</p><div className="guidance-columns"><div><h3>Checklist before you post</h3><ul><li><b>Title as a headline</b> that states the symptom and tech stack.</li><li><b>Repro steps</b> with environment details.</li><li><b>Minimal code</b> and exact errors.</li></ul></div><div><h3>Validation rules</h3><ul><li>Title: 10–255 characters.</li><li>Body: at least 20 useful characters.</li><li>Keep each thread to one topic.</li></ul></div></div></section>
    <form className="question-form page-card" onSubmit={submit}>{error && <div className="alert alert-error">{error}</div>}<label>Title<small>Be specific and imagine you're asking another person.</small><input value={form.title} onChange={(event) => { setForm({ ...form, title: event.target.value }); setReview(null); }} maxLength="255" placeholder="e.g. React state resets after navigating back" required /></label><label>What are the details of your problem?<small>Introduce the problem and expand on what you put in the title.</small><div className="editor-toolbar"><span>B</span><i>I</i><code>&lt;/&gt;</code><span>↗</span><small>{form.content.length} characters</small></div><textarea value={form.content} onChange={(event) => { setForm({ ...form, content: event.target.value }); setReview(null); }} rows="13" placeholder="Include expected behavior, actual behavior, errors, and what you already tried." required /></label><div className="ai-note"><button className="outline-button" type="button" onClick={requestReview} disabled={reviewing || form.title.length < 3 || form.content.length < 10}>✣ {reviewing ? "Reviewing…" : "AI draft suggestions"}</button><small>Suggestions only. You still choose what to post.</small></div>{review && <article className="coach-result"><header><b>Draft score: {review.score}/100</b><span>{review.summary}</span></header>{review.suggestions.length > 0 && <ul>{review.suggestions.map((suggestion) => <li key={suggestion}>{suggestion}</li>)}</ul>}</article>}<div className="form-actions"><Link to="/dashboard">Cancel</Link><button className="button" disabled={loading}>{loading ? "Publishing…" : "Post Question ↗"}</button></div></form>
  </main>;
}
