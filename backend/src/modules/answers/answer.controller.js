import { createAnswer } from "./answer.service.js";

export async function create(req, res, next) {
  try {
    const answer = await createAnswer({ userId: req.user.id, ...req.body });
    res.status(201).json({ success: true, message: "Answer posted successfully", answer });
  } catch (error) { next(error); }
}

