import { Link } from "react-router-dom";

const Feature = ({ icon, title, children }) => <article className="feature-card"><span>{icon}</span><h3>{title}</h3><p>{children}</p></article>;

export function Landing() {
  return (
    <main className="landing-page">
      <header className="public-nav public-container">
        <Link className="product-brand" to="/"><span className="logo-mark">□</span><span><b>Evangadi Forum</b><small>Learn together. Ask with context.</small></span></Link>
        <nav><a href="#overview">Overview</a><a href="#rag">Course RAG</a><a href="#how">How it works</a></nav>
        <div><Link className="plain-link" to="/auth">Sign in</Link><Link className="button" to="/auth?mode=register">Create account</Link></div>
      </header>

      <section className="public-hero public-container" id="overview">
        <div><span className="soft-pill">✣ Keyword search + embedding similarity</span><h1>A calm place for <em>technical Q&amp;A</em></h1><p>Post with enough context for peers to help in one pass. Search the archive by phrase or by meaning, keep your threads in one place, and ground questions in <b>course documents</b> with retrieval-augmented generation.</p><div className="hero-actions"><Link className="button" to="/auth?mode=register">Get started →</Link><a className="outline-button" href="#how">See how it works</a></div></div>
        <aside className="glance-card"><b>At a glance</b><ul><li>Markdown threads and replies</li><li>Semantic search on question embeddings</li><li>Optional AI draft tips when you ask or answer</li><li><strong>Course RAG:</strong> upload course materials and answer with citations</li></ul></aside>
      </section>

      <section className="public-band" id="rag"><div className="public-container"><span className="section-kicker">Retrieval-augmented generation</span><h2>How course RAG works with the forum</h2><p className="section-lead">Forum search helps you find similar questions from peers. RAG goes further: it finds evidence inside your own documents and surfaces those snippets when you ask or review an answer.</p><div className="feature-grid three"><Feature icon="▤" title="Ingest & chunk">Upload course files and split them into searchable chunks.</Feature><Feature icon="◎" title="Retrieve at question time">Pull the top-matching chunks from your course corpus.</Feature><Feature icon="✣" title="Grounded responses">Generate responses tied to retrieved source passages.</Feature></div></div></section>

      <section className="public-section public-container"><h2>Built for cohort coursework</h2><p className="section-lead">The same patterns you use after sign-in, without a separate product to learn.</p><div className="feature-grid four"><Feature icon="⌕" title="Find related work">Keyword filters plus similarity search.</Feature><Feature icon="□" title="Readable threads">Structured questions and answers stay reusable.</Feature><Feature icon="✣" title="Lightweight AI help">Suggestions on drafts and answer relevance.</Feature><Feature icon="▱" title="RAG over your library">Keep explanations tied to your class materials.</Feature></div></section>

      <section className="public-section public-container" id="how"><h2>How it works</h2><div className="steps-grid"><Feature icon="✎" title="Ask with context">Share a clear title, environment, errors, and what you tried.</Feature><Feature icon="□" title="Get answers">Replies live in one readable thread.</Feature><Feature icon="⌕" title="Search two ways">Use classic text or meaning-based search.</Feature><Feature icon="▥" title="Own your trail">Your topics and uploaded documents stay organized.</Feature></div></section>

      <section className="cta-card public-container"><h2>Ready when you are</h2><p>Create a free learner account to post, reply, and search the forum index.</p><Link className="button" to="/auth?mode=register">Create free account →</Link></section>
      <footer className="public-footer public-container"><div><b>Evangadi Forum</b><small>© 2026 · Learner-led Q&amp;A</small></div><nav><Link to="/auth">Sign in</Link><a href="#privacy">Privacy</a><a href="#terms">Terms</a></nav></footer>
    </main>
  );
}
