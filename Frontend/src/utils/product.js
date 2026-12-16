/** Helpers that normalise the backend product shape for display. */

export const productImageUrl = (product) => {
  const img = product?.image;
  if (Array.isArray(img)) return img[0]?.url || '';
  if (typeof img === 'string') return img;
  return img?.url || '';
};

export const productImages = (product) => {
  const img = product?.image;
  if (Array.isArray(img)) return img.map((i) => i?.url).filter(Boolean);
  if (typeof img === 'string') return [img];
  if (img?.url) return [img.url];
  return [];
};

export const productCompareAt = (product) =>
  product?.compareAtPrice || product?.comparePrice || product?.mrp || null;

export const productId = (product) => product?._id || product?.id;
