import path from "node:path";
import { createDocument, deleteDocument, getDocument, getDocumentFile, listDocuments, queryDocument, searchDocument } from "./rag.service.js";

export async function upload(req, res, next) { try { if (!req.file) return res.status(400).json({ success: false, message: "Choose a PDF file" }); const document = await createDocument({ userId: req.user.id, file: req.file }); res.status(201).json({ success: true, message: document.status === "ready" ? "Document uploaded and indexed" : "Document upload could not be processed", document }); } catch (error) { next(error); } }
export async function list(req, res, next) { try { res.json({ success: true, documents: await listDocuments(req.user.id) }); } catch (error) { next(error); } }
export async function detail(req, res, next) { try { res.json({ success: true, document: await getDocument(req.params.documentId, req.user.id) }); } catch (error) { next(error); } }
export async function file(req, res, next) { try { const document = await getDocumentFile(req.params.documentId, req.user.id); res.type(document.mimeType); res.setHeader("Content-Disposition", `inline; filename="${path.basename(document.name).replace(/\"/g, "")}"`); res.sendFile(document.path); } catch (error) { next(error); } }
export async function remove(req, res, next) { try { await deleteDocument(req.params.documentId, req.user.id); res.json({ success: true, message: "Document deleted" }); } catch (error) { next(error); } }
export async function search(req, res, next) { try { res.json({ success: true, results: await searchDocument(req.params.documentId, req.user.id, String(req.query.q || "")) }); } catch (error) { next(error); } }
export async function ask(req, res, next) { try { res.json({ success: true, result: await queryDocument(req.params.documentId, req.user.id, req.body.question) }); } catch (error) { next(error); } }
