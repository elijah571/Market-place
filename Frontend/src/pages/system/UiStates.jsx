import { Link } from 'react-router-dom';
import { StateCard, LoadingCard } from '../../components/ui/states';

/**
 * Page 36 — the shared empty / loading / error patterns used across every
 * screen, shown together as a living reference.
 */
export default function UiStates() {
  return (
    <div className="space-y-4">
      <h1 className="text-2xl">Shared states</h1>
      <p className="text-ink/60">
        The empty, loading and error patterns reused across Kasuwa — including rate limits and
        admin-only routes.
      </p>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {/* Loading */}
        <div className="card p-4">
          <span className="pill-neutral mb-3 inline-block">Loading</span>
          <div className="animate-pulse">
            <div className="mb-4 h-32 rounded-[8px] bg-mist" />
            <div className="mb-2 h-3 w-2/3 rounded bg-mist" />
            <div className="mb-2 h-3 w-1/2 rounded bg-mist" />
            <div className="h-3 w-1/3 rounded bg-mist" />
          </div>
        </div>

        <StateCard
          eyebrow="Empty cart"
          title="Your cart is empty"
          description="Items you add will show up here."
          action={
            <Link to="/search" className="btn-primary">
              Browse products
            </Link>
          }
        />

        <StateCard
          eyebrow="No results"
          title="Nothing matched"
          description="Try fewer filters or a shorter search."
          action={
            <Link to="/search" className="btn-primary">
              Clear filters
            </Link>
          }
        />

        <StateCard
          eyebrow="Offline"
          title="We could not load this"
          description="Check your connection, then try again."
          action={
            <button type="button" className="btn-primary">
              Try again
            </button>
          }
        />

        <StateCard
          eyebrow="429"
          title="Too many attempts"
          description="Wait a few minutes before trying again. Login allows 100 requests in 10 minutes."
        />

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

        <StateCard
          eyebrow="404"
          title="Product not found"
          description="It may have been removed by the seller."
          action={
            <Link to="/search" className="btn-primary">
              See similar items
            </Link>
          }
        />
      </div>

      {/* Bonus: the skeleton grid used by catalog/product lists */}
      <div className="card p-5">
        <span className="pill-neutral mb-4 inline-block">Loading · product grid</span>
        <LoadingCard />
      </div>
    </div>
  );
}
