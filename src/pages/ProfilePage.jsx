import { images } from "../assets/images";
import { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";
import { getUserProfile } from "../services/authService";
import { getGamificationStats } from "../services/gamificationService";
import { getAchievementOverview } from "../services/achievementService";

export default function ProfilePage() {
  const { user } = useAuth();

  const [profile, setProfile] = useState(null);
  const [stats, setStats] = useState(null);
  const [achievements, setAchievements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    async function loadProfile() {
      try {
        if (!user) return;

        const [profileData, statsData, achievementData] = await Promise.all([
          getUserProfile(user.id),
          getGamificationStats(),
          getAchievementOverview(),
        ]);

        if (active) {
          setProfile(profileData);
          setStats(statsData);
          setAchievements(achievementData);
        }
      } catch (err) {
        console.error("Profile loading failed:", err);

        if (active) {
          setError("Unable to load your profile. Please try again.");
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    loadProfile();

    return () => {
      active = false;
    };
  }, [user]);

  if (loading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <p className="text-[#64748b]">Loading your profile...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-xl border border-red-200 bg-white p-6">
        <p role="alert" className="text-sm text-red-700">
          {error}
        </p>
      </div>
    );
  }

  const unlockedCount = achievements.filter((item) => item.unlocked).length;

  const totalRewards = achievements
    .filter((item) => item.unlocked)
    .reduce((sum, item) => sum + item.reward_points, 0);

  function formatDate(date) {
    if (!date) return "";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  }

  return (
    <div className="space-y-8">
      <header>
        <p className="text-sm font-medium tracking-wide text-[#237D78]">
          YOUR PERSONAL SPACE
        </p>

        <h1 className="mt-2 text-3xl font-semibold text-[#26383A]">
          My Profile
        </h1>

        <p className="mt-2 text-sm text-[#64748b]">
          Your learning identity, progress and achievements.
        </p>
      </header>

      {/* Profile identity */}
      <section
        className="rounded-2xl bg-cover bg-center p-7 text-white sm:p-9"
        style={{
          backgroundImage: `linear-gradient(90deg, rgba(18,63,70,0.97), rgba(18,63,70,0.76)), url(${images.cybersecurityLock})`,
        }}
      >
        <div className="flex flex-wrap items-center gap-5">
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-white/15 text-2xl font-semibold">
            {(profile?.username || "L").charAt(0).toUpperCase()}
          </div>

          <div>
            <h2 className="text-2xl font-semibold">
              {profile?.username || "Learner"}
            </h2>

            <p className="mt-1 text-sm text-white/65">{user?.email}</p>

            <p className="mt-2 text-sm font-medium text-white/80">
              {profile?.category} · {profile?.age} years
            </p>
          </div>
        </div>
      </section>

      {/* Statistics */}
      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          {
            label: "Total points",
            value: stats?.totalPoints ?? 0,
          },
          {
            label: "Current streak",
            value: `${stats?.currentStreak ?? 0} days`,
          },
          {
            label: "Longest streak",
            value: `${stats?.longestStreak ?? 0} days`,
          },
          {
            label: "Achievements",
            value: `${unlockedCount}/${achievements.length}`,
          },
        ].map((item) => (
          <article
            key={item.label}
            className="rounded-xl border border-[#dce4df] bg-white p-5"
          >
            <p className="text-sm text-[#64748b]">{item.label}</p>
            <p className="mt-3 text-2xl font-semibold text-[#123F46]">
              {item.value}
            </p>
          </article>
        ))}
      </section>

      {/* Achievement progress */}
      <section className="rounded-xl border border-[#dce4df] bg-white p-6 sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-xl font-semibold text-[#26383A]">
              Achievement collection
            </h2>

            <p className="mt-2 text-sm text-[#64748b]">
              Unlock milestones as you continue learning.
            </p>
          </div>

          <p className="text-sm font-semibold text-[#237D78]">
            {unlockedCount} of {achievements.length} unlocked
          </p>
        </div>

        <div className="mt-5 h-2 overflow-hidden rounded-full bg-[#edf0ed]">
          <div
            className="h-full rounded-full bg-[#237D78] transition-all"
            style={{
              width: achievements.length
                ? `${(unlockedCount / achievements.length) * 100}%`
                : "0%",
            }}
          />
        </div>

        <div className="mt-7 grid gap-4 sm:grid-cols-2">
          {achievements.map((achievement) => (
            <article
              key={achievement.achievement_key}
              className={`rounded-xl border p-5 ${
                achievement.unlocked
                  ? "border-[#b9d9d1] bg-[#f3faf7]"
                  : "border-[#e1e6e2] bg-[#fafbf9]"
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h3 className="font-semibold text-[#26383A]">
                    {achievement.title}
                  </h3>

                  <p className="mt-2 text-sm leading-6 text-[#64748b]">
                    {achievement.description}
                  </p>
                </div>

                <span
                  className={`shrink-0 rounded-full px-3 py-1 text-xs font-medium ${
                    achievement.unlocked
                      ? "bg-[#d8eee5] text-[#17634f]"
                      : "bg-[#edf0ed] text-[#64748b]"
                  }`}
                >
                  {achievement.unlocked ? "Unlocked" : "Locked"}
                </span>
              </div>

              <div className="mt-5 flex items-center justify-between gap-3 border-t border-[#dce4df] pt-4">
                <span className="text-sm font-semibold text-[#237D78]">
                  +{achievement.reward_points} reward points
                </span>

                {achievement.unlocked && (
                  <span className="text-xs text-[#64748b]">
                    {formatDate(achievement.unlockedAt)}
                  </span>
                )}
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Achievement rewards */}
      <section className="rounded-xl border border-[#dce4df] bg-white p-6 sm:p-8">
        <h2 className="text-lg font-semibold text-[#26383A]">
          Achievement rewards
        </h2>

        <p className="mt-3 text-3xl font-semibold text-[#123F46]">
          {totalRewards} pts
        </p>

        <p className="mt-2 text-sm text-[#64748b]">
          Rewards from your unlocked achievements. These are tracked separately
          from activity points.
        </p>
      </section>
    </div>
  );
}
