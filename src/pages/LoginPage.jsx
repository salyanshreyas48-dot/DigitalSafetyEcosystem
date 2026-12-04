import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { loginUser, loginWithGoogle } from "../services/authService";
import AuthLayout from "../components/AuthLayout";

function GoogleIcon() {
  return (
    <svg viewBox="0 0 48 48" width="19" height="19" aria-hidden="true">
      <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5Z" transform="translate(0 4)" />
      <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.9c-.58 2.96-2.26 5.48-4.76 7.18l7.73 6C44.37 38.05 46.98 31.9 46.98 24.55Z" />
      <path fill="#FBBC05" d="M10.53 28.59a14.4 14.4 0 0 1 0-9.18l-7.98-6.19a23.9 23.9 0 0 0 0 21.56l7.98-6.19Z" />
      <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.9-5.8l-7.73-6c-2.14 1.44-4.88 2.3-8.17 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48Z" />
    </svg>
  );
}

function MailIcon() {
  return <svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="3" stroke="currentColor" strokeWidth="1.7"/><path d="m4 7 8 6 8-6" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round"/></svg>;
}

function LockIcon() {
  return <svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><rect x="4" y="10" width="16" height="11" rx="2.5" stroke="currentColor" strokeWidth="1.7"/><path d="M8 10V7a4 4 0 0 1 8 0v3" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round"/></svg>;
}

export default function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setLoading(true);

    try {
      await loginUser({ email, password });
      navigate(location.state?.from?.pathname || "/dashboard", { replace: true });
    } catch (err) {
      setError(err.message || "Unable to sign in. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  async function handleGoogleLogin() {
    setError("");
    setGoogleLoading(true);

    try {
      await loginWithGoogle();
    } catch (err) {
      setError(err.message || "Google sign-in could not be started.");
      setGoogleLoading(false);
    }
  }

  return (
    <AuthLayout
      variant="login"
      eyebrow="DIGITAL SAFETY FOR EVERYONE"
      headline="Your Digital Safety Companion"
      description="Build skills. Stay aware. Be secure."
    >
      <div className="aegis-form-heading">
        <span className="aegis-form-kicker">WELCOME TO AEGIS</span>
        <h2>Welcome Back</h2>
        <p>Sign in to continue your journey.</p>
      </div>

      {location.state?.message && (
        <p role="status" className="aegis-form-notice aegis-form-success">
          {location.state.message}
        </p>
      )}

      <button
        type="button"
        onClick={handleGoogleLogin}
        disabled={googleLoading || loading}
        className="aegis-google-action"
      >
        <GoogleIcon />
        <span>{googleLoading ? "Connecting to Google..." : "Continue with Google"}</span>
      </button>

      <div className="aegis-form-divider">
        <span /><p>OR CONTINUE WITH EMAIL</p><span />
      </div>

      <form onSubmit={handleSubmit} className="aegis-form">
        <div className="aegis-form-field">
          <label htmlFor="login-email">Email address</label>
          <div className="aegis-form-input">
            <MailIcon />
            <input
              id="login-email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="name@example.com"
            />
          </div>
        </div>

        <div className="aegis-form-field">
          <div className="aegis-form-label-row">
            <label htmlFor="login-password">Password</label>
            <Link to="/reset-password" state={{ email }}>Forgot password?</Link>
          </div>
          <div className="aegis-form-input">
            <LockIcon />
            <input
              id="login-password"
              type={showPassword ? "text" : "password"}
              required
              autoComplete="current-password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder="Enter your password"
            />
            <button
              type="button"
              className="aegis-password-toggle"
              onClick={() => setShowPassword((value) => !value)}
              aria-label={showPassword ? "Hide password" : "Show password"}
            >
              {showPassword ? "Hide" : "Show"}
            </button>
          </div>
        </div>

        {error && <p role="alert" className="aegis-form-notice aegis-form-error">{error}</p>}

        <button type="submit" disabled={loading || googleLoading} className="aegis-primary-action">
          {loading ? "Signing you in..." : "Sign In"}
          {!loading && <span aria-hidden="true">→</span>}
        </button>
      </form>

      <p className="aegis-form-switch">
        Don't have an account? <Link to="/register">Create account</Link>
      </p>
    </AuthLayout>
  );
}
