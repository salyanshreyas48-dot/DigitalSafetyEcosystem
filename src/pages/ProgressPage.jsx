import { images } from "../assets/images";
import PhotoSectionBanner from "../components/PhotoSectionBanner";
import { useCallback, useEffect, useState } from "react";
import {
  getMyProgressSummary,
  getMyWeeklyActivity,
  getMyMonthlyActivity,
} from "../services/progressService";
import { generateLearningRecommendations } from "../services/recommendationService";
function StatCard({ label, value, description }) {
  return (
    <article className="rounded-xl border border-[#dce4df] bg-white p-6">
      <p className="text-sm text-[#64748b]">{label}</p>
      <p className="mt-3 text-3xl font-semibold text-[#123F46]">{value}</p>
      <p className="mt-2 text-xs leading-5 text-[#64748b]">{description}</p>
    </article>
  );
}
export default function ProgressPage() {
  const [progress, setProgress] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [weeklyActivity, setWeeklyActivity] = useState([]);
  const [monthlyActivity, setMonthlyActivity] = useState([]);

  const loadProgress = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const [data, activity, monthly] = await Promise.all([
        getMyProgressSummary(),
        getMyWeeklyActivity(),
        getMyMonthlyActivity(),
      ]);

      setProgress(data);
      setWeeklyActivity(activity);
      setMonthlyActivity(monthly);
    } catch (err) {
      console.error("Progress loading failed:", err);
      setError("Unable to load your progress. Please try again.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadProgress();
  }, [loadProgress]);

  if (loading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <p className="text-sm text-[#64748b]">
          Analysing your learning progress...
        </p>
      </div>
    );
  }

  if (error || !progress) {
    return (
      <div className="flex min-h-[50vh] flex-col items-center justify-center gap-4">
        <p role="alert" className="text-sm text-red-700">
          {error || "Progress data is unavailable."}
        </p>
        <button
          onClick={loadProgress}
          className="rounded-lg bg-[#123F46] px-5 py-3 text-sm font-medium text-white hover:bg-[#237D78]"
        >
          Try again
        </button>
      </div>
    );
  }

  const challengeAccuracy =
    progress.challengeAttempts > 0
      ? Math.round(
          (progress.correctChallenges / progress.challengeAttempts) * 100,
        )
      : null;

  const assessmentPassRate =
    progress.assessmentAttempts > 0
      ? Math.round(
          (progress.assessmentsPassed / progress.assessmentAttempts) * 100,
        )
      : null;

  const recommendations = generateLearningRecommendations(progress);

  return (
    <div className="space-y-10">
      <header>
        <p className="text-sm font-medium tracking-wide text-[#237D78]">
          YOUR LEARNING JOURNEY
        </p>
        <h1 className="mt-2 text-3xl font-semibold text-[#26383A]">
          Progress Intelligence
        </h1>
        <p className="mt-3 max-w-2xl text-sm leading-7 text-[#64748b]">
          Understand your learning activity, review your performance and
          discover what you can work on next.
        </p>
      </header>

      <PhotoSectionBanner
        image={images.studentLearning}
        eyebrow="YOUR JOURNEY, IN FOCUS"
        title="Small steps build stronger digital habits."
        description="Track your learning activity, understand your progress and identify the next skills to strengthen."
      />

      <section>
        <div>
          <h2 className="text-xl font-semibold text-[#26383A]">
            Learning overview
          </h2>
          <p className="mt-2 text-sm text-[#64748b]">
            Your progress across the platform, based on recorded activity.
          </p>
        </div>

        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <StatCard
            label="Lessons completed"
            value={progress.lessonsCompleted}
            description="Completed learning-centre lessons"
          />
          <StatCard
            label="Challenges attempted"
            value={progress.challengeAttempts}
            description="Recorded daily challenge attempts"
          />
          <StatCard
            label="Correct challenges"
            value={progress.correctChallenges}
            description="Challenges answered correctly"
          />
          <StatCard
            label="Assessments attempted"
            value={progress.assessmentAttempts}
            description="Submitted weekly assessments"
          />
          <StatCard
            label="Achievements unlocked"
            value={progress.achievementsUnlocked}
            description="Milestones earned through learning"
          />
          <StatCard
            label="Points earned recently"
            value={progress.pointsLast30Days}
            description="Activity points earned in the last 30 days"
          />
        </div>
      </section>

      <section>
        <h2 className="text-xl font-semibold text-[#26383A]">
          Performance insights
        </h2>
        <p className="mt-2 text-sm text-[#64748b]">
          A closer look at your challenge and assessment performance.
        </p>

        <div className="mt-6 grid gap-5 md:grid-cols-2">
          <article className="rounded-xl border border-[#dce4df] bg-white p-6 sm:p-7">
            <h3 className="font-semibold text-[#26383A]">Challenge accuracy</h3>

            <p className="mt-4 text-4xl font-semibold text-[#123F46]">
              {challengeAccuracy === null ? "—" : `${challengeAccuracy}%`}
            </p>

            <p className="mt-2 text-sm text-[#64748b]">
              {progress.correctChallenges} correct out of{" "}
              {progress.challengeAttempts} attempts
            </p>

            {challengeAccuracy !== null && (
              <div className="mt-5 h-2 overflow-hidden rounded-full bg-[#edf0ed]">
                <div
                  className="h-full rounded-full bg-[#237D78]"
                  style={{ width: `${challengeAccuracy}%` }}
                />
              </div>
            )}

            {challengeAccuracy === null && (
              <p className="mt-5 text-xs text-[#64748b]">
                Complete a daily challenge to see your accuracy.
              </p>
            )}
          </article>

          <article className="rounded-xl border border-[#dce4df] bg-white p-6 sm:p-7">
            <h3 className="font-semibold text-[#26383A]">
              Assessment performance
            </h3>

            <p className="mt-4 text-4xl font-semibold text-[#123F46]">
              {progress.averageAssessmentPercentage === null
                ? "—"
                : `${progress.averageAssessmentPercentage}%`}
            </p>

            <p className="mt-2 text-sm text-[#64748b]">
              Average score across submitted assessments
            </p>

            <div className="mt-5 border-t border-[#edf0ed] pt-4">
              <div className="flex items-center justify-between gap-3">
                <span className="text-sm text-[#64748b]">
                  Assessments passed
                </span>
                <span className="font-semibold text-[#26383A]">
                  {progress.assessmentsPassed} / {progress.assessmentAttempts}
                </span>
              </div>

              <p className="mt-2 text-xs text-[#64748b]">
                Pass rate:{" "}
                {assessmentPassRate === null
                  ? "Not available yet"
                  : `${assessmentPassRate}%`}
              </p>
            </div>
          </article>
        </div>
      </section>

      <section className="rounded-xl border border-[#dce4df] bg-white p-6 sm:p-8">
        <h2 className="text-xl font-semibold text-[#26383A]">
          Learning activity
        </h2>
        <p className="mt-2 text-sm text-[#64748b]">
          Recorded learning events over recent periods.
        </p>

        <div className="mt-6 grid gap-6 sm:grid-cols-2">
          <div className="rounded-lg bg-[#F5F5EF] p-5">
            <p className="text-sm text-[#64748b]">
              Activity in the last 7 days
            </p>
            <p className="mt-2 text-3xl font-semibold text-[#123F46]">
              {progress.activityLast7Days}
            </p>
            <p className="mt-2 text-xs text-[#64748b]">
              Recorded learning events
            </p>
          </div>

          <div className="rounded-lg bg-[#F5F5EF] p-5">
            <p className="text-sm text-[#64748b]">
              Activity in the last 30 days
            </p>
            <p className="mt-2 text-3xl font-semibold text-[#123F46]">
              {progress.activityLast30Days}
            </p>
            <p className="mt-2 text-xs text-[#64748b]">
              Recorded learning events
            </p>
          </div>
        </div>
      </section>
      <section className="rounded-xl border border-[#dce4df] bg-white p-6 sm:p-8">
        <div>
          <h2 className="text-xl font-semibold text-[#26383A]">
            Your weekly activity
          </h2>
          <p className="mt-2 text-sm text-[#64748b]">
            Daily learning activity over the last seven days.
          </p>
        </div>

        <div className="mt-8 grid grid-cols-7 gap-2 sm:gap-4">
          {weeklyActivity.map((day) => {
            const date = new Date(`${day.date}T12:00:00`);
            const dayLabel = date.toLocaleDateString("en-IN", {
              weekday: "short",
            });
            const maxActivity = Math.max(
              ...weeklyActivity.map((item) => item.activityCount),
              1,
            );
            const height = (day.activityCount / maxActivity) * 100;

            return (
              <div
                key={day.date}
                className="flex min-w-0 flex-col items-center"
              >
                <span className="mb-3 text-xs font-medium text-[#26383A]">
                  {day.activityCount}
                </span>

                <div className="flex h-36 w-full items-end justify-center rounded-md bg-[#F5F5EF] p-1">
                  <div
                    className="w-full max-w-10 rounded-t-md bg-[#237D78] transition-all"
                    style={{
                      height: `${Math.max(height, day.activityCount > 0 ? 5 : 0)}%`,
                    }}
                    title={`${day.activityCount} activities, ${day.pointsEarned} points`}
                  />
                </div>

                <span className="mt-3 text-xs text-[#64748b]">{dayLabel}</span>
              </div>
            );
          })}
        </div>

        <p className="mt-5 text-xs text-[#64748b]">
          Each bar represents recorded learning events for that day.
        </p>
      </section>
      <section className="rounded-xl border border-[#dce4df] bg-white p-6 sm:p-8">
        <div>
          <h2 className="text-xl font-semibold text-[#26383A]">
            Monthly learning activity
          </h2>
          <p className="mt-2 text-sm text-[#64748b]">
            Your learning consistency over the last 30 days.
          </p>
        </div>

        <div className="mt-7 grid grid-cols-7 gap-2 sm:gap-3">
          {monthlyActivity.map((day) => {
            const date = new Date(`${day.date}T12:00:00`);
            const activity = day.activityCount;

            let intensity = "bg-[#edf0ed]";

            if (activity >= 1 && activity <= 2) {
              intensity = "bg-[#b8d9d2]";
            } else if (activity >= 3 && activity <= 5) {
              intensity = "bg-[#6eaaa0]";
            } else if (activity >= 6) {
              intensity = "bg-[#237D78]";
            }

            return (
              <div
                key={day.date}
                className="group relative"
                title={`${date.toLocaleDateString("en-IN", {
                  day: "numeric",
                  month: "short",
                })}: ${activity} activities, ${day.pointsEarned} points`}
              >
                <div
                  aria-label={`${date.toDateString()}: ${activity} activities`}
                  className={`aspect-square w-full rounded-md ${intensity} transition-colors`}
                />
              </div>
            );
          })}
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
          <p className="text-xs text-[#64748b]">
            Each square represents one day.
          </p>

          <div className="flex items-center gap-2">
            <span className="text-xs text-[#64748b]">Less</span>
            <span className="h-3 w-3 rounded-sm bg-[#edf0ed]" />
            <span className="h-3 w-3 rounded-sm bg-[#b8d9d2]" />
            <span className="h-3 w-3 rounded-sm bg-[#6eaaa0]" />
            <span className="h-3 w-3 rounded-sm bg-[#237D78]" />
            <span className="text-xs text-[#64748b]">More</span>
          </div>
        </div>
      </section>
      <section>
        <h2 className="text-xl font-semibold text-[#26383A]">
          Recommended next steps
        </h2>
        <p className="mt-2 text-sm text-[#64748b]">
          Suggestions based on your recorded learning activity.
        </p>

        <div className="mt-6 grid gap-4 md:grid-cols-2">
          {recommendations.map((item) => (
            <article
              key={item.title}
              className="flex flex-col rounded-xl border border-[#dce4df] bg-white p-6"
            >
              <div className="flex items-center justify-between gap-3">
                <h3 className="font-semibold text-[#26383A]">{item.title}</h3>

                <span
                  className={`rounded-full px-3 py-1 text-xs font-medium ${
                    item.priority === "high"
                      ? "bg-[#fce8e6] text-[#a33b32]"
                      : "bg-[#f5f5ef] text-[#64748b]"
                  }`}
                >
                  {item.priority === "high" ? "High priority" : "Suggested"}
                </span>
              </div>

              <p className="mt-3 text-sm leading-6 text-[#64748b]">
                {item.description}
              </p>

              <p className="mt-3 text-xs text-[#237D78]">
                Reason: {item.reason}
              </p>

              <a
                href={item.link}
                className="mt-5 w-fit text-sm font-semibold text-[#237D78] hover:underline"
              >
                {item.action} →
              </a>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
