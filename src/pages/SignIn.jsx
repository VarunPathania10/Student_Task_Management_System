// =====================================================
// SignIn  -  sign in, create an account, or continue as guest
// (a front-end demo: accounts are kept in localStorage, see authService.js)
// =====================================================
import { useEffect, useRef, useState } from "react";
import { Link, Navigate, useLocation } from "react-router-dom";
import { Loader2 } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { requestPasswordReset, validateCredentials } from "../services/authService";
import useDocumentTitle from "../hooks/useDocumentTitle";

const emptyForm = { fullname: "", email: "", password: "", remember: false };

export default function SignIn() {
  useDocumentTitle("Sign In — Folio");
  const { user, login, register, loginAsGuest } = useAuth();
  const location = useLocation();

  const [form, setForm] = useState(emptyForm);              // controlled form fields
  const [creatingAccount, setCreatingAccount] = useState(false);
  const [message, setMessage] = useState({ text: "", ok: false });
  const [busy, setBusy] = useState(false);                  // waiting for the (pretend) server

  // refs to the inputs, so we can put the cursor where it is needed
  const nameRef = useRef(null);
  const emailRef = useRef(null);
  const passwordRef = useRef(null);

  // where to go after signing in (the page the user tried to open, or Home)
  const from = location.state && location.state.from ? location.state.from.pathname : "/home";

  // put the cursor in the first field when the page opens or the mode changes
  // (the refs are empty when we are about to redirect a logged-in user)
  useEffect(function () {
    const field = creatingAccount ? nameRef.current : emailRef.current;
    if (field) field.focus();
  }, [creatingAccount]);

  // already logged in? skip this page
  if (user) {
    return <Navigate to={from} replace />;
  }

  function handleChange(event) {
    const { name, value, type, checked } = event.target;
    setForm(function (old) { return { ...old, [name]: type === "checkbox" ? checked : value }; });
  }

  function switchMode(event) {
    event.preventDefault();
    setCreatingAccount(!creatingAccount);
    setMessage({ text: "", ok: false });
  }

  function handleForgot(event) {
    event.preventDefault();
    // a Promise that always rejects in this demo -> show its message
    requestPasswordReset().catch(function (err) {
      setMessage({ text: err.message, ok: false });
    });
  }

  async function handleSubmit(event) {
    event.preventDefault();
    const details = {
      name: form.fullname, email: form.email, password: form.password,
      remember: form.remember, creatingAccount: creatingAccount
    };

    // check the inputs first and put the cursor in the field that needs fixing
    const problem = validateCredentials(details);
    if (problem) {
      setMessage({ text: problem, ok: false });
      if (problem.indexOf("name") !== -1 || problem.indexOf("Name") === 0) nameRef.current.focus();
      else if (problem.indexOf("email") !== -1) emailRef.current.focus();
      else passwordRef.current.focus();
      return;
    }

    setBusy(true);
    setMessage({ text: "", ok: false });
    try {
      if (creatingAccount) {
        await register(details);
      } else {
        await login(details);
      }
      // the <Navigate> above takes the user onwards once they are logged in
    } catch (err) {
      setMessage({ text: err.message, ok: false });
      setBusy(false);
    }
  }

  function handleGuest(event) {
    event.preventDefault();
    setBusy(true);
    loginAsGuest().catch(function (err) {
      setMessage({ text: err.message, ok: false });
      setBusy(false);
    });
  }

  return (
    <>
      <main className="signin-page">
        {/* Left side */}
        <section className="signin-intro">
          <Link to="/" className="signin-logo">
            <span className="signin-logo-mark">F</span>
            <span>Folio</span>
          </Link>

          <div className="intro-content">
            <span className="intro-label">Student workspace</span>
            <h1>
              Organize your work.
              <span>Own your progress.</span>
            </h1>
            <p>
              Sign in to continue managing your tasks, schedules,
              subjects, and academic progress in one focused workspace.
            </p>
            <div className="intro-line"></div>
            <div className="intro-note">
              <span>✦</span>
              Everything you need. One place.
            </div>
          </div>
        </section>

        {/* Right side */}
        <section className="signin-card-wrapper">
          <div className="signin-card">
            <div className="signin-heading">
              <span className="welcome-text">Welcome back</span>
              <h2>{creatingAccount ? "Create your account" : "Sign in to Folio"}</h2>
              <p>{creatingAccount ? "Fill in your details to get started." : "Enter your details to access your workspace."}</p>
            </div>

            <form className="signin-form" id="signin-form" noValidate onSubmit={handleSubmit}>
              {/* only shown when creating an account */}
              {creatingAccount && (
                <div className="signin-field" id="name-field">
                  <label htmlFor="fullname">Full name</label>
                  <div className="input-wrapper">
                    <span className="input-icon">A</span>
                    <input type="text" id="fullname" name="fullname" placeholder="e.g. Dev Sharma" ref={nameRef}
                      value={form.fullname} onChange={handleChange} autoComplete="name" />
                  </div>
                </div>
              )}

              <div className="signin-field">
                <label htmlFor="email">Email address</label>
                <div className="input-wrapper">
                  <span className="input-icon">@</span>
                  <input type="email" id="email" name="email" placeholder="you@example.com" ref={emailRef}
                    value={form.email} onChange={handleChange} autoComplete="email" />
                </div>
              </div>

              <div className="signin-field">
                <div className="password-label">
                  <label htmlFor="password">Password</label>
                  <a href="#forgot" id="forgot-link" onClick={handleForgot}>Forgot password?</a>
                </div>
                <div className="input-wrapper">
                  <span className="input-icon">•</span>
                  <input type="password" id="password" name="password" placeholder="Enter your password" ref={passwordRef}
                    value={form.password} onChange={handleChange} autoComplete={creatingAccount ? "new-password" : "current-password"} />
                </div>
              </div>

              <div className="remember-row">
                <label className="remember-option">
                  <input type="checkbox" name="remember" checked={form.remember} onChange={handleChange} />
                  <span className="custom-checkbox"></span>
                  <span>Remember me</span>
                </label>
              </div>

              <p className={"signin-error" + (message.ok ? " ok" : "")} id="signin-error" role="alert">{message.text}</p>

              <button type="submit" className="signin-button" id="submit-button" disabled={busy}>
                {busy && <Loader2 size={16} className="spin" aria-hidden="true" />}
                <span id="submit-text">{creatingAccount ? "Create account" : "Sign In"}</span>
                <span className="signin-arrow">→</span>
              </button>
            </form>

            <p className="demo-note">
              <strong>Demo login only.</strong> Accounts are stored in this browser's localStorage,
              which is not secure. Do not use a real password or sensitive information.
            </p>

            <div className="signin-divider">
              <span></span>
              <p>or</p>
              <span></span>
            </div>

            <button type="button" className="guest-button" id="guest-button" onClick={handleGuest} disabled={busy}>Continue as guest</button>

            <p className="signup-text">
              <span id="switch-question">{creatingAccount ? "Already have an account?" : "Don't have an account?"}</span>{" "}
              <a href="#switch" id="switch-link" onClick={switchMode}>{creatingAccount ? "Sign in" : "Create one"}</a>
            </p>
          </div>
        </section>
      </main>

      <footer className="signin-footer">
        <span>© 2026 Folio</span>
        <span className="footer-separator">•</span>
        <span>Student Task Management System</span>
      </footer>
    </>
  );
}
