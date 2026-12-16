import StarRounded from '@mui/icons-material/StarRounded';
import StarHalfRounded from '@mui/icons-material/StarHalfRounded';
import StarBorderRounded from '@mui/icons-material/StarBorderRounded';

export default function Rating({ value = 0, size = 18, showValue = true, className = '' }) {
  const rounded = Math.round(value * 2) / 2;
  const stars = [1, 2, 3, 4, 5].map((i) => {
    if (rounded >= i) return 'full';
    if (rounded >= i - 0.5) return 'half';
    return 'empty';
  });

  return (
    <span className={`inline-flex items-center gap-1 ${className}`}>
      <span className="inline-flex text-marigold" aria-hidden>
        {stars.map((type, idx) =>
          type === 'full' ? (
            <StarRounded key={idx} style={{ fontSize: size }} />
          ) : type === 'half' ? (
            <StarHalfRounded key={idx} style={{ fontSize: size }} />
          ) : (
            <StarBorderRounded key={idx} style={{ fontSize: size }} className="text-ink/25" />
          )
        )}
      </span>
      {showValue ? (
        <span className="text-[12.5px] font-semibold text-ink/70">{Number(value).toFixed(1)}</span>
      ) : null}
    </span>
  );
}
