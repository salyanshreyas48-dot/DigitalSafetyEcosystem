import { images } from "../assets/images";
import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import {
  getTodayChallenge,
  getChallengeAttempt,
  submitChallengeAnswer,
} from '../services/challengeService';

export default function ChallengesPage() {
  const { user } = useAuth();

  const [challenge, setChallenge] = useState(null);
  const [selectedOption, setSelectedOption] = useState(null);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;

    async function loadChallenge() {
      try {
        setLoading(true);
        setError('');

        const today = await getTodayChallenge();

        if (!active) return;

        setChallenge(today);

        if (today && user) {
          const previousAttempt = await getChallengeAttempt(
            user.id,
            today.id
          );

          if (!active) return;

          if (previousAttempt) {
            setSelectedOption(previousAttempt.selected_option);
            setResult({
              is_correct: previousAttempt.is_correct,
              points_awarded: previousAttempt.points_awarded,
            });
          }
        }
      } catch (err) {
        console.error('Challenge loading failed:', err);

        if (active) {
          setError('Unable to load today’s challenge. Please try again.');
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    loadChallenge();

    return () => {
      active = false;
    };
  }, [user]);

  async function handleSubmit() {
    if (selectedOption === null || !challenge || submitting || result) {
      return;
    }

    try {
      setSubmitting(true);
      setError('');

      const response = await submitChallengeAnswer(
        challenge.id,
        selectedOption
      );

      setResult({
        is_correct: response.result_correct,
        points_awarded: response.result_points,
      });
    } catch (err) {
      console.error('Challenge submission failed:', err);
      setError(
        err.message || 'Unable to submit your answer. Please try again.'
      );
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <p className="text-[#64748b]">Loading today's challenge...</p>
      </div>
    );
  }

  if (error && !challenge) {
    return (
      <div className="rounded-xl border border-[#dce4df] bg-white p-8 text-center">
        <p role="alert" className="text-sm text-red-700">{error}</p>
        <button
          onClick={() => window.location.reload()}
          className="mt-5 rounded-lg bg-[#123F46] px-5 py-3 text-sm font-semibold text-white"
        >
          Try again
        </button>
      </div>
    );
  }

  if (!challenge) {
    return (
      <div className="rounded-xl border border-[#dce4df] bg-white p-8 text-center">
        <p className="text-sm font-medium text-[#237D78]">
          DAILY CHALLENGE
        </p>
        <h1 className="mt-3 text-2xl font-semibold text-[#26383A]">
          No challenge available today
        </h1>
        <p className="mt-3 text-sm leading-6 text-[#64748b]">
          A new digital safety challenge will appear here when it is published.
          Check back soon.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <header>
        <p className="text-sm font-medium tracking-wide text-[#237D78]">
          LEARN THROUGH PRACTICE
        </p>

        <h1 className="mt-2 text-3xl font-semibold text-[#26383A]">
          Daily Challenges
        </h1>

        <p className="mt-2 max-w-2xl text-sm leading-6 text-[#64748b]">
          Apply what you learn to realistic digital safety situations.
          Read the scenario, think carefully and choose the safest response.
        </p>
      </header>

      <section
        className="flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-cover bg-center p-6 text-white sm:p-8"
        style={{
          backgroundImage: `linear-gradient(90deg, rgba(18,63,70,0.96), rgba(18,63,70,0.72)), url(${images.cybersecurityLock})`,
        }}
      >
        <div>
          <p className="text-sm font-medium text-white/65">
            TODAY'S CHALLENGE
          </p>
          <h2 className="mt-2 text-2xl font-semibold">
            {challenge.title}
          </h2>
          <p className="mt-2 text-sm text-white/70">
            One attempt per challenge
          </p>
        </div>

        <div className="rounded-lg bg-white/10 px-5 py-3">
          <p className="text-xs text-white/65">Points available</p>
          <p className="mt-1 text-2xl font-semibold">
            {challenge.points}
          </p>
        </div>
      </section>

      <section className="rounded-xl border border-[#dce4df] bg-white p-6 sm:p-8">
        <p className="text-sm font-semibold text-[#237D78]">
          SCENARIO
        </p>

        <p className="mt-4 text-base leading-8 text-[#26383A]">
          {challenge.scenario}
        </p>

        <div className="mt-8 border-t border-[#e8eeeb] pt-7">
          <p className="text-sm font-semibold text-[#237D78]">
            YOUR QUESTION
          </p>

          <h3 className="mt-3 text-xl font-semibold leading-8 text-[#26383A]">
            {challenge.question}
          </h3>

          <div className="mt-6 space-y-3">
            {challenge.options.map((option, index) => {
              const isSelected = selectedOption === index;

              return (
                <button
                  key={index}
                  type="button"
                  disabled={Boolean(result) || submitting}
                  onClick={() => setSelectedOption(index)}
                  className={`flex w-full items-start gap-4 rounded-lg border p-4 text-left transition ${
                    isSelected
                      ? 'border-[#237D78] bg-[#edf6f3]'
                      : 'border-[#dce4df] hover:border-[#237D78] hover:bg-[#f8faf8]'
                  } ${
                    result
                      ? 'cursor-default'
                      : 'cursor-pointer'
                  }`}
                >
                  <span
                    className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-sm font-semibold ${
                      isSelected
                        ? 'bg-[#123F46] text-white'
                        : 'bg-[#eef2ef] text-[#526563]'
                    }`}
                  >
                    {String.fromCharCode(65 + index)}
                  </span>

                  <span className="pt-1 text-sm leading-6 text-[#26383A]">
                    {option}
                  </span>
                </button>
              );
            })}
          </div>

          {!result && (
            <button
              type="button"
              onClick={handleSubmit}
              disabled={selectedOption === null || submitting}
              className="mt-7 rounded-lg bg-[#123F46] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#1b5960] disabled:cursor-not-allowed disabled:opacity-50"
            >
              {submitting ? 'Submitting...' : 'Submit answer'}
            </button>
          )}

          {error && (
            <p role="alert" className="mt-4 text-sm text-red-700">
              {error}
            </p>
          )}
        </div>
      </section>

      {result && (
        <section
          aria-live="polite"
          className="rounded-xl border border-[#dce4df] bg-white p-6 sm:p-8"
        >
          <p className="text-sm font-semibold text-[#237D78]">
            CHALLENGE RESULT
          </p>

          <h3 className="mt-3 text-2xl font-semibold text-[#26383A]">
            {result.is_correct
              ? 'Correct answer!'
              : 'Good attempt. Keep learning!'}
          </h3>

          <p className="mt-2 text-sm leading-6 text-[#64748b]">
            {result.is_correct
              ? `You earned ${result.points_awarded} points for this challenge.`
              : 'No points were awarded this time. Review the explanation to understand the safest response.'}
          </p>

          <div className="mt-6 rounded-lg bg-[#f5f5ef] p-5">
            <h4 className="font-semibold text-[#26383A]">
              Why this is the safest response
            </h4>

            <p className="mt-3 text-sm leading-7 text-[#526563]">
              {challenge.explanation}
            </p>
          </div>

          <p className="mt-5 text-xs text-[#64748b]">
            Your attempt has been saved. You can try the next daily challenge
            when it becomes available.
          </p>
        </section>
      )}
    </div>
  );
}
