import { Link } from 'react-router-dom';

const PLATFORM_AREAS = [
  {
    title: 'Learning Centre',
    description:
      'Structured modules and daily lessons covering online privacy, phishing defense, and account security.',
    to: '/learning-centre',
  },
  {
    title: 'Challenges & Assessments',
    description:
      'Scenario-based exercises and weekly mastery checks designed to build practical decision-making skills.',
    to: '/challenges',
  },
  {
    title: 'Message Analyzer',
    description:
      'Evaluate suspicious messages and learn to recognize social engineering patterns safely.',
    to: '/message-analyzer',
  },
  {
    title: 'AI Learning Assistant',
    description:
      'Guided educational support to clarify digital safety concepts as you progress.',
    to: '/ai-assistant',
  },
];

export default function HomePage() {
  return (
    <div className="space-y-12">
      <section className="rounded-lg border border-border bg-surface p-6 sm:p-10">
        <p className="text-xs font-semibold uppercase tracking-wider text-brand">
          Digital Safety Education Platform
        </p>
        <h1 className="mt-3 max-w-2xl text-3xl font-semibold tracking-tight text-text-primary sm:text-4xl">
          Build practical skills for safer digital habits.
        </h1>
        <p className="mt-4 max-w-2xl text-base text-text-secondary sm:text-lg">
          DigitalSafetyEcosystem combines structured lessons, scenario
          challenges, and guided feedback to help learners recognize online
          risks and protect their accounts and data.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link
            to="/learning-centre"
            className="rounded-md bg-brand px-4 py-2.5 text-sm font-medium text-brand-contrast transition-colors hover:bg-brand-hover"
          >
            Browse Learning Centre
          </Link>
          <Link
            to="/dashboard"
            className="rounded-md border border-border bg-surface px-4 py-2.5 text-sm font-medium text-text-primary transition-colors hover:bg-surface-muted"
          >
            Open Dashboard
          </Link>
        </div>
      </section>

      <section aria-labelledby="platform-areas-heading">
        <div className="mb-5">
          <h2
            id="platform-areas-heading"
            className="text-xl font-semibold tracking-tight text-text-primary"
          >
            Core Platform Areas
          </h2>
          <p className="mt-1 text-sm text-text-secondary">
            Explore the planned learning modules and tools as they are rolled
            out incrementally.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          {PLATFORM_AREAS.map((area) => (
            <Link
              key={area.to}
              to={area.to}
              className="group rounded-lg border border-border bg-surface p-5 transition-colors hover:border-border-strong hover:bg-surface-muted/40"
            >
              <h3 className="text-base font-semibold text-text-primary group-hover:text-brand">
                {area.title}
              </h3>
              <p className="mt-2 text-sm text-text-secondary">
                {area.description}
              </p>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
