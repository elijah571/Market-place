import { useState } from 'react';
import { Link } from 'react-router-dom';
import { toast } from 'react-toastify';
import { useAdminUsers, useDeleteUser } from '../../api/admin';
import { formatDate } from '../../utils/formatters';
import { useDebouncedValue } from '../../utils/useDebouncedValue';
import ConfirmDialog from '../../components/ui/ConfirmDialog';
import Pagination from '../../components/ui/Pagination';
import { HttpState, EmptyState } from '../../components/ui/states';

export default function Users() {
  const [searchInput, setSearchInput] = useState('');
  const [page, setPage] = useState(1);
  const [toDelete, setToDelete] = useState(null);
  const search = useDebouncedValue(searchInput, 350);

  const query = useAdminUsers({ search: search || undefined, page });
  const deleteUser = useDeleteUser();

  const items = query.data?.items || [];
  const meta = query.data?.meta || {};

  const handleDelete = async () => {
    if (!toDelete) return;
    try {
      await deleteUser.mutateAsync(toDelete._id);
      toast.success('User deleted');
      setToDelete(null);
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Could not delete user.');
    }
  };

  return (
    <div>
      <h1 className="font-display text-2xl font-extrabold text-brand">Users</h1>

      <div className="mt-6 max-w-sm">
        <input
          className="field"
          placeholder="Search by name or email"
          value={searchInput}
          onChange={(e) => {
            setSearchInput(e.target.value);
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
          <EmptyState title="No users found" description="Try a different search." />
        </div>
      ) : (
        <>
          <div className="card mt-4 p-0">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[680px] text-left">
                <thead>
                  <tr className="border-b border-line text-[12.5px] font-semibold text-ink/50">
                    <th className="px-5 py-3 font-semibold">Name</th>
                    <th className="px-5 py-3 font-semibold">Email</th>
                    <th className="px-5 py-3 font-semibold">Role</th>
                    <th className="px-5 py-3 font-semibold">Joined</th>
                    <th className="px-5 py-3 text-right font-semibold">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {items.map((u) => (
                    <tr key={u._id} className="border-b border-line last:border-0">
                      <td className="px-5 py-3 text-ink">{u.name}</td>
                      <td className="px-5 py-3 text-ink/70">{u.email}</td>
                      <td className="px-5 py-3">
                        <span className={u.role === 'admin' ? 'pill-processing' : 'pill-shipped'}>
                          {u.role === 'admin' ? 'Admin' : 'Customer'}
                        </span>
                      </td>
                      <td className="px-5 py-3 text-ink/70">{formatDate(u.createdAt)}</td>
                      <td className="px-5 py-3">
                        <div className="flex justify-end gap-2">
                          <Link to={`/admin/users/${u._id}`} className="btn-secondary btn-sm">
                            View
                          </Link>
                          <button
                            type="button"
                            className="btn-destructive btn-sm"
                            onClick={() => setToDelete(u)}
                          >
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="mt-4">
            <Pagination
              page={meta.page || page}
              totalPages={meta.totalPage || 1}
              onChange={setPage}
            />
          </div>
        </>
      )}

      <ConfirmDialog
        open={Boolean(toDelete)}
        title="Delete user?"
        description={
          toDelete ? `Delete '${toDelete.name}'? This cannot be undone.` : ''
        }
        confirmLabel="Delete"
        cancelLabel="Keep"
        destructive
        busy={deleteUser.isPending}
        onConfirm={handleDelete}
        onCancel={() => setToDelete(null)}
      />
    </div>
  );
}
