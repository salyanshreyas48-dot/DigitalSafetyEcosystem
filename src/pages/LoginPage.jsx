import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { loginUser } from "../services/authService";

export default function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setLoading(true);

    try {
      await loginUser({ email, password });
      const destination = location.state?.from?.pathname || "/dashboard";
      navigate(destination, { replace: true });
    } catch (err) {
      setError(err.message || "Unable to sign in. Please try again.");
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
            Your digital safety journey
          </p>
          <h1 className="mt-5 text-5xl font-semibold leading-tight">
            Build confidence in a connected world.
          </h1>
          <p className="mt-6 text-lg leading-relaxed text-white/75">
            Understand online threats, develop safer digital habits and learn
            how to recognize suspicious messages.
          </p>
        </div>

        <p className="text-sm text-white/60">Digital awareness for everyone.</p>
      </section>

      <section className="flex items-center justify-center px-6 py-12">
        <div className="w-full max-w-md">
          <Link to="/" className="text-sm text-[#237D78] hover:underline">
            ← Back
          </Link>

          <h2 className="mt-8 text-3xl font-semibold text-[#26383A]">
            Welcome back
          </h2>
          <p className="mt-2 text-[#64748b]">
            Sign in to continue your learning journey.
          </p>

          <form onSubmit={handleSubmit} className="mt-8 space-y-5">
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
                htmlFor="password"
                className="mb-2 block text-sm font-medium text-[#26383A]"
              >
                Password
              </label>
              <input
                id="password"
                type="password"
                required
                autoComplete="current-password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                placeholder="Enter your password"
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

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-lg bg-[#123F46] px-4 py-3 font-medium text-white transition hover:bg-[#237D78] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? "Signing in..." : "Sign in"}
            </button>
          </form>

          <p className="mt-7 text-center text-sm text-[#64748b]">
            Don't have an account?{" "}
            <Link
              to="/register"
              className="font-semibold text-[#237D78] hover:underline"
            >
              Create account
            </Link>
          </p>
        </div>
      </section>
    </main>
  );
}
