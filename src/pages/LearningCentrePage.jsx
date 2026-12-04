import { images } from "../assets/images";
import { useEffect, useMemo, useState } from "react";
import { useAuth } from "../context/AuthContext";
import { getUserProfile } from "../services/authService";
import {
  getLessonCompletions,
  completeLesson,
  uncompleteLesson,
} from "../services/learningService";

const tracks = [
  {
    number: "01",
    id: "track-01",
    title: "Understanding Online Scams",
    description:
      "Learn how online fraud works and recognize common warning signs.",
    topics: [
      {
        id: "track-01-lesson-01",
        title: "Understanding Phishing",
        explanation:
          "Phishing is a form of online deception where criminals impersonate trusted organizations or people to persuade someone to reveal sensitive information.",
        example:
          "You receive an email claiming to be from your bank, asking you to verify your account through an unfamiliar link.",
        safety:
          "Check the sender carefully. Avoid unfamiliar links and access your bank through its official application or website.",
      },
      {
        id: "track-01-lesson-02",
        title: "SMS and Email Scams",
        explanation:
          "Fraudulent messages may use urgent language, unexpected rewards or alarming account warnings to influence your decisions.",
        example:
          "A message claims that a parcel cannot be delivered until you pay an unexpected fee.",
        safety:
          "Verify the message independently through the official service. Do not share OTPs or payment information.",
      },
      {
        id: "track-01-lesson-03",
        title: "Impersonation Scams",
        explanation:
          "An impersonation scam occurs when someone pretends to be a trusted individual, organization or authority.",
        example:
          "Someone contacts you pretending to be a customer-support representative and requests private account information.",
        safety:
          "Contact the organization using independently verified contact details.",
      },
      {
        id: "track-01-lesson-04",
        title: "Online Shopping Fraud",
        explanation:
          "Fraudulent shopping websites or sellers may advertise products and collect payments without delivering the promised goods.",
        example:
          "An unfamiliar store advertises an unusually attractive deal and insists on immediate payment.",
        safety:
          "Research the seller, inspect website details and use trusted payment methods.",
      },
    ],
  },
  {
    number: "02",
    id: "track-02",
    title: "Protecting Your Digital Identity",
    description:
      "Understand how to secure accounts and protect personal information.",
    topics: [
      {
        id: "track-02-lesson-01",
        title: "Password Security",
        explanation:
          "Passwords protect access to your online accounts. Reusing the same password across services can increase your exposure if one account is compromised.",
        example:
          "Using one password for email, shopping and banking accounts creates unnecessary risk.",
        safety:
          "Use unique, strong passwords and consider a reputable password manager.",
      },
      {
        id: "track-02-lesson-02",
        title: "Two-Factor Authentication",
        explanation:
          "Two-factor authentication adds another verification step when signing in to an account.",
        example:
          "A service asks you to verify a login using an additional authentication method.",
        safety:
          "Enable two-factor authentication wherever available. Never share verification codes with another person.",
      },
      {
        id: "track-02-lesson-03",
        title: "Privacy and Personal Information",
        explanation:
          "Personal information shared online can be misused for impersonation, unwanted contact or targeted fraud.",
        example:
          "A public social media post reveals information that could help someone impersonate you.",
        safety:
          "Review privacy settings and avoid unnecessarily sharing personal or financial information.",
      },
      {
        id: "track-02-lesson-04",
        title: "Account Security",
        explanation:
          "Account security involves protecting your accounts from unauthorized access.",
        example:
          "You receive a sign-in notification that you do not recognize.",
        safety:
          "Review account activity, change compromised passwords and use available security controls.",
      },
    ],
  },
  {
    number: "03",
    id: "track-03",
    title: "Safe Digital Payments",
    description:
      "Learn to identify risks associated with digital transactions.",
    topics: [
      {
        id: "track-03-lesson-01",
        title: "Understanding UPI Safety",
        explanation:
          "UPI allows users to transfer money digitally. Understanding payment requests and transaction confirmations is essential.",
        example: "Someone claims you must enter your UPI PIN to receive money.",
        safety:
          "A UPI PIN is used to authorize payments, not to receive money. Never disclose it.",
      },
      {
        id: "track-03-lesson-02",
        title: "QR Code Awareness",
        explanation:
          "QR codes can open websites or initiate payment-related actions. Always understand what a QR code does before using it.",
        example:
          "A stranger asks you to scan a code to receive a supposed refund.",
        safety:
          "Verify the purpose of the QR code and inspect the transaction details before authorizing anything.",
      },
      {
        id: "track-03-lesson-03",
        title: "Payment Requests",
        explanation:
          "Unexpected payment requests can be used to trick people into sending money.",
        example:
          "A person contacts you claiming an urgent payment is required to avoid account suspension.",
        safety:
          "Verify requests through a trusted channel before making a transaction.",
      },
      {
        id: "track-03-lesson-04",
        title: "Banking Fraud Awareness",
        explanation:
          "Fraudsters may impersonate banks and use misleading messages or calls to obtain financial information.",
        example: "A caller claims to be from your bank and asks for your OTP.",
        safety:
          "Banks do not need your OTP or PIN to provide ordinary customer support. Never share these credentials.",
      },
    ],
  },
  {
    number: "04",
    id: "track-04",
    title: "Practising Digital Safety",
    description: "Apply your knowledge to everyday online situations.",
    topics: [
      {
        id: "track-04-lesson-01",
        title: "Identifying Suspicious Messages",
        explanation:
          "Suspicious messages may contain unexpected requests, unusual links, pressure or requests for confidential information.",
        example:
          "A message claims you have won a prize you never entered a competition to receive.",
        safety: "Pause, verify the sender and independently check the claim.",
      },
      {
        id: "track-04-lesson-02",
        title: "Recognizing Warning Signs",
        explanation:
          "Learning to recognize unusual requests helps you make safer online decisions.",
        example:
          "A message demands immediate action and discourages you from contacting anyone else.",
        safety:
          "Be cautious of urgency, secrecy, unexpected payments and requests for sensitive information.",
      },
      {
        id: "track-04-lesson-03",
        title: "Responding to Suspicious Requests",
        explanation:
          "A careful response can prevent an unexpected request from becoming a security problem.",
        example:
          "Someone you know sends an unusual request for money through a new number.",
        safety:
          "Verify their identity using a separate, trusted communication channel.",
      },
      {
        id: "track-04-lesson-04",
        title: "Reporting Cybercrime",
        explanation:
          "Reporting suspected cybercrime helps appropriate authorities receive information about potential fraud.",
        example: "You discover an unauthorized financial transaction.",
        safety:
          "Contact your bank promptly. In India, the national cybercrime helpline is 1930, and complaints can be submitted through cybercrime.gov.in.",
      },
    ],
  },
];


const TRACK_IMAGES = [
  images.cybersecurityLock,
  images.seniorCouple,
  images.digitalPayments,
  images.studentLearning,
];

export default function LearningCentrePage() {
  const { user } = useAuth();

  const [activeTrack, setActiveTrack] = useState(0);
  const [activeTopic, setActiveTopic] = useState(null);
  const [completedLessons, setCompletedLessons] = useState([]);
  const [category, setCategory] = useState("Learner");
  const [loading, setLoading] = useState(true);
  const [savingLesson, setSavingLesson] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    async function loadLearningData() {
      if (!user) {
        setLoading(false);
        return;
      }

      setLoading(true);
      setError("");

      try {
        const [completions, profile] = await Promise.all([
          getLessonCompletions(user.id),
          getUserProfile(user.id),
        ]);

        if (!active) return;

        setCompletedLessons(completions.map((item) => item.lesson_id));
        setCategory(profile?.category || "Learner");
      } catch (err) {
        if (active) {
          console.error("Learning data loading failed:", err);
          setError(
            "Unable to load your learning progress. Please refresh the page.",
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    loadLearningData();

    return () => {
      active = false;
    };
  }, [user]);

  const totalLessons = useMemo(
    () => tracks.reduce((total, track) => total + track.topics.length, 0),
    [],
  );

  const completedCount = completedLessons.length;
  const overallProgress = Math.round((completedCount / totalLessons) * 100);

  const selectedTrack = tracks[activeTrack];

  const trackCompletedCount = selectedTrack.topics.filter((topic) =>
    completedLessons.includes(topic.id),
  ).length;

  const trackProgress = Math.round(
    (trackCompletedCount / selectedTrack.topics.length) * 100,
  );

  async function handleCompletion(topic, track) {
    if (!user || savingLesson) return;

    const isCompleted = completedLessons.includes(topic.id);

    setSavingLesson(topic.id);
    setError("");

    try {
      if (isCompleted) {
        await uncompleteLesson(user.id, topic.id);
        setCompletedLessons((previous) =>
          previous.filter((id) => id !== topic.id),
        );
      } else {
        await completeLesson(user.id, topic.id, track.id);
        setCompletedLessons((previous) =>
          previous.includes(topic.id) ? previous : [...previous, topic.id],
        );
      }
    } catch (err) {
      console.error("Lesson completion update failed:", err);
      setError("We couldn't update this lesson. Please try again.");
    } finally {
      setSavingLesson(null);
    }
  }

  if (loading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <p className="text-sm text-[#64748b]">
          Loading your learning centre...
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-9">
      <header>
        <p className="text-sm font-medium tracking-wide text-[#237D78]">
          LEARN AND DEVELOP
        </p>
        <h1 className="mt-2 text-3xl font-semibold text-[#26383A]">
          Learning Centre
        </h1>
        <p className="mt-3 max-w-2xl text-sm leading-6 text-[#64748b]">
          Build your digital safety knowledge through structured learning
          tracks, practical examples and everyday safety practices.
        </p>
      </header>

      <section className="relative isolate min-h-[280px] overflow-hidden rounded-[24px] bg-[#123F46] sm:min-h-[320px]">
        <img
          src={images.cybersecurityLock}
          alt=""
          aria-hidden="true"
          className="absolute inset-0 h-full w-full object-cover object-center"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#123F46]/95 via-[#123F46]/80 to-[#123F46]/35" />
        <div className="relative z-10 flex min-h-[280px] items-center px-6 py-8 text-white sm:min-h-[320px] sm:px-9">
          <div className="max-w-2xl">
            <p className="text-xs font-bold tracking-[0.18em] text-[#E6AD58]">
              YOUR LEARNING JOURNEY
            </p>
            <h2 className="mt-3 text-2xl font-semibold leading-tight sm:text-3xl">
              Learn at your own pace.
            </h2>
            <p className="mt-3 max-w-xl text-sm leading-7 text-white/80">
              Explore practical topics, understand real-world examples and
              build safer digital habits one lesson at a time.
            </p>
            <span className="mt-5 inline-flex rounded-full border border-white/20 bg-white/10 px-4 py-2 text-sm backdrop-blur-sm">
              {category} learning category
            </span>
          </div>
        </div>
      </section>

      {error && (
        <div
          role="alert"
          className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700"
        >
          {error}
        </div>
      )}

      <section className="rounded-xl border border-[#dce4df] bg-white p-6 sm:p-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="text-xl font-semibold text-[#26383A]">
              Your overall progress
            </h2>
            <p className="mt-2 text-sm text-[#64748b]">
              Complete lessons to build your learning progress.
            </p>
          </div>
          <p className="text-lg font-semibold text-[#237D78]">
            {overallProgress}%
          </p>
        </div>

        <div
          className="mt-5 h-3 overflow-hidden rounded-full bg-[#e9eeea]"
          role="progressbar"
          aria-label="Overall lesson completion"
          aria-valuenow={completedCount}
          aria-valuemin={0}
          aria-valuemax={totalLessons}
        >
          <div
            className="h-full rounded-full bg-[#237D78] transition-all duration-300"
            style={{ width: `${overallProgress}%` }}
          />
        </div>

        <p className="mt-3 text-sm text-[#64748b]">
          {completedCount} of {totalLessons} lessons completed
        </p>
      </section>

      <section>
        <div className="mb-5">
          <h2 className="text-xl font-semibold text-[#26383A]">
            Learning tracks
          </h2>
          <p className="mt-2 text-sm text-[#64748b]">
            Select a track to explore its lessons.
          </p>
        </div>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {tracks.map((track, index) => {
            const done = track.topics.filter((topic) =>
              completedLessons.includes(topic.id),
            ).length;

            const progress = Math.round((done / track.topics.length) * 100);

            return (
              <button
                key={track.id}
                onClick={() => {
                  setActiveTrack(index);
                  setActiveTopic(null);
                }}
                aria-pressed={activeTrack === index}
                className={`group overflow-hidden rounded-xl border text-left transition ${
                  activeTrack === index
                    ? "border-[#237D78] bg-[#EAF2EE] shadow-md shadow-[#123F46]/[0.06]"
                    : "border-[#dce4df] bg-white hover:border-[#237D78] hover:shadow-md"
                }`}
              >
                <div className="relative h-28 overflow-hidden bg-[#EAF1EC]">
                  <img
                    src={TRACK_IMAGES[index]}
                    alt=""
                    loading="lazy"
                    className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#123F46]/65 to-transparent" />
                  <span className="absolute bottom-3 left-4 text-sm font-bold text-white">
                    TRACK {track.number}
                  </span>
                </div>
                <div className="p-4">
                  <span className="text-xs font-semibold text-[#237D78]">
                    {track.number}
                  </span>

                <h3 className="mt-4 font-semibold leading-6 text-[#26383A]">
                  {track.title}
                </h3>

                <p className="mt-2 text-xs text-[#64748b]">
                  {done} of {track.topics.length} completed
                </p>

                <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-[#e2e9e4]">
                  <div
                    className="h-full rounded-full bg-[#237D78]"
                    style={{ width: `${progress}%` }}
                  />
                </div>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      <section className="rounded-xl border border-[#dce4df] bg-white p-6 sm:p-8">
        <div>
          <p className="text-sm font-medium text-[#237D78]">
            TRACK {selectedTrack.number}
          </p>

          <h2 className="mt-2 text-2xl font-semibold text-[#26383A]">
            {selectedTrack.title}
          </h2>

          <p className="mt-2 text-sm text-[#64748b]">
            {selectedTrack.description}
          </p>

          <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm font-medium text-[#26383A]">
              Track progress: {trackCompletedCount} of{" "}
              {selectedTrack.topics.length} lessons
            </p>
            <p className="text-sm font-semibold text-[#237D78]">
              {trackProgress}%
            </p>
          </div>

          <div className="mt-2 h-2 overflow-hidden rounded-full bg-[#e9eeea]">
            <div
              className="h-full rounded-full bg-[#237D78] transition-all duration-300"
              style={{ width: `${trackProgress}%` }}
            />
          </div>
        </div>

        <div className="mt-7 divide-y divide-[#e7ece8]">
          {selectedTrack.topics.map((topic, index) => {
            const isCompleted = completedLessons.includes(topic.id);
            const isSaving = savingLesson === topic.id;

            return (
              <div key={topic.id} className="py-5">
                <div className="flex items-center justify-between gap-4">
                  <button
                    onClick={() =>
                      setActiveTopic(activeTopic === index ? null : index)
                    }
                    aria-expanded={activeTopic === index}
                    className="flex min-w-0 flex-1 items-center justify-between gap-4 text-left"
                  >
                    <div>
                      <p className="text-xs font-medium text-[#237D78]">
                        LESSON {String(index + 1).padStart(2, "0")}
                      </p>

                      <h3 className="mt-2 font-semibold text-[#26383A]">
                        {topic.title}
                      </h3>

                      {isCompleted && (
                        <span className="mt-2 inline-block text-xs font-medium text-[#237D78]">
                          Completed
                        </span>
                      )}
                    </div>

                    <span className="text-xl text-[#237D78]">
                      {activeTopic === index ? "−" : "+"}
                    </span>
                  </button>
                </div>

                {activeTopic === index && (
                  <div className="mt-5 space-y-5">
                    <div>
                      <h4 className="text-sm font-semibold text-[#26383A]">
                        Understanding the topic
                      </h4>
                      <p className="mt-2 text-sm leading-7 text-[#64748b]">
                        {topic.explanation}
                      </p>
                    </div>

                    <div className="rounded-lg bg-[#F5F5EF] p-4">
                      <h4 className="text-sm font-semibold text-[#26383A]">
                        Practical example
                      </h4>
                      <p className="mt-2 text-sm leading-6 text-[#64748b]">
                        {topic.example}
                      </p>
                    </div>

                    <div className="rounded-lg border border-[#dce4df] p-4">
                      <h4 className="text-sm font-semibold text-[#237D78]">
                        Safety practice
                      </h4>
                      <p className="mt-2 text-sm leading-6 text-[#64748b]">
                        {topic.safety}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleCompletion(topic, selectedTrack)}
                      disabled={Boolean(savingLesson)}
                      className={`rounded-lg px-5 py-3 text-sm font-medium transition disabled:cursor-not-allowed disabled:opacity-60 ${
                        isCompleted
                          ? "border border-[#dce4df] bg-white text-[#26383A] hover:bg-[#F5F5EF]"
                          : "bg-[#123F46] text-white hover:bg-[#1b555d]"
                      }`}
                    >
                      {isSaving
                        ? "Saving..."
                        : isCompleted
                          ? "Mark as incomplete"
                          : "Mark lesson as complete"}
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      <p className="text-xs leading-5 text-[#64748b]">
        Educational information only. Always verify unexpected requests
        independently and contact the relevant official organization when in
        doubt.
      </p>
    </div>
  );
}
