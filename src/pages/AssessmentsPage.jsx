import { images } from "../assets/images";
import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import {
  getCurrentAssessment,
  getAssessmentQuestions,
  getAssessmentAttempt,
  submitAssessment,
} from '../services/assessmentService';

export default function AssessmentsPage() {
  const { user } = useAuth();

  const [assessment, setAssessment] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [answers, setAnswers] = useState({});
  const [currentIndex, setCurrentIndex] = useState(0);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;

    async function loadAssessment() {
      try {
        setLoading(true);
        setError('');

        const currentAssessment = await getCurrentAssessment();

        if (!active) return;

        if (!currentAssessment) {
          setAssessment(null);
          return;
        }

        const [questionData, previousAttempt] = await Promise.all([
          getAssessmentQuestions(currentAssessment.id),
          getAssessmentAttempt(user.id, currentAssessment.id),
        ]);

        if (!active) return;

        setAssessment(currentAssessment);
        setQuestions(questionData);

        if (previousAttempt) {
          setResult(previousAttempt);

          const previousAnswers = {};

          for (const item of previousAttempt.review ?? []) {
            previousAnswers[item.question_id] = item.selected_option;
          }

          setAnswers(previousAnswers);
        }
      } catch (err) {
        console.error('Assessment loading failed:', err);

        if (active) {
          setError('Unable to load the weekly assessment. Please try again.');
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    loadAssessment();

    return () => {
      active = false;
    };
  }, [user]);

  const currentQuestion = questions[currentIndex];

  const answeredCount = questions.filter(
    (question) => Number.isInteger(answers[question.id])
  ).length;

  const allAnswered =
    questions.length > 0 && answeredCount === questions.length;

  async function handleSubmit() {
    if (!allAnswered || submitting || result || !assessment) return;

    try {
      setSubmitting(true);
      setError('');

      const submittedAnswers = questions.map((question) => ({
        question_id: question.id,
        selected_option: answers[question.id],
      }));

      const response = await submitAssessment(
        assessment.id,
        submittedAnswers
      );

      setResult(response);
    } catch (err) {
      console.error('Assessment submission failed:', err);
      setError(
        err.message || 'Unable to submit your assessment. Please try again.'
      );
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <p className="text-[#64748b]">Loading weekly assessment...</p>
      </div>
    );
  }

  if (error && !assessment) {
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

  if (!assessment) {
    return (
      <div className="rounded-xl border border-[#dce4df] bg-white p-8 text-center">
        <p className="text-sm font-medium text-[#237D78]">
          WEEKLY ASSESSMENT
        </p>
        <h1 className="mt-3 text-2xl font-semibold text-[#26383A]">
          No assessment available
        </h1>
        <p className="mt-3 text-sm leading-6 text-[#64748b]">
          This week's assessment has not been published yet. Please check back
          soon.
        </p>
      </div>
    );
  }

  if (questions.length === 0) {
    return (
      <div className="rounded-xl border border-[#dce4df] bg-white p-8 text-center">
        <h1 className="text-xl font-semibold text-[#26383A]">
          Assessment questions are not available
        </h1>
        <p className="mt-3 text-sm text-[#64748b]">
          Please try again later.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <header>
        <p className="text-sm font-medium tracking-wide text-[#237D78]">
          CHECK YOUR UNDERSTANDING
        </p>

        <h1 className="mt-2 text-3xl font-semibold text-[#26383A]">
          Weekly Assessments
        </h1>

        <p className="mt-2 max-w-2xl text-sm leading-6 text-[#64748b]">
          Review what you've learned and evaluate your understanding of
          important digital safety practices.
        </p>
      </header>

      <section
        className="rounded-2xl bg-cover bg-center p-6 text-white sm:p-8"
        style={{
          backgroundImage: `linear-gradient(90deg, rgba(18,63,70,0.96), rgba(18,63,70,0.72)), url(${images.studentLearning})`,
        }}
      >
        <div className="flex flex-wrap items-start justify-between gap-5">
          <div>
            <p className="text-sm font-medium text-white/65">
              THIS WEEK'S ASSESSMENT
            </p>

            <h2 className="mt-2 text-2xl font-semibold">
              {assessment.title}
            </h2>

            <p className="mt-3 max-w-2xl text-sm leading-7 text-white/75">
              {assessment.description}
            </p>
          </div>

          <div className="rounded-lg bg-white/10 px-5 py-3">
            <p className="text-xs text-white/65">Total questions</p>
            <p className="mt-1 text-2xl font-semibold">
              {questions.length}
            </p>
          </div>
        </div>

        <div className="mt-7 flex flex-wrap gap-5 border-t border-white/20 pt-5 text-sm">
          <p>
            <span className="text-white/60">Total marks: </span>
            <strong>
              {questions.reduce((sum, question) => sum + question.points, 0)}
            </strong>
          </p>

          <p>
            <span className="text-white/60">Passing score: </span>
            <strong>60%</strong>
          </p>

          <p>
            <span className="text-white/60">Your progress: </span>
            <strong>{answeredCount}/{questions.length} answered</strong>
          </p>
        </div>
      </section>

      {!result && (
        <section className="rounded-xl border border-[#dce4df] bg-white p-6 sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm font-semibold text-[#237D78]">
              QUESTION {currentIndex + 1} OF {questions.length}
            </p>

            <p className="text-sm text-[#64748b]">
              {currentQuestion.points} marks
            </p>
          </div>

          <div className="mt-4 h-2 overflow-hidden rounded-full bg-[#e9efeb]">
            <div
              className="h-full rounded-full bg-[#237D78] transition-all"
              style={{
                width: `${(answeredCount / questions.length) * 100}%`,
              }}
            />
          </div>

          <h2 className="mt-8 text-xl font-semibold leading-8 text-[#26383A]">
            {currentQuestion.question_text}
          </h2>

          <div className="mt-6 space-y-3">
            {currentQuestion.options.map((option, index) => {
              const selected = answers[currentQuestion.id] === index;

              return (
                <button
                  key={index}
                  type="button"
                  onClick={() =>
                    setAnswers((previous) => ({
                      ...previous,
                      [currentQuestion.id]: index,
                    }))
                  }
                  className={`flex w-full items-start gap-4 rounded-lg border p-4 text-left transition ${
                    selected
                      ? 'border-[#237D78] bg-[#edf6f3]'
                      : 'border-[#dce4df] hover:border-[#237D78] hover:bg-[#f8faf8]'
                  }`}
                >
                  <span
                    className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-sm font-semibold ${
                      selected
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

          <div className="mt-8 flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              disabled={currentIndex === 0}
              onClick={() => setCurrentIndex((index) => index - 1)}
              className="rounded-lg border border-[#d5dedb] px-5 py-3 text-sm font-semibold text-[#26383A] hover:bg-[#f5f5ef] disabled:cursor-not-allowed disabled:opacity-40"
            >
              Previous
            </button>

            {currentIndex < questions.length - 1 ? (
              <button
                type="button"
                onClick={() => setCurrentIndex((index) => index + 1)}
                className="rounded-lg bg-[#123F46] px-5 py-3 text-sm font-semibold text-white hover:bg-[#1b5960]"
              >
                Next question
              </button>
            ) : (
              <button
                type="button"
                onClick={handleSubmit}
                disabled={!allAnswered || submitting}
                className="rounded-lg bg-[#123F46] px-6 py-3 text-sm font-semibold text-white hover:bg-[#1b5960] disabled:cursor-not-allowed disabled:opacity-50"
              >
                {submitting ? 'Submitting...' : 'Submit assessment'}
              </button>
            )}
          </div>

          {!allAnswered && currentIndex === questions.length - 1 && (
            <p className="mt-4 text-sm text-[#64748b]">
              Answer all {questions.length} questions before submitting.
            </p>
          )}

          {error && (
            <p role="alert" className="mt-4 text-sm text-red-700">
              {error}
            </p>
          )}
        </section>
      )}

      {result && (
        <section className="space-y-6">
          <div className="rounded-xl border border-[#dce4df] bg-white p-6 sm:p-8">
            <p className="text-sm font-semibold text-[#237D78]">
              ASSESSMENT RESULT
            </p>

            <h2 className="mt-3 text-2xl font-semibold text-[#26383A]">
              {result.passed
                ? 'Assessment passed!'
                : 'Assessment completed'}
            </h2>

            <p className="mt-2 text-sm leading-6 text-[#64748b]">
              {result.passed
                ? 'Good work. You have demonstrated a solid understanding of these digital safety concepts.'
                : 'Review the explanations below to strengthen your understanding before the next assessment.'}
            </p>

            <div className="mt-7 grid gap-4 sm:grid-cols-3">
              <div className="rounded-lg bg-[#f5f5ef] p-5">
                <p className="text-sm text-[#64748b]">Your score</p>
                <p className="mt-2 text-2xl font-semibold text-[#26383A]">
                  {result.score}/{result.max_score}
                </p>
              </div>

              <div className="rounded-lg bg-[#f5f5ef] p-5">
                <p className="text-sm text-[#64748b]">Percentage</p>
                <p className="mt-2 text-2xl font-semibold text-[#26383A]">
                  {Number(result.percentage).toFixed(1)}%
                </p>
              </div>

              <div className="rounded-lg bg-[#f5f5ef] p-5">
                <p className="text-sm text-[#64748b]">Result</p>
                <p className="mt-2 text-2xl font-semibold text-[#26383A]">
                  {result.passed ? 'Passed' : 'Not passed'}
                </p>
              </div>
            </div>

            {result.already_attempted && (
              <p className="mt-5 text-xs text-[#64748b]">
                This is your previously saved assessment result.
              </p>
            )}
          </div>

          <div>
            <h2 className="text-xl font-semibold text-[#26383A]">
              Answer review
            </h2>

            <p className="mt-2 text-sm text-[#64748b]">
              Review each question and understand the correct answer.
            </p>

            <div className="mt-5 space-y-4">
              {(result.review ?? []).map((item, index) => (
                <article
                  key={item.question_id}
                  className="rounded-xl border border-[#dce4df] bg-white p-6"
                >
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <p className="text-xs font-semibold tracking-wide text-[#237D78]">
                      QUESTION {index + 1}
                    </p>

                    <span
                      className={`rounded-md px-3 py-1 text-xs font-semibold ${
                        item.is_correct
                          ? 'bg-[#edf6f3] text-[#237D78]'
                          : 'bg-[#fff3e8] text-[#9a5b20]'
                      }`}
                    >
                      {item.is_correct ? 'Correct' : 'Incorrect'}
                    </span>
                  </div>

                  <h3 className="mt-3 font-semibold leading-7 text-[#26383A]">
                    {item.question}
                  </h3>

                  <p className="mt-4 text-sm text-[#64748b]">
                    Your answer: Option {String.fromCharCode(65 + item.selected_option)}
                  </p>

                  <p className="mt-2 text-sm font-semibold text-[#237D78]">
                    Correct answer: Option {String.fromCharCode(65 + item.correct_option)}
                  </p>

                  <div className="mt-4 rounded-lg bg-[#f5f5ef] p-4">
                    <p className="text-sm leading-7 text-[#526563]">
                      {item.explanation}
                    </p>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
