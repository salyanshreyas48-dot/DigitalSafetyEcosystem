import { Link } from 'react-router-dom';

export default function NotFoundPage() {
  return (
    <section className="mx-auto max-w-xl rounded-lg border border-border bg-surface p-6 sm:p-8">
      <p className="text-xs font-semibold uppercase tracking-wider text-text-muted">
        404
      </p>
      <h1 className="mt-2 text-2xl font-semibold tracking-tight text-text-primary">
        Page not found
      </h1>
      <p className="mt-2 text-base text-text-secondary">
        The page you requested does not exist or has moved.
      </p>
      <div className="mt-6">
        <Link
          to="/"
          className="inline-block rounded-md bg-brand px-4 py-2 text-sm font-medium text-brand-contrast transition-colors hover:bg-brand-hover"
        >
          Return Home
        </Link>
      </div>
    </section>
  );
}
