import CheckRounded from '@mui/icons-material/CheckRounded';

const STEPS = ['Delivery', 'Payment', 'Done'];

export default function CheckoutSteps({ current = 0 }) {
  return (
    <div className="mb-6 flex gap-2">
      {STEPS.map((label, i) => {
        const done = i < current;
        const active = i === current;
        return (
          <span
            key={label}
            className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-[12.5px] font-semibold ${
              done
                ? 'bg-leaf-soft text-leaf'
                : active
                  ? 'bg-brand-soft text-brand'
                  : 'bg-mist text-ink/50'
            }`}
          >
            {done ? <CheckRounded style={{ fontSize: 15 }} /> : null}
            {label}
          </span>
        );
      })}
    </div>
  );
}
