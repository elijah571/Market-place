import { useState } from 'react';
import { Link } from 'react-router-dom';
import { toast } from 'react-toastify';
import AddRounded from '@mui/icons-material/AddRounded';
import { useAdminProducts, useDeleteProduct } from '../../api/products';
import { formatCurrency } from '../../utils/formatters';
import { productImageUrl, productId } from '../../utils/product';
import { useDebouncedValue } from '../../utils/useDebouncedValue';
import StatusPill from '../../components/ui/StatusPill';
import ConfirmDialog from '../../components/ui/ConfirmDialog';
import Pagination from '../../components/ui/Pagination';
import { HttpState, EmptyState } from '../../components/ui/states';

export default function Products() {
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [toDelete, setToDelete] = useState(null);
  const keyword = useDebouncedValue(search, 350);

  const query = useAdminProducts({ keyword: keyword || undefined, page });
  const deleteProduct = useDeleteProduct();

  const items = query.data?.items || [];
  const meta = query.data?.meta || {};

  const handleDelete = async () => {
    if (!toDelete) return;
    try {
      await deleteProduct.mutateAsync(productId(toDelete));
      toast.success('Product deleted');
      setToDelete(null);
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Could not delete product.');
    }
  };

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-display text-2xl font-extrabold text-brand">Products</h1>
        <Link to="/admin/products/new" className="btn-primary">
          <AddRounded style={{ fontSize: 18 }} />
          Add product
        </Link>
      </div>

      <div className="mt-6 max-w-sm">
        <input
          className="field"
          placeholder="Search by name or SKU"
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(1);
          }}
        />
      </div>

      {query.isError ? (
        <div className="mt-6">
          <HttpState status={query.error?.response?.status} onRetry={query.refetch} />
        </div>
      ) : query.isLoading ? (
        <div className="card mt-4 h-72 animate-pulse" />
      ) : items.length === 0 ? (
        <div className="mt-6">
          <EmptyState
            title="No products found"
            description="Try a different search, or add your first product."
            action={
              <Link to="/admin/products/new" className="btn-primary">
                Add product
              </Link>
            }
          />
        </div>
      ) : (
        <>
          <div className="card mt-4 p-0">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[720px] text-left">
                <thead>
                  <tr className="border-b border-line text-[12.5px] font-semibold text-ink/50">
                    <th className="px-5 py-3 font-semibold">Product</th>
                    <th className="px-5 py-3 font-semibold">SKU</th>
                    <th className="px-5 py-3 font-semibold">Price</th>
                    <th className="px-5 py-3 font-semibold">Stock</th>
                    <th className="px-5 py-3 font-semibold">Status</th>
                    <th className="px-5 py-3 text-right font-semibold">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {items.map((p) => {
                    const low = (p.stock ?? 0) <= 5;
                    return (
                      <tr key={productId(p)} className="border-b border-line last:border-0">
                        <td className="px-5 py-3">
                          <div className="flex items-center gap-3">
                            <img
                              src={productImageUrl(p)}
                              alt={p.name}
                              className="h-10 w-10 rounded-[8px] bg-mist object-cover"
                            />
                            <span className="truncate text-sm text-ink">{p.name}</span>
                          </div>
                        </td>
                        <td className="px-5 py-3 text-ink/70">
                          {p.variants?.[0]?.sku || p.slug || '—'}
                        </td>
                        <td className="px-5 py-3 text-ink">{formatCurrency(p.price)}</td>
                        <td className="px-5 py-3 text-ink">{p.stock ?? 0}</td>
                        <td className="px-5 py-3">
                          <StatusPill status={low ? 'Low stock' : 'Live'} />
                        </td>
                        <td className="px-5 py-3">
                          <div className="flex justify-end gap-2">
                            <Link
                              to={`/admin/products/${productId(p)}/edit`}
                              className="btn-secondary btn-sm"
                            >
                              Edit
                            </Link>
                            <button
                              type="button"
                              className="btn-destructive btn-sm"
                              onClick={() => setToDelete(p)}
                            >
                              Delete
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          <div className="mt-4">
            <Pagination
              page={meta.currentPage || page}
              totalPages={meta.totalPage || 1}
              onChange={setPage}
            />
          </div>
        </>
      )}

      <ConfirmDialog
        open={Boolean(toDelete)}
        title="Delete product?"
        description={
          toDelete
            ? `Delete '${toDelete.name}'? It disappears from the shop. This cannot be undone.`
            : ''
        }
        confirmLabel="Delete"
        cancelLabel="Keep"
        destructive
        busy={deleteProduct.isPending}
        onConfirm={handleDelete}
        onCancel={() => setToDelete(null)}
      />
    </div>
  );
}
