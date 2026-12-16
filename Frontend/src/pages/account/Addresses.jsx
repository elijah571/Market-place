import { useState } from 'react';
import { toast } from 'react-toastify';
import AddRounded from '@mui/icons-material/AddRounded';
import PlaceRounded from '@mui/icons-material/PlaceRounded';
import {
  useAddresses,
  useAddAddress,
  useUpdateAddress,
  useRemoveAddress,
} from '../../api/account';
import ConfirmDialog from '../../components/ui/ConfirmDialog';
import { EmptyState, HttpState } from '../../components/ui/states';

const EMPTY = {
  label: '',
  address: '',
  city: '',
  state: '',
  country: '',
  pinCode: '',
  phoneNo: '',
};

function AddressForm({ initial, onCancel, onSave, busy }) {
  const [form, setForm] = useState({ ...EMPTY, ...initial });
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const submit = (e) => {
    e.preventDefault();
    if (!form.address.trim() || !form.city.trim()) {
      toast.error('Street and city are required.');
      return;
    }
    onSave({
      label: form.label.trim() || 'Address',
      address: form.address.trim(),
      city: form.city.trim(),
      state: form.state.trim(),
      country: form.country.trim(),
      pinCode: form.pinCode ? Number(form.pinCode) : undefined,
      phoneNo: form.phoneNo ? Number(form.phoneNo) : undefined,
    });
  };

  return (
    <form onSubmit={submit} className="card p-6">
      <h2 className="font-display text-lg font-bold text-ink">
        {initial?._id ? 'Edit address' : 'Add address'}
      </h2>
      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <label className="field-label">Label</label>
          <input className="field" value={form.label} onChange={set('label')} placeholder="Home" />
        </div>
        <div className="sm:col-span-2">
          <label className="field-label">Street</label>
          <input
            className="field"
            value={form.address}
            onChange={set('address')}
            placeholder="12 Market Road"
            required
          />
        </div>
        <div>
          <label className="field-label">City</label>
          <input className="field" value={form.city} onChange={set('city')} required />
        </div>
        <div>
          <label className="field-label">State</label>
          <input className="field" value={form.state} onChange={set('state')} />
        </div>
        <div>
          <label className="field-label">Country</label>
          <input className="field" value={form.country} onChange={set('country')} />
        </div>
        <div>
          <label className="field-label">Postal code</label>
          <input
            className="field"
            value={form.pinCode}
            onChange={set('pinCode')}
            inputMode="numeric"
          />
        </div>
        <div className="sm:col-span-2">
          <label className="field-label">Phone number</label>
          <input
            className="field"
            value={form.phoneNo}
            onChange={set('phoneNo')}
            inputMode="numeric"
          />
        </div>
      </div>
      <div className="mt-6 flex gap-3">
        <button type="submit" className="btn-primary" disabled={busy}>
          {busy ? 'Saving…' : 'Save'}
        </button>
        <button type="button" className="btn-secondary" onClick={onCancel} disabled={busy}>
          Cancel
        </button>
      </div>
    </form>
  );
}

export default function Addresses() {
  const addressesQuery = useAddresses();
  const addAddress = useAddAddress();
  const updateAddress = useUpdateAddress();
  const removeAddress = useRemoveAddress();

  const [editing, setEditing] = useState(null); // 'new' | address object | null
  const [toRemove, setToRemove] = useState(null);

  const addresses = addressesQuery.data || [];
  const busy = addAddress.isPending || updateAddress.isPending;

  const handleSave = async (payload) => {
    try {
      if (editing && editing !== 'new' && editing._id) {
        await updateAddress.mutateAsync({ id: editing._id, ...payload });
        toast.success('Address updated');
      } else {
        await addAddress.mutateAsync(payload);
        toast.success('Address added');
      }
      setEditing(null);
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Could not save address.');
    }
  };

  const handleRemove = async () => {
    try {
      await removeAddress.mutateAsync(toRemove._id);
      toast.success('Address removed');
      setToRemove(null);
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Could not remove address.');
    }
  };

  return (
    <div>
      <div className="flex items-center justify-between gap-4">
        <h1 className="font-display text-2xl font-extrabold text-brand">Addresses</h1>
        {!editing ? (
          <button type="button" className="btn-primary" onClick={() => setEditing('new')}>
            <AddRounded style={{ fontSize: 18 }} />
            Add address
          </button>
        ) : null}
      </div>

      {editing ? (
        <div className="mt-6">
          <AddressForm
            initial={editing === 'new' ? {} : editing}
            onCancel={() => setEditing(null)}
            onSave={handleSave}
            busy={busy}
          />
        </div>
      ) : null}

      <div className="mt-6">
        {addressesQuery.isLoading ? (
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="card h-40 animate-pulse" />
            <div className="card h-40 animate-pulse" />
          </div>
        ) : addressesQuery.isError ? (
          <HttpState
            status={addressesQuery.error?.response?.status}
            onRetry={addressesQuery.refetch}
          />
        ) : addresses.length === 0 && !editing ? (
          <EmptyState
            title="No saved addresses"
            description="Add an address to speed up checkout."
            action={
              <button type="button" className="btn-primary" onClick={() => setEditing('new')}>
                Add address
              </button>
            }
          />
        ) : (
          <div className="grid gap-4 sm:grid-cols-2">
            {addresses.map((addr) => (
              <div key={addr._id} className="card p-5">
                <div className="flex items-start gap-2">
                  <PlaceRounded className="text-brand" style={{ fontSize: 20 }} />
                  <div className="min-w-0">
                    <h3 className="font-display text-base font-bold text-ink">{addr.label}</h3>
                    <p className="mt-1 text-[13px] text-ink/70">
                      {addr.address}
                      <br />
                      {[addr.city, addr.state].filter(Boolean).join(', ')}
                      {addr.pinCode ? ` ${addr.pinCode}` : ''}
                      <br />
                      {addr.country}
                    </p>
                    {addr.phoneNo ? (
                      <p className="mt-1 text-[12.5px] text-ink/50">{addr.phoneNo}</p>
                    ) : null}
                  </div>
                </div>
                <div className="mt-4 flex gap-2">
                  <button
                    type="button"
                    className="btn-secondary btn-sm"
                    onClick={() => setEditing(addr)}
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    className="btn-ghost btn-sm text-alert"
                    onClick={() => setToRemove(addr)}
                  >
                    Remove
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <ConfirmDialog
        open={Boolean(toRemove)}
        title="Remove address"
        description={toRemove ? `Remove '${toRemove.label}'? This cannot be undone.` : ''}
        confirmLabel="Remove"
        cancelLabel="Keep"
        destructive
        busy={removeAddress.isPending}
        onConfirm={handleRemove}
        onCancel={() => setToRemove(null)}
      />
    </div>
  );
}
