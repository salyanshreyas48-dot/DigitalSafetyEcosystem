import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  requestPasswordReset,
  updateUserPassword,
} from "../services/authService";
import { supabase, isPasswordRecoverySession } from "../services/supabase";
import AuthLayout from "../components/AuthLayout";

function MailIcon() {
  return <svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="3" stroke="currentColor" strokeWidth="1.7"/><path d="m4 7 8 6 8-6" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round"/></svg>;
}

function LockIcon() {
  return <svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><rect x="4" y="10" width="16" height="11" rx="2.5" stroke="currentColor" strokeWidth="1.7"/><path d="M8 10V7a4 4 0 0 1 8 0v3" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round"/></svg>;
}

export default function ResetPasswordPage() {
  const navigate = useNavigate();
  const location = useLocation();

  const [email, setEmail] = useState(location.state?.email || "");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [recoveryReady, setRecoveryReady] = useState(false);
  const [checkingSession, setCheckingSession] = useState(true);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    async function checkSession() {
      const { data, error: sessionError } = await supabase.auth.getSession();

      if (!active) return;

      if (sessionError) {
        setError("Unable to verify your recovery session. Please request a new link.");
      }

      setRecoveryReady(
        !sessionError &&
        Boolean(data.session) &&
        isPasswordRecoverySession()
      );
      setCheckingSession(false);
    }

    checkSession();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, session) => {
      if (!active) return;

      if (event === "PASSWORD_RECOVERY") {
        setRecoveryReady(Boolean(session));
        setCheckingSession(false);
        setError("");
      }

      if (event === "SIGNED_OUT") {
        setRecoveryReady(false);
      }
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, []);

  async function handleRequestReset(event) {
    event.preventDefault();
    setError("");
    setMessage("");
    setLoading(true);

    try {
      await requestPasswordReset(email);
      setMessage("If an account exists for this email, a password-reset link will arrive shortly. Please check your inbox.");
    } catch (err) {
      setError(err.message || "Unable to send the reset email. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  async function handleUpdatePassword(event) {
    event.preventDefault();
    setError("");
    setMessage("");

    if (password.length < 8) {
      setError("Your password must contain at least 8 characters.");
      return;
    }

    if (password !== confirmPassword) {
      setError("The passwords do not match.");
      return;
    }

    setLoading(true);

    try {
      await updateUserPassword(password);
      await supabase.auth.signOut();
      navigate("/login", {
        replace: true,
        state: { message: "Your password has been updated. Please sign in." },
      });
    } catch (err) {
      setError(err.message || "Unable to update your password. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  if (checkingSession) {
    return (
      <main className="aegis-auth aegis-auth-loading">
        <div className="aegis-auth-loading-panel">
          <span className="aegis-loading-spinner" />
          <p>Preparing secure password recovery...</p>
        </div>
      </main>
    );
  }

  return (
    <AuthLayout
      variant="reset"
      eyebrow="ACCOUNT SECURITY"
      headline={recoveryReady ? "A New Secure Beginning" : "Reset Your Password"}
      description={
        recoveryReady
          ? "Choose a new password to secure your Aegis account."
          : "A new beginning, more secure you."
      }
      securityArtwork
    >
      <div className="aegis-form-heading">
        <span className="aegis-form-kicker">
          {recoveryReady ? "SECURE YOUR ACCOUNT" : "ACCOUNT RECOVERY"}
        </span>
        <h2>{recoveryReady ? "Set New Password" : "Reset Password"}</h2>
        <p>
          {recoveryReady
            ? "Create a strong new password for your account."
            : "Enter your email and we'll send you a reset link."}
        </p>
      </div>

      {recoveryReady ? (
        <form onSubmit={handleUpdatePassword} className="aegis-form">
          <div className="aegis-form-field">
            <label htmlFor="new-password">New password</label>
            <div className="aegis-form-input">
              <LockIcon />
              <input
                id="new-password"
                type={showPassword ? "text" : "password"}
                autoComplete="new-password"
                minLength={8}
                required
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                placeholder="At least 8 characters"
              />
              <button type="button" className="aegis-password-toggle" onClick={() => setShowPassword((value) => !value)}>
                {showPassword ? "Hide" : "Show"}
              </button>
            </div>
          </div>

          <div className="aegis-form-field">
            <label htmlFor="confirm-password">Confirm new password</label>
            <div className="aegis-form-input">
              <LockIcon />
              <input
                id="confirm-password"
                type={showPassword ? "text" : "password"}
                autoComplete="new-password"
                minLength={8}
                required
                value={confirmPassword}
                onChange={(event) => setConfirmPassword(event.target.value)}
                placeholder="Enter your new password again"
              />
            </div>
          </div>

          {error && <p role="alert" className="aegis-form-notice aegis-form-error">{error}</p>}

          <button type="submit" disabled={loading} className="aegis-primary-action">
            {loading ? "Updating password..." : "Update Password"}
            {!loading && <span aria-hidden="true">→</span>}
          </button>
        </form>
      ) : (
        <form onSubmit={handleRequestReset} className="aegis-form">
          <div className="aegis-form-field">
            <label htmlFor="reset-email">Email address</label>
            <div className="aegis-form-input">
              <MailIcon />
              <input
                id="reset-email"
                type="email"
                autoComplete="email"
                required
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="name@example.com"
              />
            </div>
          </div>

          {error && <p role="alert" className="aegis-form-notice aegis-form-error">{error}</p>}
          {message && <p role="status" className="aegis-form-notice aegis-form-success">{message}</p>}

          <button type="submit" disabled={loading} className="aegis-primary-action">
            {loading ? "Sending reset link..." : "Send Reset Link"}
            {!loading && <span aria-hidden="true">→</span>}
          </button>
        </form>
      )}

      <p className="aegis-form-switch">
        Remember your password? <Link to="/login">Back to Sign In</Link>
      </p>
    </AuthLayout>
  );
}
