import { createQuestion, getQuestion, listQuestions, reviewAnswer, reviewQuestionDraft, searchQuestionsSemantic, similarQuestions } from "./question.service.js";

export async function create(req, res, next) { try { const question = await createQuestion({ userId: req.user.id, ...req.body }); res.status(201).json({ success: true, message: "Question created successfully", question }); } catch (error) { next(error); } }
export async function list(req, res, next) { try { const questions = await listQuestions({ userId: req.user.id, search: String(req.query.search || ""), mine: req.query.mine === "true" }); res.json({ success: true, questions }); } catch (error) { next(error); } }
export async function detail(req, res, next) { try { res.json({ success: true, question: await getQuestion(req.params.questionHash) }); } catch (error) { next(error); } }
export async function semanticSearch(req, res, next) { try { res.json({ success: true, questions: await searchQuestionsSemantic(String(req.query.q || ""), req.user.id) }); } catch (error) { next(error); } }
export async function similar(req, res, next) { try { res.json({ success: true, questions: await similarQuestions(req.params.questionHash, req.user.id) }); } catch (error) { next(error); } }
export async function draftCoach(req, res, next) { try { res.json({ success: true, review: reviewQuestionDraft(req.body) }); } catch (error) { next(error); } }
export async function answerFit(req, res, next) { try { res.json({ success: true, evaluation: await reviewAnswer(req.params.questionHash, req.body.answer) }); } catch (error) { next(error); } }
