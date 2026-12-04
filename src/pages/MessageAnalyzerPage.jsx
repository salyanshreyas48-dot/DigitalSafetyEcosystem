import { useState } from "react";
import { analyzeSMS } from "../services/smsAnalyzerService";

export default function MessageAnalyzerPage() {
  const [message, setMessage] = useState("");
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleAnalyze() {
    const cleanedMessage = message.trim();

    if (!cleanedMessage) {
      setError("Paste a message before starting the analysis.");
      return;
    }

    setLoading(true);
    setError("");
    setResult(null);

    try {
      const data = await analyzeSMS(cleanedMessage);
      setResult(data);
    } catch (err) {
      setError(err.message || "Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  const isSpam = result?.category === "spam";
  const probability = result?.spam_probability;

  return (
    <div className="mx-auto w-full max-w-6xl space-y-8">
      {/* Page heading */}
      <section>
        <p className="text-sm font-semibold uppercase tracking-[0.18em] text-teal-700">
          Message intelligence
        </p>

        <h1 className="mt-3 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
          SMS Scam Analyzer
        </h1>

        <p className="mt-3 max-w-2xl text-base leading-7 text-slate-600">
          Received a suspicious message? Analyze its text with our machine
          learning model and learn what to watch out for.
        </p>
      </section>

      {/* Main analyzer */}
      <section className="grid gap-6 lg:grid-cols-[1.15fr_0.85fr]">
        <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h2 className="text-xl font-bold text-slate-900">
                Paste your message
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Enter the SMS text you want to examine.
              </p>
            </div>

            <span className="rounded-xl bg-teal-50 px-3 py-2 text-xs font-semibold text-teal-800">
              ML powered
            </span>
          </div>

          <textarea
            value={message}
            onChange={(event) => {
              setMessage(event.target.value.slice(0, 2000));
              setResult(null);
              setError("");
            }}
            maxLength={2000}
            rows={8}
            placeholder="Example: Congratulations! You have won a reward. Click this link to claim..."
            className="mt-6 w-full resize-y rounded-2xl border border-slate-200 bg-slate-50 p-4 text-sm leading-7 text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-teal-600 focus:bg-white focus:ring-4 focus:ring-teal-600/10"
          />

          <div className="mt-2 flex items-center justify-between text-xs text-slate-400">
            <span>Maximum 2,000 characters</span>
            <span>{message.length}/2000</span>
          </div>

          {error && (
            <div
              role="alert"
              className="mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
            >
              {error}
            </div>
          )}

          <div className="mt-6 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={handleAnalyze}
              disabled={loading || !message.trim()}
              className="rounded-xl bg-teal-800 px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-teal-900 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {loading ? "Analyzing message..." : "Analyze message"}
            </button>

            <button
              type="button"
              onClick={() => {
                setMessage("");
                setResult(null);
                setError("");
              }}
              disabled={loading || (!message && !result && !error)}
              className="rounded-xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
            >
              Clear
            </button>
          </div>
        </div>

        {/* Information panel */}
        <div className="flex flex-col gap-5">
          <div className="rounded-3xl bg-[#123F46] p-6 text-white sm:p-7">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-teal-200">
              How it works
            </p>

            <h2 className="mt-3 text-2xl font-bold">
              Understand before you trust.
            </h2>

            <p className="mt-3 text-sm leading-7 text-teal-50/80">
              Your message is analyzed using a trained Logistic Regression
              classifier that looks for patterns associated with spam SMS
              messages.
            </p>

            <div className="mt-6 space-y-4">
              {[
                ["01", "Paste the SMS", "Enter the message text."],
                [
                  "02",
                  "Run the analysis",
                  "The model examines its text patterns.",
                ],
                [
                  "03",
                  "Review the result",
                  "Understand the prediction and its limitations.",
                ],
              ].map(([number, title, description]) => (
                <div key={number} className="flex gap-4">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white/10 text-sm font-bold text-teal-200">
                    {number}
                  </span>
                  <div>
                    <p className="text-sm font-semibold">{title}</p>
                    <p className="mt-1 text-xs leading-5 text-teal-100/70">
                      {description}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-3xl border border-amber-200 bg-amber-50 p-6">
            <h3 className="font-bold text-amber-950">Stay cautious</h3>
            <p className="mt-2 text-sm leading-6 text-amber-900/80">
              Never share OTPs, passwords, PINs or banking details through links
              or messages. Verify unexpected requests using official contact
              channels.
            </p>
          </div>
        </div>
      </section>

      {/* Analysis result */}
      {result && (
        <section
          aria-live="polite"
          className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm"
        >
          <div className="border-b border-slate-100 p-6 sm:p-8">
            <p className="text-sm font-semibold text-slate-500">
              Analysis result
            </p>

            <div className="mt-4 flex flex-wrap items-center gap-3">
              <span
                className={`rounded-full px-4 py-2 text-sm font-bold ${
                  isSpam
                    ? "bg-red-100 text-red-800"
                    : "bg-emerald-100 text-emerald-800"
                }`}
              >
                {isSpam
                  ? "Spam pattern detected"
                  : "No strong spam pattern detected"}
              </span>

              <span className="text-xs text-slate-400">
                Logistic Regression prediction
              </span>
            </div>

            <p className="mt-5 max-w-3xl text-sm leading-7 text-slate-600">
              {result.interpretation}
            </p>
          </div>

          <div className="grid gap-6 p-6 sm:grid-cols-2 sm:p-8">
            <div>
              <p className="text-sm font-semibold text-slate-500">
                Spam model score
              </p>

              {typeof probability === "number" ? (
                <>
                  <p className="mt-2 text-3xl font-bold text-slate-900">
                    {(probability * 100).toFixed(1)}%
                  </p>
                  <p className="mt-2 text-xs leading-5 text-slate-500">
                    Uncalibrated model score for the spam class. It is not a
                    verified probability that this message is fraudulent.
                  </p>
                </>
              ) : (
                <p className="mt-2 text-sm text-slate-500">
                  Score unavailable.
                </p>
              )}
            </div>

            <div className="rounded-2xl bg-slate-50 p-5">
              <p className="text-sm font-bold text-slate-800">
                Important limitation
              </p>
              <p className="mt-2 text-sm leading-6 text-slate-600">
                A message classified as legitimate can still be a scam. A spam
                prediction does not prove fraud. Always verify the sender and
                the request independently.
              </p>
            </div>
          </div>

          <div className="border-t border-slate-100 bg-slate-50 px-6 py-5 sm:px-8">
            <p className="text-xs leading-6 text-slate-500">
              {result.disclaimer}
            </p>
          </div>
        </section>
      )}
    </div>
  );
}
