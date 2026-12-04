import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { getUserProfile, logoutUser } from "../services/authService";
import { getGamificationStats } from "../services/gamificationService";
import { images } from "../assets/images";

const quickLinks = [
  {
    number: "01",
    category: "LEARN",
    title: "Learning Centre",
    description:
      "Build your knowledge with practical lessons on scams, privacy and online safety.",
    path: "/learning-centre",
    label: "Explore lessons",
    icon: "↗",
    accent: "bg-[#E8F1EC]",
  },
  {
    number: "02",
    category: "PRACTICE",
    title: "Daily Challenges",
    description:
      "Put your knowledge to the test with interactive digital safety scenarios.",
    path: "/challenges",
    label: "Take a challenge",
    icon: "✳",
    accent: "bg-[#F8EFE0]",
  },
  {
    number: "03",
    category: "PROTECT",
    title: "SMS Scam Analyzer",
    description:
      "Check suspicious messages using our machine-learning classification model.",
    path: "/message-analyzer",
    label: "Analyze a message",
    icon: "⌕",
    accent: "bg-[#E9EFF7]",
  },
  {
    number: "04",
    category: "ASSIST",
    title: "Cyber Safety Assistant",
    description:
      "Explore digital safety questions and get guidance on suspicious situations.",
    path: "/ai-assistant",
    label: "Open assistant",
    icon: "✧",
    accent: "bg-[#F1EAF5]",
  },
];

const activityLabels = [
  { key: "lesson", label: "Lessons", color: "bg-[#237D78]" },
  { key: "daily_challenge", label: "Daily challenges", color: "bg-[#D49A45]" },
  {
    key: "weekly_assessment",
    label: "Weekly assessments",
    color: "bg-[#7189B1]",
  },
  {
    key: "achievement_rewards",
    label: "Achievement rewards",
    color: "bg-[#9A7BB1]",
  },
];

function StatCard({ label, value, detail, symbol }) {
  return (
    <article className="rounded-2xl border border-[#E3E9E5] bg-white p-5 transition hover:-translate-y-1 hover:shadow-md sm:p-6">
      <div className="flex items-start justify-between">
        <p className="text-sm font-medium text-[#687A78]">{label}</p>
        <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#EDF4F0] text-lg text-[#237D78]">
          {symbol}
        </span>
      </div>
      <p className="mt-5 text-3xl font-semibold tracking-tight text-[#123F46] sm:text-4xl">
        {value}
      </p>
      <p className="mt-2 text-xs text-[#83918E]">{detail}</p>
    </article>
  );
}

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
      <div className="flex min-h-[55vh] items-center justify-center">
        <div className="text-center">
          <div className="mx-auto h-9 w-9 animate-spin rounded-full border-4 border-[#DCE9E3] border-t-[#237D78]" />
          <p className="mt-4 text-sm text-[#687A78]">
            Preparing your learning space...
          </p>
        </div>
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
            className="mt-4 rounded-xl bg-[#123F46] px-5 py-3 text-white"
          >
            Try again
          </button>
        </div>
      </div>
    );
  }

  const breakdown = stats?.breakdown || {};
  const totalBreakdown = activityLabels.reduce(
    (total, item) => total + (Number(breakdown[item.key]) || 0),
    0,
  );

  return (
    <div className="mx-auto max-w-[1400px] space-y-9 pb-8">
      {/* Page heading */}
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs font-bold tracking-[0.18em] text-[#237D78]">
            YOUR PERSONAL LEARNING SPACE
          </p>
          <h1 className="mt-2 text-2xl font-semibold tracking-tight text-[#26383A] sm:text-3xl">
            Dashboard
          </h1>
          <p className="mt-1 text-sm text-[#82908D]">
            Your progress towards becoming safer online.
          </p>
        </div>

        <button
          onClick={handleLogout}
          disabled={loggingOut}
          className="rounded-xl border border-[#DCE4DF] bg-white px-4 py-2.5 text-sm font-semibold text-[#52635F] transition hover:border-[#123F46] hover:text-[#123F46] disabled:opacity-60"
        >
          {loggingOut ? "Signing out..." : "Sign out ↗"}
        </button>
      </header>

      {/* Welcome hero */}
      <section className="relative isolate overflow-hidden rounded-[24px] bg-[#123F46] px-6 py-8 text-white sm:px-9 sm:py-10 lg:px-12">
        <img
          src={images.cybersecurityLock}
          alt=""
          aria-hidden="true"
          className="absolute inset-0 h-full w-full object-cover object-center opacity-55"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#123F46] via-[#123F46]/90 to-[#123F46]/55" />
        <div className="pointer-events-none absolute -right-20 -top-28 -z-10 h-80 w-80 rounded-full border border-white/10" />
        <div className="pointer-events-none absolute -right-4 -top-12 -z-10 h-60 w-60 rounded-full border border-white/10" />
        <div className="pointer-events-none absolute -bottom-28 right-1/4 -z-10 h-64 w-64 rounded-full bg-[#237D78]/30 blur-3xl" />

        <div className="relative z-10 grid gap-9 lg:grid-cols-[1fr_auto] lg:items-end">
          <div className="max-w-2xl">
            <p className="text-sm font-medium text-[#B7D6CC]">WELCOME BACK</p>
            <h2 className="mt-3 text-3xl font-semibold leading-tight tracking-tight sm:text-4xl lg:text-5xl">
              Stay aware.
              <br />
              Stay protected, {profile?.username || "Learner"}.
            </h2>
            <p className="mt-5 max-w-xl text-sm leading-7 text-white/70 sm:text-base">
              Every lesson you complete and every challenge you solve helps you
              make smarter decisions in the digital world.
            </p>

            <Link
              to="/learning-centre"
              className="mt-7 inline-flex items-center gap-3 rounded-xl bg-[#F5F5EF] px-5 py-3.5 text-sm font-bold text-[#123F46] transition hover:bg-white"
            >
              Continue learning <span>→</span>
            </Link>
          </div>

          <div className="grid grid-cols-2 gap-3 lg:w-64 lg:grid-cols-1">
            <div className="rounded-2xl border border-white/15 bg-white/[0.08] p-4 backdrop-blur-sm">
              <p className="text-xs text-white/60">YOUR CATEGORY</p>
              <p className="mt-2 text-lg font-semibold">
                {profile?.category || "Learner"}
              </p>
            </div>
            <div className="rounded-2xl border border-white/15 bg-white/[0.08] p-4 backdrop-blur-sm">
              <p className="text-xs text-white/60">TOTAL POINTS</p>
              <p className="mt-2 text-2xl font-semibold tabular-nums">
                {stats?.totalPoints ?? 0}
                <span className="ml-1 text-sm font-medium text-white/60">
                  pts
                </span>
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section>
        <div className="mb-5 flex items-end justify-between gap-4">
          <div>
            <p className="text-xs font-bold tracking-[0.15em] text-[#237D78]">
              YOUR ACTIVITY
            </p>
            <h2 className="mt-1 text-xl font-semibold text-[#26383A]">
              Learning at a glance
            </h2>
          </div>
          <Link
            to="/progress"
            className="text-sm font-semibold text-[#237D78] hover:underline"
          >
            View progress →
          </Link>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          <StatCard
            label="Total points"
            value={stats?.totalPoints ?? 0}
            detail="Earned from your activities"
            symbol="✦"
          />
          <StatCard
            label="Current streak"
            value={`${stats?.currentStreak ?? 0} days`}
            detail="Your consecutive learning days"
            symbol="↗"
          />
          <StatCard
            label="Longest streak"
            value={`${stats?.longestStreak ?? 0} days`}
            detail="Your personal best"
            symbol="⌑"
          />
        </div>
      </section>

      {/* Points breakdown */}
      <section className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
        <div className="rounded-2xl border border-[#E3E9E5] bg-white p-6 sm:p-7">
          <div>
            <p className="text-xs font-bold tracking-[0.15em] text-[#237D78]">
              YOUR REWARDS
            </p>
            <h2 className="mt-1 text-xl font-semibold text-[#26383A]">
              Where your points come from
            </h2>
            <p className="mt-2 text-sm text-[#82908D]">
              A breakdown of points earned across your learning activities.
            </p>
          </div>

          <div className="mt-7 space-y-5">
            {activityLabels.map((item) => {
              const points = Number(breakdown[item.key]) || 0;
              const percentage =
                totalBreakdown > 0 ? (points / totalBreakdown) * 100 : 0;

              return (
                <div key={item.key}>
                  <div className="mb-2 flex items-center justify-between gap-3">
                    <span className="text-sm font-medium text-[#52635F]">
                      {item.label}
                    </span>
                    <span className="text-sm font-semibold tabular-nums text-[#26383A]">
                      {points} pts
                    </span>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-[#EDF1EE]">
                    <div
                      className={`h-full rounded-full ${item.color} transition-all duration-700`}
                      style={{ width: `${percentage}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="flex flex-col justify-between rounded-2xl border border-[#DCE8E1] bg-[#EDF4F0] p-6 sm:p-7">
          <div>
            <span className="inline-flex rounded-lg bg-white px-3 py-1.5 text-xs font-bold tracking-wide text-[#237D78]">
              KEEP GOING
            </span>
            <h2 className="mt-5 text-2xl font-semibold leading-snug text-[#123F46]">
              Small steps make a safer digital future.
            </h2>
            <p className="mt-3 text-sm leading-7 text-[#657A73]">
              Learn something new, test your understanding and make digital
              safety part of your everyday habits.
            </p>
          </div>
          <Link
            to="/challenges"
            className="mt-7 inline-flex w-fit items-center gap-2 text-sm font-bold text-[#237D78] hover:underline"
          >
            Try today's challenge <span>→</span>
          </Link>
        </div>
      </section>

      {/* Learning spaces */}
      <section>
        <div className="mb-5">
          <p className="text-xs font-bold tracking-[0.15em] text-[#237D78]">
            EXPLORE THE PLATFORM
          </p>
          <h2 className="mt-1 text-xl font-semibold text-[#26383A]">
            Your learning spaces
          </h2>
          <p className="mt-2 text-sm text-[#82908D]">
            Choose how you want to strengthen your digital safety knowledge.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          {quickLinks.map((item) => (
            <article
              key={item.path}
              className="group flex min-h-[230px] flex-col rounded-2xl border border-[#E3E9E5] bg-white p-6 transition duration-200 hover:-translate-y-1 hover:border-[#A8C8BC] hover:shadow-lg hover:shadow-[#123F46]/[0.05] sm:p-7"
            >
              <div className="flex items-start justify-between">
                <span
                  className={`flex h-12 w-12 items-center justify-center rounded-2xl ${item.accent} text-2xl text-[#123F46]`}
                >
                  {item.icon}
                </span>
                <span className="text-xs font-bold tracking-widest text-[#A1AEAA]">
                  {item.number}
                </span>
              </div>

              <p className="mt-6 text-[10px] font-bold tracking-[0.17em] text-[#237D78]">
                {item.category}
              </p>
              <h3 className="mt-1 text-lg font-semibold text-[#26383A]">
                {item.title}
              </h3>
              <p className="mt-2 max-w-md text-sm leading-6 text-[#788783]">
                {item.description}
              </p>

              <Link
                to={item.path}
                className="mt-auto inline-flex w-fit items-center gap-2 pt-6 text-sm font-bold text-[#237D78] transition group-hover:gap-3"
              >
                {item.label} <span>→</span>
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
