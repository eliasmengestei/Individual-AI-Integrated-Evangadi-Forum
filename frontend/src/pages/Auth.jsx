import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Link, useLocation, useNavigate, useSearchParams } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

const initialForm = { firstName: "", lastName: "", email: "", password: "" };

export function Auth() {
  const [searchParams] = useSearchParams();
  const [isLogin, setIsLogin] = useState(searchParams.get("mode") !== "register");
  const [form, setForm] = useState(initialForm);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const { login, register } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const updateField = (event) => setForm((current) => ({ ...current, [event.target.name]: event.target.value }));

  async function submit(event) {
    event.preventDefault(); setError(""); setMessage(""); setLoading(true);
    try {
      if (isLogin) { await login({ email: form.email, password: form.password }); navigate(location.state?.from || "/dashboard", { replace: true }); }
      else { await register(form); setMessage("Account created successfully. Sign in to continue."); setForm(initialForm); setIsLogin(true); }
    } catch (requestError) { setError(requestError.response?.data?.message || "Unable to reach the forum. Check the server and try again."); }
    finally { setLoading(false); }
  }

  function toggleMode() { setIsLogin((value) => !value); setError(""); setMessage(""); }

  return (
    <main className="auth-page">
      <section className="auth-story">
        <Link className="product-brand product-brand-light" to="/"><span className="logo-mark logo-mark-light">□</span><span><b>Evangadi Forum</b><small>Learn together. Ask with context.</small></span></Link>
        <div className="auth-pitch"><p>Sign in to post technical questions, follow threads, and search the forum with both keyword and AI similarity modes.</p><article><span>✣</span><div><h3>Visible reasoning</h3><p>Threads stay readable: markdown, code blocks, and replies build a mini knowledge base.</p></div></article><article><span>‹›</span><div><h3>Low-friction workflow</h3><p>One layout for asking, answering, and scanning search results.</p></div></article></div>
        <div className="cohort-note">Evangadi cohorts · weekly stand-ups · office-hour style help</div>
      </section>
      <section className="auth-panel"><motion.form key={isLogin ? "login" : "register"} initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.25 }} className="auth-card" onSubmit={submit}><h1>{isLogin ? "Sign in to your account" : "Create your account"}</h1><p>{isLogin ? "Enter your email address and password to continue." : "Join the learner community and start a technical thread."}</p>{error && <div className="alert alert-error">{error}</div>}{message && <div className="alert alert-success">{message}</div>}<AnimatePresence initial={false}>{!isLogin && <motion.div key="names" initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} className="field-row"><label>First Name<input name="firstName" value={form.firstName} onChange={updateField} minLength="3" required={!isLogin} /></label><label>Last Name<input name="lastName" value={form.lastName} onChange={updateField} minLength="3" required={!isLogin} /></label></motion.div>}</AnimatePresence><label>Email Address<input name="email" type="email" value={form.email} onChange={updateField} placeholder="Enter your email address" required /></label><label>Password<div className="password-field"><input name="password" type={showPassword ? "text" : "password"} value={form.password} onChange={updateField} minLength="6" required /><button type="button" onClick={() => setShowPassword((value) => !value)}>◉</button></div></label><button className="button button-full" disabled={loading}>{loading ? "Please wait…" : isLogin ? "Sign In →" : "Create Account →"}</button><div className="form-divider"><span>Additional options</span></div><p className="form-switch">{isLogin ? "Don't have an account?" : "Already have an account?"} <button type="button" onClick={toggleMode}>{isLogin ? "Create an account" : "Sign in"}</button></p></motion.form></section>
    </main>
  );
}
