import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { registerUser } from "../services/authService";
import AuthLayout from "../components/AuthLayout";

function UserIcon() {
  return <svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="12" cy="8" r="4" stroke="currentColor" strokeWidth="1.7"/><path d="M4 21c0-4.2 3.2-7 8-7s8 2.8 8 7" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round"/></svg>;
}

function MailIcon() {
  return <svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="3" stroke="currentColor" strokeWidth="1.7"/><path d="m4 7 8 6 8-6" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round"/></svg>;
}

function LockIcon() {
  return <svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><rect x="4" y="10" width="16" height="11" rx="2.5" stroke="currentColor" strokeWidth="1.7"/><path d="M8 10V7a4 4 0 0 1 8 0v3" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round"/></svg>;
}

export default function RegisterPage() {
  const navigate = useNavigate();
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [age, setAge] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event) {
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
      const data = await registerUser({ username, email, password, age });

      if (data.session) {
        navigate("/dashboard", { replace: true });
      } else {
        setMessage("Account created. Please check your email for a confirmation link before signing in.");
      }
    } catch (err) {
      setError(err.message || "Unable to create your account. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthLayout
      variant="register"
      eyebrow="YOUR SAFER DIGITAL FUTURE STARTS HERE"
      headline="Join Aegis"
      description="Take control of your digital future."
      highlights={["Learn cybersecurity", "Take challenges", "Track your progress"]}
    >
      <div className="aegis-form-heading">
        <span className="aegis-form-kicker">CREATE YOUR ACCOUNT</span>
        <h2>Create Account</h2>
        <p>Start your secure learning journey.</p>
      </div>

      <form onSubmit={handleSubmit} className="aegis-form">
        <div className="aegis-form-field">
          <label htmlFor="register-name">Full name</label>
          <div className="aegis-form-input">
            <UserIcon />
            <input
              id="register-name"
              type="text"
              required
              maxLength={50}
              autoComplete="name"
              value={username}
              onChange={(event) => setUsername(event.target.value)}
              placeholder="Your full name"
            />
          </div>
        </div>

        <div className="aegis-form-field">
          <label htmlFor="register-email">Email address</label>
          <div className="aegis-form-input">
            <MailIcon />
            <input
              id="register-email"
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
          <label htmlFor="register-age">Age</label>
          <div className="aegis-form-input">
            <UserIcon />
            <input
              id="register-age"
              type="number"
              min="13"
              max="120"
              required
              value={age}
              onChange={(event) => setAge(event.target.value)}
              placeholder="Your age"
            />
          </div>
        </div>

        <div className="aegis-form-field">
          <label htmlFor="register-password">Password</label>
          <div className="aegis-form-input">
            <LockIcon />
            <input
              id="register-password"
              type={showPassword ? "text" : "password"}
              required
              minLength={8}
              autoComplete="new-password"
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
          <label htmlFor="register-confirm">Confirm password</label>
          <div className="aegis-form-input">
            <LockIcon />
            <input
              id="register-confirm"
              type={showPassword ? "text" : "password"}
              required
              minLength={8}
              autoComplete="new-password"
              value={confirmPassword}
              onChange={(event) => setConfirmPassword(event.target.value)}
              placeholder="Enter password again"
            />
          </div>
        </div>

        <p className="aegis-form-notice" style={{ margin: 0, color: "#71849c" }}>
          Your learning category will be assigned automatically based on your age.
        </p>

        {error && <p role="alert" className="aegis-form-notice aegis-form-error">{error}</p>}
        {message && <p role="status" className="aegis-form-notice aegis-form-success">{message}</p>}

        <button type="submit" disabled={loading} className="aegis-primary-action">
          {loading ? "Creating account..." : "Create Account"}
          {!loading && <span aria-hidden="true">→</span>}
        </button>
      </form>

      <p className="aegis-form-switch">
        Already have an account? <Link to="/login">Sign in</Link>
      </p>
    </AuthLayout>
  );
}
