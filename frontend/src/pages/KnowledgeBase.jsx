import { useEffect, useState } from "react";
import { askDocument, deleteDocument, getDocumentPreview, getDocuments, searchDocument, uploadDocument } from "../services/api.js";

export function KnowledgeBase() {
  const [documents, setDocuments] = useState([]);
  const [selected, setSelected] = useState(null);
  const [file, setFile] = useState(null);
  const [tab, setTab] = useState("ask");
  const [input, setInput] = useState("");
  const [result, setResult] = useState(null);
  const [previewUrl, setPreviewUrl] = useState("");
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function loadDocuments() {
    setLoading(true); setError("");
    try { const items = await getDocuments(); setDocuments(items); setSelected((current) => items.find((item) => item.id === current?.id) || items[0] || null); }
    catch (requestError) { setError(requestError.response?.data?.message || "Could not load your document library."); }
    finally { setLoading(false); }
  }
  useEffect(() => { loadDocuments(); }, []);
  useEffect(() => { setResult(null); setInput(""); if (previewUrl) URL.revokeObjectURL(previewUrl); setPreviewUrl(""); return () => { if (previewUrl) URL.revokeObjectURL(previewUrl); }; }, [selected?.id]);

  async function upload() {
    if (!file) return; setBusy(true); setError("");
    try { const document = await uploadDocument(file); setFile(null); await loadDocuments(); setSelected(document); }
    catch (requestError) { setError(requestError.response?.data?.message || "Upload failed."); }
    finally { setBusy(false); }
  }

  async function remove(documentId) {
    if (!window.confirm("Delete this document and its search index?")) return;
    setBusy(true); setError("");
    try { await deleteDocument(documentId); await loadDocuments(); }
    catch (requestError) { setError(requestError.response?.data?.message || "Delete failed."); }
    finally { setBusy(false); }
  }

  async function run(event) {
    event.preventDefault(); if (!selected || input.trim().length < 2) return;
    setBusy(true); setError(""); setResult(null);
    try { setResult(tab === "search" ? { results: await searchDocument(selected.id, input) } : await askDocument(selected.id, input)); }
    catch (requestError) { setError(requestError.response?.data?.message || "The document request failed."); }
    finally { setBusy(false); }
  }

  async function openPreview() {
    if (!selected) return; setBusy(true); setError("");
    try { if (previewUrl) URL.revokeObjectURL(previewUrl); setPreviewUrl(await getDocumentPreview(selected.id)); }
    catch (requestError) { setError(requestError.response?.data?.message || "Could not open the PDF preview."); }
    finally { setBusy(false); }
  }

  return <main className="content-page"><section className="page-card knowledge-heading"><span className="section-kicker">Knowledge base</span><h1>Private PDF library</h1><p>Upload study or reference PDFs to your own workspace. Files are indexed for semantic search and grounded answers that cite retrieved passages.</p></section>{error && <div className="alert alert-error knowledge-error">{error}</div>}<div className="knowledge-grid"><aside className="library-panel"><h2>Library</h2><p>Add PDFs here. Processing runs once per upload.</p><div className="upload-box"><p>Accepted format: PDF · Maximum 10 MB</p><label className="outline-button">▣ Choose file<input type="file" accept="application/pdf" onChange={(event) => setFile(event.target.files[0] || null)} /></label><button className="button" disabled={!file || busy} onClick={upload}>{busy ? "Working…" : "⇧ Upload"}</button><small>{file ? file.name : "No file selected."}</small></div><div className="document-list">{loading ? <p>Loading library…</p> : documents.length === 0 ? <p>No documents yet.</p> : documents.map((document) => <button className={selected?.id === document.id ? "selected" : ""} key={document.id} onClick={() => setSelected(document)}><span><b>{document.name}</b><small>{document.status.toUpperCase()} · {(document.fileSize / 1024).toFixed(0)} KB</small></span><i onClick={(event) => { event.stopPropagation(); remove(document.id); }}>×</i></button>)}</div></aside><section className="document-workspace">{!selected ? <div className="workspace-empty"><p>Choose a document from the library to open the reader, run semantic search, or ask grounded questions.</p></div> : <><header className="document-header"><div><b>{selected.name}</b><small>Status: {selected.status}</small></div><nav><button className={tab === "ask" ? "active" : ""} onClick={() => setTab("ask")}>Ask AI</button><button className={tab === "search" ? "active" : ""} onClick={() => setTab("search")}>Semantic Search</button><button className={tab === "preview" ? "active" : ""} onClick={() => { setTab("preview"); openPreview(); }}>PDF Preview</button></nav></header>{selected.status !== "ready" ? <div className="workspace-empty"><p>{selected.error || "This document is still processing."}</p></div> : tab === "preview" ? <div className="pdf-preview">{previewUrl ? <iframe title={selected.name} src={previewUrl} /> : <p>{busy ? "Loading preview…" : "Open the preview again."}</p>}</div> : <div className="document-tool"><form onSubmit={run}><label>{tab === "ask" ? "Ask a question grounded in this PDF" : "Search inside this PDF"}<textarea rows="4" value={input} onChange={(event) => setInput(event.target.value)} placeholder={tab === "ask" ? "What does this document say about…?" : "Enter a concept or phrase…"} required /></label><button className="button" disabled={busy}>{busy ? "Working…" : tab === "ask" ? "Ask document" : "Search document"}</button></form>{result?.answer && <article className="rag-answer"><h3>Grounded answer <small>{result.mode}</small></h3><p>{result.answer}</p>{result.sources?.map((source) => <blockquote key={source.citation}><b>[{source.citation}]</b> {source.content}</blockquote>)}</article>}{result?.results && <div className="rag-results">{result.results.map((item, index) => <article key={item.id}><b>Match {index + 1} · {(item.score * 100).toFixed(0)}%</b><p>{item.content}</p></article>)}</div>}</div>}</>}</section></div></main>;
}
