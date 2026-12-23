import { useEffect, useMemo, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { QuestionCard } from "../components/QuestionCard.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import { getQuestions, semanticSearchQuestions } from "../services/api.js";

export function Dashboard() {
  const { user } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const mine = location.pathname === "/my-questions";
  const search = new URLSearchParams(location.search).get("search") || "";
  const semantic = new URLSearchParams(location.search).get("mode") === "semantic";
  const [questions, setQuestions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true; setLoading(true); setError("");
    const request = semantic && search ? semanticSearchQuestions(search) : getQuestions({ search: search || undefined, mine: mine || undefined });
    request.then((items) => active && setQuestions(items)).catch((requestError) => active && setError(requestError.response?.data?.message || "Could not load questions.")).finally(() => active && setLoading(false));
    return () => { active = false; };
  }, [mine, search, semantic]);

  const stats = useMemo(() => ({ questions: questions.length, replies: questions.reduce((sum, item) => sum + item.answerCount, 0), unanswered: questions.filter((item) => item.answerCount === 0).length, yours: questions.filter((item) => Number(item.author.id) === Number(user.id)).length }), [questions, user.id]);

  function runSemanticSearch(event) {
    event.preventDefault();
    const value = new FormData(event.currentTarget).get("semanticQuery").trim();
    if (value) navigate(`/dashboard?search=${encodeURIComponent(value)}&mode=semantic`);
  }

  if (mine) return <main className="content-page"><section className="page-card page-card-heading"><div><span className="section-kicker">Your workspace</span><h1>Your topics</h1><p>Only questions you created. Open one to read answers or add follow-ups.</p></div><Link className="button" to="/questions/ask">＋ New question</Link></section>{error && <div className="alert alert-error">{error}</div>}{loading ? <div className="status-card">Loading your topics…</div> : questions.length ? <section className="thread-list">{questions.map((question) => <QuestionCard key={question.id} question={question} currentUserId={user.id} />)}</section> : <section className="status-card"><h2>You have not posted a question yet.</h2><p>Start a thread when you have enough context for classmates to reproduce the issue.</p><Link className="button" to="/questions/ask">New question</Link></section>}</main>;

  return <main className="content-page"><section className="dashboard-hero page-card"><span className="section-kicker">Forum home</span><h1>Good to see you, {user.firstName}.</h1><p>Start a topic, revisit your own threads, or search past discussions by meaning.</p><form className="semantic-search-box" onSubmit={runSemanticSearch}><div><b>✣ AI Semantic Search</b><small>Describe the problem in your own words. Results are ranked using vector cosine similarity.</small></div><input name="semanticQuery" defaultValue={semantic ? search : ""} minLength="2" placeholder="Example: state disappears when I change React routes" required /><button className="button">Search by meaning</button></form><div className="quick-links"><Link to="/questions/ask"><span>✎</span><div><b>New question</b><small>Share context, errors, and what you already tried</small></div></Link><Link to="/my-questions"><span>▥</span><div><b>Your topics</b><small>Filtered list of threads you authored</small></div></Link><Link to="/rag-documents"><span>▱</span><div><b>Knowledge base</b><small>Course library and retrieval-backed context</small></div></Link></div><div className="stats-grid"><div><small>Questions</small><b>{stats.questions}</b></div><div><small>Replies</small><b>{stats.replies}</b></div><div><small>Unanswered</small><b>{stats.unanswered}</b></div><div><small>Yours</small><b>{stats.yours}</b></div></div></section>{error && <div className="alert alert-error">{error}</div>}<section className="feed-card"><header><div><h2>Discussion feed</h2><p>{search ? `${semantic ? "AI semantic" : "Keyword"} results for “${search}”` : "Your threads use a slim left accent in this list."}</p></div>{search ? <Link className="search-mode" to={`/dashboard?search=${encodeURIComponent(search)}${semantic ? "" : "&mode=semantic"}`}>{semantic ? "Use keyword search" : "Use AI semantic search"}</Link> : <span>Newest threads</span>}</header>{loading ? <div className="status-card">Loading discussions…</div> : questions.length ? <div className="thread-list">{questions.map((question) => <QuestionCard key={question.id} question={question} currentUserId={user.id} />)}</div> : <div className="status-card"><h2>No questions found.</h2><p>Try a different search or start the first useful discussion.</p><Link className="button" to="/questions/ask">New question</Link></div>}</section></main>;
}
