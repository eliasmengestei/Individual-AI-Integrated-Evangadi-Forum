import { NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

const pageCopy = {
  "/dashboard": ["Home", "Browse the feed, search by keyword, or run AI similarity search."],
  "/my-questions": ["Your topics", "Questions you have posted. Open any thread to read replies or edit context."],
  "/questions/ask": ["Ask a question", "A clear title and reproducible steps get faster, more accurate answers."],
  "/knowledge-base": ["Knowledge base", "Private PDF library: reader, semantic search, and AI answers with citations per document."],
  "/rag-documents": ["Knowledge base", "Private PDF library: reader, semantic search, and AI answers with citations per document."],
};

function Icon({ children }) {
  return <span className="nav-icon" aria-hidden="true">{children}</span>;
}

export function Layout() {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const copy = location.pathname.startsWith("/questions/") && location.pathname !== "/questions/ask"
    ? ["Discussion", "Read the thread, review related topics, and reply if you can help."]
    : pageCopy[location.pathname] || pageCopy["/dashboard"];

  function signOut() {
    logout();
    navigate("/");
  }

  function submitSearch(event) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const search = data.get("search").trim();
    const mode = data.get("mode");
    navigate(search ? `/dashboard?search=${encodeURIComponent(search)}${mode === "semantic" ? "&mode=semantic" : ""}` : "/dashboard");
  }

  const initials = `${user.firstName?.[0] || ""}${user.lastName?.[0] || ""}`.toUpperCase();

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <NavLink className="product-brand" to="/dashboard">
          <span className="logo-mark">□</span>
          <span><b>Evangadi Forum</b><small>Learn together. Ask with context.</small></span>
        </NavLink>
        <div className="sidebar-label">Navigate</div>
        <nav className="side-nav">
          <NavLink to="/dashboard"><Icon>⌘</Icon>Home</NavLink>
          <NavLink to="/my-questions"><Icon>□</Icon>Your Topics</NavLink>
          <NavLink to="/rag-documents"><Icon>▤</Icon>Knowledge Base</NavLink>
        </nav>
        <div className="sidebar-bottom">
          <NavLink className="button sidebar-ask" to="/questions/ask">New Question</NavLink>
          <div className="sidebar-user"><span className="avatar avatar-small">{initials}</span><span><b>{user.firstName} {user.lastName}</b><small>Learner</small></span></div>
          <button className="logout-button" onClick={signOut}>↪ <span>Logout</span></button>
        </div>
      </aside>
      <div className="app-stage">
        <header className="topbar">
          <div className="page-context"><b>{copy[0]}</b><small>{copy[1]}</small></div>
          <form className="global-search" onSubmit={submitSearch}><span>⌕</span><input name="search" key={location.search} defaultValue={new URLSearchParams(location.search).get("search") || ""} placeholder="Search forum questions…" /><select name="mode" defaultValue={new URLSearchParams(location.search).get("mode") || "keyword"} aria-label="Search mode"><option value="keyword">Keyword</option><option value="semantic">AI Semantic</option></select><button type="submit">Search</button></form>
          <div className="topbar-user"><b>{user.firstName} {user.lastName}</b><span className="avatar avatar-small">{initials}</span><button onClick={signOut} title="Log out">↪</button></div>
        </header>
        <Outlet />
        <footer className="app-footer"><div><b>Evangadi Forum</b><p>A practice space for technical Q&amp;A, peer feedback, and AI-assisted search, built for Evangadi learners and mentors.</p><small>© 2026 Evangadi Forum. For educational use.</small></div><nav><a href="#about">About</a><a href="#privacy">Privacy</a><a href="#terms">Terms</a><a href="#contact">Contact</a></nav></footer>
      </div>
    </div>
  );
}
