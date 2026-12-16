import { Link } from 'react-router-dom';

/** Generic centered empty/error state card. */
export function StateCard({ eyebrow, title, description, action, className = '' }) {
  return (
    <div className={`card flex flex-col items-center px-6 py-14 text-center ${className}`}>
      {eyebrow ? <span className="pill-neutral mb-3">{eyebrow}</span> : null}
      <h3 className="text-lg">{title}</h3>
      {description ? <p className="mt-1.5 max-w-sm text-ink/60">{description}</p> : null}
      {action ? <div className="mt-5">{action}</div> : null}
    </div>
  );
}

export function LoadingCard({ className = '' }) {
  return (
    <div className={`card animate-pulse p-4 ${className}`}>
      <div className="mb-4 h-40 rounded-[8px] bg-mist" />
      <div className="mb-2 h-3 w-2/3 rounded bg-mist" />
      <div className="mb-2 h-3 w-1/2 rounded bg-mist" />
      <div className="h-3 w-1/3 rounded bg-mist" />
    </div>
  );
}

export function ProductSkeletonGrid({ count = 8 }) {
  return (
    <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="animate-pulse">
          <div className="aspect-square w-full rounded-[12px] bg-mist" />
          <div className="mt-3 h-3 w-3/4 rounded bg-mist" />
          <div className="mt-2 h-3 w-1/3 rounded bg-mist" />
        </div>
      ))}
    </div>
  );
}

export function EmptyState({ title, description, action }) {
  return <StateCard title={title} description={description} action={action} />;
}

export function ErrorState({ onRetry, title = 'We could not load this', description }) {
  return (
    <StateCard
      eyebrow="Offline"
      title={title}
      description={description || 'Check your connection, then try again.'}
      action={
        onRetry ? (
          <button type="button" className="btn-primary" onClick={onRetry}>
            Try again
          </button>
        ) : null
      }
    />
  );
}

/** Maps an axios error to the shared HTTP state screens (page 36). */
export function HttpState({ status, onRetry }) {
  if (status === 429)
    return (
      <StateCard
        eyebrow="429"
        title="Too many attempts"
        description="Wait a few minutes before trying again."
      />
    );
  if (status === 401)
    return (
      <StateCard
        eyebrow="401"
        title="Log in to continue"
        description="You will return to this page afterwards."
        action={
          <Link to="/login" className="btn-primary">
            Log in
          </Link>
        }
      />
    );
  if (status === 403)
    return (
      <StateCard
        eyebrow="403"
        title="Admins only"
        description="Your account does not have access to this page."
        action={
          <Link to="/" className="btn-primary">
            Go to shop
          </Link>
        }
      />
    );
  if (status === 404)
    return (
      <StateCard
        eyebrow="404"
        title="Not found"
        description="It may have been removed by the seller."
        action={
          <Link to="/search" className="btn-primary">
            See similar items
          </Link>
        }
      />
    );
  return <ErrorState onRetry={onRetry} />;
}

/** Decide which state to render for a react-query result. */
export function QueryBoundary({ query, loading, children, onRetry }) {
  if (query.isLoading) return loading || <ProductSkeletonGrid />;
  if (query.isError)
    return <HttpState status={query.error?.response?.status} onRetry={onRetry || query.refetch} />;
  return children;
}
