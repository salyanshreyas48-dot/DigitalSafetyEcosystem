import { Link } from 'react-router-dom';

/**
 * Restrained placeholder view for routes scheduled in upcoming phases.
 */
export default function PagePlaceholder({ title, description, phase }) {
  return (
    <section className="mx-auto max-w-3xl rounded-lg border border-border bg-surface p-6 sm:p-8">
      {phase && (
        <p className="text-xs font-semibold uppercase tracking-wider text-brand">
          {phase}
        </p>
      )}
      <h1 className="mt-2 text-2xl font-semibold tracking-tight text-text-primary sm:text-3xl">
        {title}
      </h1>
      <p className="mt-3 text-base text-text-secondary">{description}</p>
      <div className="mt-6 flex flex-wrap gap-3 border-t border-border pt-5">
        <Link
          to="/"
          className="rounded-md border border-border bg-surface px-4 py-2 text-sm font-medium text-text-primary transition-colors hover:bg-surface-muted"
        >
          Back to Home
        </Link>
        <Link
          to="/learning-centre"
          className="rounded-md bg-brand px-4 py-2 text-sm font-medium text-brand-contrast transition-colors hover:bg-brand-hover"
        >
          Explore Learning Centre
        </Link>
      </div>
    </section>
  );
}
