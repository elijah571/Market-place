import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import ProductCard from '../../components/product/ProductCard';
import Pagination from '../../components/ui/Pagination';
import { ProductSkeletonGrid, HttpState, EmptyState } from '../../components/ui/states';
import { useProducts, useProductMeta } from '../../api/products';
import { useWishlistToggle } from '../../hooks/useWishlistToggle';

const SORTS = [
  { value: 'popular', label: 'Most popular' },
  { value: 'newest', label: 'Newest' },
  { value: 'priceAsc', label: 'Price: low to high' },
  { value: 'priceDesc', label: 'Price: high to low' },
  { value: 'ratingDesc', label: 'Top rated' },
];

export default function Catalog() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { isWishlisted, onToggle } = useWishlistToggle();

  const keyword = searchParams.get('keyword') || '';
  const [filters, setFilters] = useState({
    category: searchParams.get('category') || '',
    priceMin: '',
    priceMax: '',
    ratingMin: '',
    inStock: false,
    sort: searchParams.get('sort') || 'popular',
    page: 1,
  });

  // Keep category/sort in sync if the URL changes (e.g. header search) by
  // adjusting state during render — the React-recommended pattern over an effect.
  const urlCategory = searchParams.get('category') || '';
  const urlSort = searchParams.get('sort') || '';
  const [prevUrl, setPrevUrl] = useState({ category: urlCategory, sort: urlSort });
  if (prevUrl.category !== urlCategory || prevUrl.sort !== urlSort) {
    setPrevUrl({ category: urlCategory, sort: urlSort });
    setFilters((f) => ({
      ...f,
      category: urlCategory,
      sort: urlSort || f.sort,
      page: 1,
    }));
  }

  const queryFilters = useMemo(() => ({ ...filters, keyword, limit: 12 }), [filters, keyword]);
  const products = useProducts(queryFilters);
  const meta = useProductMeta({ keyword });

  const categories = meta.data?.categories || [];
  const priceRange = meta.data?.priceRange || {};
  const items = products.data?.items || [];
  const pageMeta = products.data?.meta || {};

  const update = (patch) => setFilters((f) => ({ ...f, ...patch, page: 1 }));

  const clearFilters = () => {
    setFilters({
      category: '',
      priceMin: '',
      priceMax: '',
      ratingMin: '',
      inStock: false,
      sort: 'popular',
      page: 1,
    });
    setSearchParams(keyword ? { keyword } : {});
  };

  return (
    <div className="flex flex-col gap-6 lg:flex-row">
      {/* Filters */}
      <aside className="shrink-0 lg:w-56">
        <div className="space-y-6 lg:sticky lg:top-20">
          <div>
            <h3 className="mb-2 text-[14px]">Category</h3>
            <div className="space-y-1.5">
              {categories.slice(0, 8).map((cat) => (
                <label key={cat.label} className="flex items-center gap-2 text-[14px] text-ink/80">
                  <input
                    type="checkbox"
                    className="accent-brand"
                    checked={filters.category === cat.label}
                    onChange={() =>
                      update({ category: filters.category === cat.label ? '' : cat.label })
                    }
                  />
                  {cat.label} <span className="text-ink/40">({cat.count})</span>
                </label>
              ))}
              {!categories.length ? <p className="text-[12.5px] text-ink/40">No categories</p> : null}
            </div>
          </div>

          <div>
            <h3 className="mb-2 text-[14px]">Price</h3>
            <div className="flex items-center gap-2">
              <input
                type="number"
                className="field"
                placeholder={priceRange.min != null ? String(priceRange.min) : 'Min'}
                value={filters.priceMin}
                onChange={(e) => update({ priceMin: e.target.value })}
              />
              <input
                type="number"
                className="field"
                placeholder={priceRange.max != null ? String(priceRange.max) : 'Max'}
                value={filters.priceMax}
                onChange={(e) => update({ priceMax: e.target.value })}
              />
            </div>
          </div>

          <div>
            <h3 className="mb-2 text-[14px]">Rating</h3>
            <div className="space-y-1.5 text-[14px] text-ink/80">
              {[4, 3].map((r) => (
                <label key={r} className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    className="accent-brand"
                    checked={filters.ratingMin === r}
                    onChange={() => update({ ratingMin: filters.ratingMin === r ? '' : r })}
                  />
                  {r} stars and up
                </label>
              ))}
            </div>
          </div>

          <div>
            <h3 className="mb-2 text-[14px]">Availability</h3>
            <label className="flex items-center gap-2 text-[14px] text-ink/80">
              <input
                type="checkbox"
                className="accent-brand"
                checked={filters.inStock}
                onChange={(e) => update({ inStock: e.target.checked })}
              />
              In stock only
            </label>
          </div>

          <button type="button" className="btn-secondary w-full" onClick={clearFilters}>
            Clear filters
          </button>
        </div>
      </aside>

      {/* Results */}
      <div className="min-w-0 flex-1">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <h1 className="text-xl">
            {pageMeta.productCount ?? items.length} results
            {keyword ? ` for “${keyword}”` : ''}
          </h1>
          <label className="flex items-center gap-2 text-[12.5px] text-ink/60">
            Sort:
            <select
              className="field w-auto py-1.5"
              value={filters.sort}
              onChange={(e) => update({ sort: e.target.value })}
            >
              {SORTS.map((s) => (
                <option key={s.value} value={s.value}>
                  {s.label}
                </option>
              ))}
            </select>
          </label>
        </div>

        {products.isLoading ? (
          <ProductSkeletonGrid count={12} />
        ) : products.isError ? (
          <HttpState status={products.error?.response?.status} onRetry={products.refetch} />
        ) : items.length === 0 ? (
          <EmptyState
            title="Nothing matched"
            description="Try fewer filters or a shorter search."
            action={
              <button type="button" className="btn-primary" onClick={clearFilters}>
                Clear filters
              </button>
            }
          />
        ) : (
          <>
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
              {items.map((product) => (
                <ProductCard
                  key={product._id}
                  product={product}
                  wishlisted={isWishlisted(product)}
                  onToggleWishlist={onToggle}
                />
              ))}
            </div>
            <div className="mt-6">
              <Pagination
                page={pageMeta.currentPage || filters.page}
                totalPages={pageMeta.totalPage || 1}
                onChange={(page) => setFilters((f) => ({ ...f, page }))}
              />
            </div>
          </>
        )}
      </div>
    </div>
  );
}
