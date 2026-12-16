import { useState } from 'react';
import ImageRounded from '@mui/icons-material/ImageRounded';

const PASTELS = ['#FBEFD3', '#E0F0E8', '#F7E2DF', '#E7E9F6', '#F3F4F9'];

const pastelFor = (seed = '') => {
  let hash = 0;
  for (let i = 0; i < seed.length; i += 1) hash = (hash * 31 + seed.charCodeAt(i)) >>> 0;
  return PASTELS[hash % PASTELS.length];
};

export default function ProductImage({ src, alt = '', seed = '', className = '', rounded = 12 }) {
  const [failed, setFailed] = useState(false);
  const showImg = src && !failed;

  return (
    <div
      className={`flex items-center justify-center overflow-hidden ${className}`}
      style={{ backgroundColor: showImg ? '#fff' : pastelFor(seed || alt), borderRadius: rounded }}
    >
      {showImg ? (
        <img
          src={src}
          alt={alt}
          loading="lazy"
          onError={() => setFailed(true)}
          className="h-full w-full object-cover"
        />
      ) : (
        <ImageRounded className="text-ink/20" style={{ fontSize: 40 }} />
      )}
    </div>
  );
}
