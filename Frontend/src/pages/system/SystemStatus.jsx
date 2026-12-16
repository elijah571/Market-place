import { useHealth, useReady } from '../../api/system';
import StatusPill from '../../components/ui/StatusPill';
import Spinner from '../../components/ui/Spinner';

function ServiceCard({ name, detail, state }) {
  return (
    <div className="card flex items-center justify-between p-5">
      <div>
        <p className="font-semibold text-ink">{name}</p>
        <p className="text-[12.5px] text-ink/55">{detail}</p>
      </div>
      <StatusPill status={state} />
    </div>
  );
}

export default function SystemStatus() {
  const health = useHealth();
  const ready = useReady();

  const apiUp = !health.isError;
  const services = ready.data?.services || {};
  const mongoState = services.mongodb === 'ready' ? 'Up' : ready.isLoading ? 'Pending' : 'Down';
  const redisState =
    services.redis === 'ready' || services.redis === 'disabled'
      ? 'Up'
      : ready.isLoading
        ? 'Pending'
        : 'Down';
  const notReady = ready.data && ready.data.ok === false;

  const checkedAt = health.data?.timestamp
    ? new Date(health.data.timestamp).toLocaleTimeString()
    : '—';

  if (health.isLoading && ready.isLoading) {
    return (
      <div className="grid min-h-[40vh] place-items-center text-brand">
        <Spinner className="h-7 w-7" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl">System status</h1>

      <section>
        <p className="mb-3 font-semibold text-ink">{notReady ? 'Degraded' : 'Normal'}</p>
        <div className="grid gap-4 md:grid-cols-3">
          <ServiceCard
            name="API"
            detail={apiUp ? `Checked ${checkedAt}` : 'Unreachable'}
            state={apiUp ? 'Up' : 'Down'}
          />
          <ServiceCard
            name="MongoDB"
            detail={mongoState === 'Up' ? 'Ready' : 'Unavailable'}
            state={mongoState === 'Pending' ? 'Pending' : mongoState}
          />
          <ServiceCard
            name="Redis"
            detail={
              services.redis === 'disabled'
                ? 'Disabled'
                : redisState === 'Up'
                  ? 'Ready'
                  : 'Connection refused'
            }
            state={redisState === 'Pending' ? 'Pending' : redisState}
          />
        </div>
      </section>

      {notReady ? (
        <section>
          <p className="mb-3 font-semibold text-alert">A dependency is down (503)</p>
          <div className="mb-3 rounded-[12px] bg-alert-soft px-4 py-3 text-[14px]">
            <span className="font-semibold text-alert">The API is not ready.</span>{' '}
            <span className="text-ink/70">{ready.data?.message || 'A dependency is unreachable.'}</span>
          </div>
        </section>
      ) : null}
    </div>
  );
}
