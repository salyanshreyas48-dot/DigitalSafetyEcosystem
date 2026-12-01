import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { getUserProfile, logoutUser } from "../services/authService";
import { getGamificationStats } from "../services/gamificationService";

const quickLinks = [
  {
    title: "Learning Centre",
    description: "Explore lessons about online scams and digital safety.",
    path: "/learning-centre",
    label: "Explore lessons",
  },
  {
    title: "Daily Challenges",
    description: "Test your understanding through interactive activities.",
    path: "/challenges",
    label: "View challenges",
  },
  {
    title: "SMS Analyzer",
    description: "Analyze suspicious text messages using our ML model.",
    path: "/message-analyzer",
    label: "Analyze a message",
  },
  {
    title: "AI Learning Assistant",
    description: "Get help understanding digital safety concepts.",
    path: "/ai-assistant",
    label: "Ask a question",
  },
];

export default function DashboardPage() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [profile, setProfile] = useState(null);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [loggingOut, setLoggingOut] = useState(false);

  useEffect(() => {
    let active = true;

    async function loadDashboard() {
      try {
        if (!user) return;

        const [profileData, statsData] = await Promise.all([
          getUserProfile(user.id),
          getGamificationStats(),
        ]);

        if (active) {
          setProfile(profileData);
          setStats(statsData);
        }
      } catch (err) {
        if (active) {
          setError("Unable to load your dashboard. Please refresh the page.");
          console.error("Dashboard loading failed:", err);
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    loadDashboard();

    return () => {
      active = false;
    };
  }, [user]);

  async function handleLogout() {
    setLoggingOut(true);

    try {
      await logoutUser();
      navigate("/login", { replace: true });
    } catch (err) {
      setError(err.message || "Unable to log out.");
      setLoggingOut(false);
    }
  }

  if (loading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <p className="text-[#64748b]">Loading your dashboard...</p>
      </div>
    );
  }

  if (error && !profile) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center px-6">
        <div className="max-w-md text-center">
          <p role="alert" className="text-red-700">
            {error}
          </p>
          <button
            onClick={() => window.location.reload()}
            className="mt-4 rounded-lg bg-[#123F46] px-5 py-3 text-white"
          >
            Try again
          </button>
        </div>
      </div>
    );
  }

  const activityLabels = [
    { key: "lesson", label: "Lessons" },
    { key: "daily_challenge", label: "Daily challenges" },
    { key: "weekly_assessment", label: "Weekly assessments" },
    { key: "achievement_rewards", label: "Achievement rewards" },
  ];

  return (
    <div className="space-y-10">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-sm font-medium tracking-wide text-[#237D78]">
            DIGITAL SAFETY LEARNING PLATFORM
          </p>
          <h1 className="mt-2 text-3xl font-semibold text-[#26383A]">
            Your Dashboard
          </h1>
          <p className="mt-2 text-sm text-[#64748b]">
            Your personal space to learn and practice digital safety.
          </p>
        </div>

        <button
          onClick={handleLogout}
          disabled={loggingOut}
          className="rounded-lg border border-[#d5dedb] px-4 py-2.5 text-sm font-medium text-[#26383A] transition hover:bg-white disabled:opacity-60"
        >
          {loggingOut ? "Signing out..." : "Sign out"}
        </button>
      </header>

      <section className="grid gap-8 rounded-2xl bg-[#123F46] p-7 text-white sm:p-9 lg:grid-cols-[1fr_auto] lg:items-center">
        <div className="max-w-2xl">
          <p className="text-sm font-medium text-white/65">Welcome back,</p>
          <h2 className="mt-2 text-3xl font-semibold sm:text-4xl">
            {profile?.username || "Learner"}
          </h2>
          <p className="mt-4 max-w-xl text-sm leading-7 text-white/75 sm:text-base">
            Continue building your digital safety knowledge. Explore lessons,
            practice identifying online threats and develop safer digital
            habits.
          </p>
        </div>

        <div className="flex flex-wrap gap-3 lg:flex-col lg:items-start lg:border-l lg:border-white/20 lg:pl-8">
          <div className="rounded-lg bg-white/10 px-5 py-3">
            <p className="text-xs text-white/60">Learning category</p>
            <p className="mt-1 font-semibold">{profile?.category}</p>
          </div>
          <div className="rounded-lg bg-white/10 px-5 py-3">
            <p className="text-xs text-white/60">Age</p>
            <p className="mt-1 font-semibold">{profile?.age} years</p>
          </div>
        </div>
      </section>

      {/* Gamification overview */}
      <section>
        <div>
          <h2 className="text-xl font-semibold text-[#26383A]">
            Your learning achievements
          </h2>
          <p className="mt-2 text-sm text-[#64748b]">
            Keep learning, earn points and build consistent habits.
          </p>
        </div>

        <div className="mt-6 grid gap-4 sm:grid-cols-3">
          <article className="rounded-xl border border-[#dce4df] bg-white p-6">
            <p className="text-sm text-[#64748b]">Total points</p>
            <p className="mt-2 text-3xl font-semibold text-[#123F46]">
              {stats?.totalPoints ?? 0}
            </p>
            <p className="mt-2 text-xs text-[#64748b]">
              Earned through learning activities
            </p>
          </article>

          <article className="rounded-xl border border-[#dce4df] bg-white p-6">
            <p className="text-sm text-[#64748b]">Current streak</p>
            <p className="mt-2 text-3xl font-semibold text-[#123F46]">
              {stats?.currentStreak ?? 0} days
            </p>
            <p className="mt-2 text-xs text-[#64748b]">
              Consecutive active learning days
            </p>
          </article>

          <article className="rounded-xl border border-[#dce4df] bg-white p-6">
            <p className="text-sm text-[#64748b]">Longest streak</p>
            <p className="mt-2 text-3xl font-semibold text-[#123F46]">
              {stats?.longestStreak ?? 0} days
            </p>
            <p className="mt-2 text-xs text-[#64748b]">Your personal best</p>
          </article>
        </div>
      </section>

      {/* Points breakdown */}
      <section className="rounded-xl border border-[#dce4df] bg-white p-6 sm:p-8">
        <h2 className="text-lg font-semibold text-[#26383A]">
          Points breakdown
        </h2>

        <div className="mt-5 divide-y divide-[#edf0ed]">
          {activityLabels.map((activity) => (
            <div
              key={activity.key}
              className="flex items-center justify-between gap-4 py-4"
            >
              <span className="text-sm text-[#64748b]">{activity.label}</span>
              <span className="font-semibold text-[#26383A]">
                {stats?.breakdown?.[activity.key] ?? 0} pts
              </span>
            </div>
          ))}
        </div>
      </section>

      {/* Learning space */}
      <section>
        <div>
          <h2 className="text-xl font-semibold text-[#26383A]">
            Your learning space
          </h2>
          <p className="mt-2 text-sm text-[#64748b]">
            Choose an area to continue exploring digital safety.
          </p>
        </div>

        <div className="mt-6 grid gap-5 sm:grid-cols-2">
          {quickLinks.map((item) => (
            <article
              key={item.path}
              className="flex h-full min-h-[190px] flex-col rounded-xl border border-[#dce4df] bg-white p-6 transition duration-200 hover:-translate-y-1 hover:border-[#237D78] hover:shadow-sm"
            >
              <div>
                <h3 className="text-lg font-semibold text-[#26383A]">
                  {item.title}
                </h3>
                <p className="mt-3 text-sm leading-6 text-[#64748b]">
                  {item.description}
                </p>
              </div>
              <Link
                to={item.path}
                className="mt-auto inline-flex w-fit pt-6 text-sm font-semibold text-[#237D78] hover:underline"
              >
                {item.label} →
              </Link>
            </article>
          ))}
        </div>
      </section>

      {error && (
        <p role="alert" className="text-sm text-red-700">
          {error}
        </p>
      )}
    </div>
  );
}
