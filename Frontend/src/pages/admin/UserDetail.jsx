import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { toast } from 'react-toastify';
import {
  useAdminUser,
  useUpdateUserProfile,
  useDeleteUser,
} from '../../api/admin';
import ConfirmDialog from '../../components/ui/ConfirmDialog';
import { HttpState } from '../../components/ui/states';

const splitName = (name = '') => {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  return { first: parts[0] || '', last: parts.slice(1).join(' ') };
};

export default function UserDetail() {
  const { id } = useParams();
  const navigate = useNavigate();

  const query = useAdminUser(id);
  const updateUser = useUpdateUserProfile();
  const deleteUser = useDeleteUser();

  const user = query.data;

  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [role, setRole] = useState('user');
  const [seededId, setSeededId] = useState(null);
  const [confirmOpen, setConfirmOpen] = useState(false);

  // Seed the form once the user arrives (adjust-state-during-render pattern).
  if (user && user._id !== seededId) {
    const { first, last } = splitName(user.name || '');
    setSeededId(user._id);
    setFirstName(first);
    setLastName(last);
    setEmail(user.email || '');
    setPhone(user.phoneNo ? String(user.phoneNo) : '');
    setRole(user.role || 'user');
  }

  if (query.isLoading) {
    return (
      <div>
        <h1 className="font-display text-2xl font-extrabold text-brand">User</h1>
        <div className="card mt-6 h-72 animate-pulse" />
      </div>
    );
  }

  if (query.isError || !user) {
    return (
      <div>
        <h1 className="font-display text-2xl font-extrabold text-brand">User</h1>
        <div className="mt-6">
          <HttpState status={query.error?.response?.status} onRetry={query.refetch} />
        </div>
      </div>
    );
  }

  const handleSave = async (e) => {
    e.preventDefault();
    const name = `${firstName.trim()} ${lastName.trim()}`.trim();
    if (!name) {
      toast.error('Please enter a name.');
      return;
    }
    try {
      await updateUser.mutateAsync({ userId: id, name, email: email.trim(), role });
      toast.success('User saved');
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Could not save user.');
    }
  };

  const handleDelete = async () => {
    try {
      await deleteUser.mutateAsync(id);
      toast.success('User deleted');
      navigate('/admin/users');
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Could not delete user.');
      setConfirmOpen(false);
    }
  };

  const orderCount = user.ordersCount ?? user.orders?.length;
  const lifetimeValue = user.lifetimeValue;

  return (
    <div>
      <h1 className="font-display text-2xl font-extrabold text-brand">{user.name}</h1>

      <div className="mt-6 grid gap-4 lg:grid-cols-3">
        <form onSubmit={handleSave} className="card p-6 lg:col-span-2">
          <h2 className="font-display text-lg text-ink">Profile</h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <div>
              <label className="field-label" htmlFor="firstName">
                First name
              </label>
              <input
                id="firstName"
                className="field"
                value={firstName}
                onChange={(e) => setFirstName(e.target.value)}
              />
            </div>
            <div>
              <label className="field-label" htmlFor="lastName">
                Last name
              </label>
              <input
                id="lastName"
                className="field"
                value={lastName}
                onChange={(e) => setLastName(e.target.value)}
              />
            </div>
            <div>
              <label className="field-label" htmlFor="email">
                Email
              </label>
              <input
                id="email"
                type="email"
                className="field"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
            <div>
              <label className="field-label" htmlFor="phone">
                Phone
              </label>
              <input
                id="phone"
                className="field"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
              />
            </div>
            <div className="sm:col-span-2">
              <label className="field-label" htmlFor="role">
                Role
              </label>
              <select
                id="role"
                className="field"
                value={role}
                onChange={(e) => setRole(e.target.value)}
              >
                <option value="user">Customer</option>
                <option value="admin">Admin</option>
              </select>
              <p className="mt-2 rounded-[8px] bg-marigold-soft px-3 py-2 text-[12.5px] text-ink/70">
                Admins can change products, orders and users. Check before saving.
              </p>
            </div>
          </div>

          <div className="mt-6">
            <button type="submit" className="btn-primary" disabled={updateUser.isPending}>
              {updateUser.isPending ? 'Saving…' : 'Save user'}
            </button>
          </div>
        </form>

        <div className="space-y-4">
          <div className="card p-5">
            <p className="text-[12.5px] text-ink/50">Orders</p>
            <p className="mt-1 font-display text-2xl text-ink">
              {orderCount != null ? orderCount : '—'}
            </p>
            {lifetimeValue != null ? (
              <p className="mt-1 text-[12.5px] text-ink/50">Lifetime value {lifetimeValue}</p>
            ) : null}
          </div>

          <div className="card p-5">
            <h2 className="font-display text-lg text-ink">Delete user</h2>
            <p className="mt-2 text-[12.5px] text-ink/50">Removes the account permanently.</p>
            <button
              type="button"
              className="btn-destructive mt-4 w-full"
              onClick={() => setConfirmOpen(true)}
              disabled={deleteUser.isPending}
            >
              Delete user
            </button>
          </div>
        </div>
      </div>

      <ConfirmDialog
        open={confirmOpen}
        title="Delete user?"
        description={`Delete '${user.name}'? This cannot be undone.`}
        confirmLabel="Delete"
        cancelLabel="Keep"
        destructive
        busy={deleteUser.isPending}
        onConfirm={handleDelete}
        onCancel={() => setConfirmOpen(false)}
      />
    </div>
  );
}
