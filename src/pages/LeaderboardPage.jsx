import { images } from "../assets/images";
import PhotoSectionBanner from "../components/PhotoSectionBanner";
import { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";
import {
  getLeaderboard,
  getLeaderboardSettings,
  updateLeaderboardSettings,
} from "../services/leaderboardService";

const categories = [
  { value: "", label: "All categories" },
  { value: "Student", label: "Students" },
  { value: "General User", label: "General Users" },
  { value: "Senior Citizen", label: "Senior Citizens" },
];

export default function LeaderboardPage() {
  const { user } = useAuth();

  const [period, setPeriod] = useState("weekly");
  const [category, setCategory] = useState("");
  const [rankings, setRankings] = useState([]);
  const [settings, setSettings] = useState({
    display_name: "",
    is_public: false,
  });
  const [displayName, setDisplayName] = useState("");
  const [isPublic, setIsPublic] = useState(false);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    let active = true;

    async function loadSettings() {
      try {
        const data = await getLeaderboardSettings(user.id);

        if (active) {
          setSettings(data);
          setDisplayName(data.display_name);
          setIsPublic(data.is_public);
        }
      } catch (err) {
        console.error("Leaderboard settings failed:", err);

        if (active) {
          setError("Unable to load your leaderboard settings.");
        }
      }
    }

    if (user) loadSettings();

    return () => {
      active = false;
    };
  }, [user]);

  useEffect(() => {
    let active = true;

    async function loadRankings() {
      setLoading(true);
      setError("");

      try {
        const data = await getLeaderboard(period, category || null);

        if (active) setRankings(data);
      } catch (err) {
        console.error("Leaderboard loading failed:", err);

        if (active) {
          setError("Unable to load leaderboard rankings.");
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    if (user) loadRankings();

    return () => {
      active = false;
    };
  }, [user, period, category, isPublic]);

  async function handleSaveSettings(event) {
    event.preventDefault();

    setSaving(true);
    setError("");
    setMessage("");

    try {
      const updated = await updateLeaderboardSettings(user.id, {
        displayName,
        isPublic,
      });

      setSettings(updated);
      setDisplayName(updated.display_name);
      setIsPublic(updated.is_public);
      setMessage("Your leaderboard preferences have been saved.");
    } catch (err) {
      setError(err.message || "Unable to save your preferences.");
    } finally {
      setSaving(false);
    }
  }

  const currentUser = rankings.find((entry) => entry.is_current_user);

  return (
    <div className="space-y-8">
      {/* Page heading */}
      <header>
        <p className="text-sm font-medium tracking-wide text-[#237D78]">
          LEARN AND GROW TOGETHER
        </p>

        <h1 className="mt-2 text-3xl font-semibold text-[#26383A]">
          Leaderboard
        </h1>

        <p className="mt-2 text-sm text-[#64748b]">
          Recognising consistent learning and digital safety knowledge.
        </p>
      </header>

      <PhotoSectionBanner
        image={images.seniorCouple}
        eyebrow="LEARN AND GROW TOGETHER"
        title="Every step forward is worth celebrating."
        description="Recognise learning consistency while staying in control of your leaderboard privacy."
      />

      {/* Privacy settings */}
      <section className="rounded-xl border border-[#dce4df] bg-white p-6 sm:p-8">
        <div>
          <h2 className="text-lg font-semibold text-[#26383A]">
            Your leaderboard preferences
          </h2>

          <p className="mt-2 text-sm leading-6 text-[#64748b]">
            Participation is optional. When enabled, your display name, learning
            category and points are visible to other learners. Your email
            address is never displayed.
          </p>
        </div>

        <form onSubmit={handleSaveSettings} className="mt-6 space-y-5">
          <div>
            <label
              htmlFor="leaderboard-name"
              className="mb-2 block text-sm font-medium text-[#26383A]"
            >
              Public display name
            </label>

            <input
              id="leaderboard-name"
              type="text"
              minLength={2}
              maxLength={24}
              required
              value={displayName}
              onChange={(event) => setDisplayName(event.target.value)}
              className="w-full max-w-md rounded-lg border border-[#d5dedb] px-4 py-3 text-sm outline-none focus:border-[#237D78]"
              placeholder="Enter a display name"
            />
          </div>

          <label className="flex items-start gap-3">
            <input
              type="checkbox"
              checked={isPublic}
              onChange={(event) => setIsPublic(event.target.checked)}
              className="mt-1 h-4 w-4 accent-[#237D78]"
            />

            <span>
              <span className="block text-sm font-medium text-[#26383A]">
                Participate in the leaderboard
              </span>

              <span className="mt-1 block text-xs leading-5 text-[#64748b]">
                Allow other learners to see your display name, category and
                leaderboard points.
              </span>
            </span>
          </label>

          <button
            type="submit"
            disabled={saving}
            className="rounded-lg bg-[#123F46] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#19545b] disabled:opacity-60"
          >
            {saving ? "Saving..." : "Save preferences"}
          </button>
        </form>

        {message && (
          <p role="status" className="mt-4 text-sm text-[#237D78]">
            {message}
          </p>
        )}

        {error && (
          <p role="alert" className="mt-4 text-sm text-red-700">
            {error}
          </p>
        )}
      </section>

      {/* Rankings */}
      <section className="rounded-xl border border-[#dce4df] bg-white p-6 sm:p-8">
        <div>
          <h2 className="text-xl font-semibold text-[#26383A]">
            Learner rankings
          </h2>

          <p className="mt-2 text-sm text-[#64748b]">
            Compare learning points with participating learners.
          </p>
        </div>

        {/* Period selection */}
        <div className="mt-6 flex flex-wrap gap-2">
          <button
            onClick={() => setPeriod("weekly")}
            className={`rounded-lg px-4 py-2.5 text-sm font-medium ${
              period === "weekly"
                ? "bg-[#123F46] text-white"
                : "border border-[#dce4df] text-[#64748b] hover:bg-[#f5f7f5]"
            }`}
          >
            This week
          </button>

          <button
            onClick={() => setPeriod("all_time")}
            className={`rounded-lg px-4 py-2.5 text-sm font-medium ${
              period === "all_time"
                ? "bg-[#123F46] text-white"
                : "border border-[#dce4df] text-[#64748b] hover:bg-[#f5f7f5]"
            }`}
          >
            All time
          </button>
        </div>

        {/* Category filter */}
        <div className="mt-5 max-w-xs">
          <label
            htmlFor="leaderboard-category"
            className="mb-2 block text-sm font-medium text-[#26383A]"
          >
            Learner category
          </label>

          <select
            id="leaderboard-category"
            value={category}
            onChange={(event) => setCategory(event.target.value)}
            className="w-full rounded-lg border border-[#d5dedb] bg-white px-4 py-3 text-sm text-[#26383A] outline-none focus:border-[#237D78]"
          >
            {categories.map((item) => (
              <option key={item.value} value={item.value}>
                {item.label}
              </option>
            ))}
          </select>
        </div>

        {/* Current learner position */}
        {isPublic && currentUser && (
          <div className="mt-6 rounded-lg bg-[#edf6f2] p-4">
            <p className="text-xs font-medium text-[#237D78]">
              YOUR CURRENT POSITION
            </p>

            <p className="mt-2 font-semibold text-[#123F46]">
              Rank #{currentUser.learner_rank}
              <span className="ml-2 font-normal">
                · {currentUser.points} points
              </span>
            </p>
          </div>
        )}

        {/* Ranking list */}
        <div className="mt-6">
          {loading ? (
            <p className="py-10 text-center text-sm text-[#64748b]">
              Loading rankings...
            </p>
          ) : error ? (
            <p className="py-10 text-center text-sm text-red-700">{error}</p>
          ) : rankings.length === 0 ? (
            <div className="rounded-lg bg-[#f7f8f5] px-5 py-10 text-center">
              <h3 className="font-semibold text-[#26383A]">
                No rankings available yet
              </h3>

              <p className="mt-2 text-sm leading-6 text-[#64748b]">
                Learners who opt into the leaderboard will appear here once they
                have earned points.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-[#edf0ed]">
              {rankings.map((entry) => (
                <div
                  key={`${entry.learner_rank}-${entry.display_name}`}
                  className={`flex items-center justify-between gap-4 rounded-lg px-3 py-4 ${
                    entry.is_current_user ? "bg-[#edf6f2]" : ""
                  }`}
                >
                  <div className="flex min-w-0 items-center gap-4">
                    <span className="w-9 shrink-0 text-center text-lg font-semibold text-[#64748b]">
                      {entry.learner_rank}
                    </span>

                    <div className="min-w-0">
                      <p className="truncate font-semibold text-[#26383A]">
                        {entry.display_name}
                        {entry.is_current_user && (
                          <span className="ml-2 text-xs font-medium text-[#237D78]">
                            You
                          </span>
                        )}
                      </p>

                      <p className="mt-1 text-xs text-[#64748b]">
                        {entry.category}
                      </p>
                    </div>
                  </div>

                  <p className="shrink-0 text-sm font-semibold text-[#123F46]">
                    {entry.points.toLocaleString("en-IN")} pts
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
