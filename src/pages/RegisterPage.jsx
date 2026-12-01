import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { registerUser } from "../services/authService";

export default function RegisterPage() {
  const navigate = useNavigate();

  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [age, setAge] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setMessage("");
    setLoading(true);

    try {
      const data = await registerUser({ username, email, password, age });

      if (data.session) {
        navigate("/dashboard", { replace: true });
      } else {
        setMessage(
          "Account created. Please check your email for a confirmation link before signing in.",
        );
      }
    } catch (err) {
      setError(
        err.message || "Unable to create your account. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen grid lg:grid-cols-2 bg-[#F5F5EF]">
      <section className="hidden lg:flex flex-col justify-between p-12 bg-[#123F46] text-white">
        <div>
          <p className="text-2xl font-bold tracking-tight">DigitalSafety</p>
          <p className="mt-2 text-sm text-white/70">
            Learn. Recognize. Stay safe.
          </p>
        </div>

        <div className="max-w-lg">
          <p className="text-sm uppercase tracking-[0.2em] text-[#E6AD58]">
            Start learning today
          </p>
          <h1 className="mt-5 text-5xl font-semibold leading-tight">
            Make safer digital decisions every day.
          </h1>
          <p className="mt-6 text-lg leading-relaxed text-white/75">
            Your learning experience adapts to your age group, helping you
            understand digital safety at a suitable level.
          </p>
        </div>

        <p className="text-sm text-white/60">Digital awareness for everyone.</p>
      </section>

      <section className="flex items-center justify-center px-6 py-12">
        <div className="w-full max-w-md">
          <Link to="/login" className="text-sm text-[#237D78] hover:underline">
            ← Back to login
          </Link>

          <h2 className="mt-8 text-3xl font-semibold text-[#26383A]">
            Create your account
          </h2>
          <p className="mt-2 text-[#64748b]">
            Join the digital safety learning community.
          </p>

          <form onSubmit={handleSubmit} className="mt-8 space-y-4">
            <div>
              <label
                htmlFor="username"
                className="mb-2 block text-sm font-medium text-[#26383A]"
              >
                Username
              </label>
              <input
                id="username"
                type="text"
                required
                maxLength={50}
                autoComplete="username"
                value={username}
                onChange={(event) => setUsername(event.target.value)}
                placeholder="Enter your username"
                className="w-full rounded-lg border border-[#d5dedb] bg-white px-4 py-3 outline-none focus:border-[#237D78] focus:ring-2 focus:ring-[#237D78]/15"
              />
            </div>

            <div>
              <label
                htmlFor="email"
                className="mb-2 block text-sm font-medium text-[#26383A]"
              >
                Email address
              </label>
              <input
                id="email"
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="you@example.com"
                className="w-full rounded-lg border border-[#d5dedb] bg-white px-4 py-3 outline-none focus:border-[#237D78] focus:ring-2 focus:ring-[#237D78]/15"
              />
            </div>

            <div>
              <label
                htmlFor="age"
                className="mb-2 block text-sm font-medium text-[#26383A]"
              >
                Age
              </label>
              <input
                id="age"
                type="number"
                min="13"
                max="120"
                required
                value={age}
                onChange={(event) => setAge(event.target.value)}
                placeholder="Enter your age"
                className="w-full rounded-lg border border-[#d5dedb] bg-white px-4 py-3 outline-none focus:border-[#237D78] focus:ring-2 focus:ring-[#237D78]/15"
              />
              <p className="mt-2 text-xs text-[#64748b]">
                Your learning category will be assigned automatically.
              </p>
            </div>

            <div>
              <label
                htmlFor="password"
                className="mb-2 block text-sm font-medium text-[#26383A]"
              >
                Password
              </label>
              <input
                id="password"
                type="password"
                required
                minLength={8}
                autoComplete="new-password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                placeholder="At least 8 characters"
                className="w-full rounded-lg border border-[#d5dedb] bg-white px-4 py-3 outline-none focus:border-[#237D78] focus:ring-2 focus:ring-[#237D78]/15"
              />
            </div>

            {error && (
              <p
                role="alert"
                className="rounded-lg bg-red-50 p-3 text-sm text-red-700"
              >
                {error}
              </p>
            )}

            {message && (
              <p
                role="status"
                className="rounded-lg bg-green-50 p-3 text-sm text-green-800"
              >
                {message}
              </p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-lg bg-[#123F46] px-4 py-3 font-medium text-white transition hover:bg-[#237D78] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? "Creating account..." : "Create account"}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-[#64748b]">
            Already registered?{" "}
            <Link
              to="/login"
              className="font-semibold text-[#237D78] hover:underline"
            >
              Sign in
            </Link>
          </p>
        </div>
      </section>
    </main>
  );
}
