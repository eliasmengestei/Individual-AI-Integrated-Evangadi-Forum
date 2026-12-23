import { Link } from "react-router-dom";

function relativeDate(value) {
  const days = Math.max(0, Math.round((Date.now() - new Date(value).getTime()) / 86400000));
  if (days === 0) return "today";
  if (days < 7) return `${days} days ago`;
  if (days < 31) return `${Math.round(days / 7)} weeks ago`;
  return `${Math.round(days / 30)} months ago`;
}

export function QuestionCard({ question, currentUserId }) {
  const mine = Number(question.author.id) === Number(currentUserId);
  const initials = `${question.author.firstName?.[0] || ""}${question.author.lastName?.[0] || ""}`.toUpperCase();
  return (
    <Link className={`thread-row ${mine ? "thread-row-mine" : ""}`} to={`/questions/${question.questionHash}`}>
      <span className="avatar">{initials}</span>
      <div className="thread-copy">
        <div className="thread-title-line"><h3>{question.title}</h3>{mine && <span className="mine-badge">Yours</span>}</div>
        <p>{question.content}</p>
        <div className="thread-meta"><span>□ {question.answerCount} {question.answerCount === 1 ? "reply" : "replies"}</span><span>{relativeDate(question.createdAt)} by {mine ? "You" : `${question.author.firstName} ${question.author.lastName}`}</span></div>
      </div>
    </Link>
  );
}
