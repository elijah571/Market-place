import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import '../../UserStyles/Profile.css';
import PageTitle from '../../components/PageTitle';
import { addAddress, removeAddress, updateAddress } from '../../features/users/userSlice';
import { toast } from 'react-toastify';
import { formatDate, sentenceCase } from '../../utils/formatters';

const emptyAddress = {
  label: '',
  country: '',
  state: '',
  city: '',
  address: '',
  pinCode: '',
  phoneNo: '',
};

const Profile = () => {
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.user);
  const [editingId, setEditingId] = useState('');
  const [addressForm, setAddressForm] = useState(emptyAddress);

  const userInitials = useMemo(() => {
    return String(user?.name || 'MP')
      .split(' ')
      .map((item) => item[0])
      .join('')
      .slice(0, 2)
      .toUpperCase();
  }, [user?.name]);

  const handleSubmitAddress = async (event) => {
    event.preventDefault();

    try {
      if (editingId) {
        await dispatch(updateAddress({ id: editingId, payload: addressForm })).unwrap();
        toast.success('Address updated');
      } else {
        await dispatch(addAddress(addressForm)).unwrap();
        toast.success('Address saved');
      }

      setEditingId('');
      setAddressForm(emptyAddress);
    } catch (error) {
      toast.error(error || 'Unable to save address');
    }
  };

  return (
    <>
      <PageTitle title="My Profile" />
      <div className="profile-container page-shell page-stack">
        <div className="profile-grid">
          <aside className="nova-ink-panel profile-panel">
            <div className="profile-avatar-shell">
              {user?.avatar?.url ? (
                <img src={user.avatar.url} alt="User Profile" />
              ) : (
                <span>{userInitials}</span>
              )}
            </div>
            <p className="nova-eyebrow profile-panel-eyebrow">Account</p>
            <h1 className="profile-panel-name">{user?.name || 'Welcome back'}</h1>
            <p className="profile-panel-email">{user?.email || '-'}</p>

            <dl className="profile-panel-meta">
              <div>
                <dt>Role</dt>
                <dd>{sentenceCase(user?.role || 'user')}</dd>
              </div>
              {user?.createdAt ? (
                <div>
                  <dt>Member since</dt>
                  <dd>{formatDate(user.createdAt)}</dd>
                </div>
              ) : null}
            </dl>

            <nav className="profile-panel-menu">
              <Link to="/profile/update" className="nova-btn nova-btn--block">
                Edit profile
              </Link>
              <Link to="/orders/me" className="nova-btn nova-btn--ghost nova-btn--block">
                My orders
              </Link>
              <Link to="/change-password" className="nova-btn nova-btn--ghost nova-btn--block">
                Change password
              </Link>
            </nav>
          </aside>

          <section className="profile-main">
            <div className="nova-section-head">
              <div>
                <p className="nova-eyebrow">Address book</p>
                <h2 className="nova-section-title">Your delivery addresses</h2>
                <p className="nova-section-sub">
                  Save where you want orders sent so checkout stays quick.
                </p>
              </div>
            </div>

            <div className="profile-address-grid">
              {(user?.addresses || []).map((item) => (
                <article key={item._id} className="nova-card nova-card--pad profile-address-card">
                  <strong>{item.label || `${item.city}, ${item.state}`}</strong>
                  <span>{item.address}</span>
                  <small>
                    {item.city}, {item.state}, {item.country}
                  </small>
                  <div className="profile-address-actions">
                    <button
                      type="button"
                      className="nova-btn nova-btn--ghost nova-btn--sm"
                      onClick={() => {
                        setEditingId(item._id);
                        setAddressForm({
                          label: item.label || '',
                          country: item.country || '',
                          state: item.state || '',
                          city: item.city || '',
                          address: item.address || '',
                          pinCode: String(item.pinCode || ''),
                          phoneNo: String(item.phoneNo || ''),
                        });
                      }}
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      className="nova-btn nova-btn--ghost nova-btn--sm profile-address-remove"
                      onClick={() => dispatch(removeAddress(item._id))}
                    >
                      Remove
                    </button>
                  </div>
                </article>
              ))}
            </div>

            <form
              className="nova-card nova-card--pad profile-address-form"
              onSubmit={handleSubmitAddress}
            >
              <h3>{editingId ? 'Update address' : 'Add a new address'}</h3>
              <div className="nova-form-grid">
                <div className="nova-field">
                  <label htmlFor="addr-label">Label</label>
                  <input
                    id="addr-label"
                    placeholder="Home, Work..."
                    value={addressForm.label}
                    onChange={(event) =>
                      setAddressForm((prev) => ({ ...prev, label: event.target.value }))
                    }
                  />
                </div>
                <div className="nova-field">
                  <label htmlFor="addr-country">Country</label>
                  <input
                    id="addr-country"
                    placeholder="Country"
                    value={addressForm.country}
                    onChange={(event) =>
                      setAddressForm((prev) => ({ ...prev, country: event.target.value }))
                    }
                  />
                </div>
                <div className="nova-field">
                  <label htmlFor="addr-state">State</label>
                  <input
                    id="addr-state"
                    placeholder="State"
                    value={addressForm.state}
                    onChange={(event) =>
                      setAddressForm((prev) => ({ ...prev, state: event.target.value }))
                    }
                  />
                </div>
                <div className="nova-field">
                  <label htmlFor="addr-city">City</label>
                  <input
                    id="addr-city"
                    placeholder="City"
                    value={addressForm.city}
                    onChange={(event) =>
                      setAddressForm((prev) => ({ ...prev, city: event.target.value }))
                    }
                  />
                </div>
                <div className="nova-field">
                  <label htmlFor="addr-pin">Pin code</label>
                  <input
                    id="addr-pin"
                    placeholder="Pin code"
                    value={addressForm.pinCode}
                    onChange={(event) =>
                      setAddressForm((prev) => ({ ...prev, pinCode: event.target.value }))
                    }
                  />
                </div>
                <div className="nova-field">
                  <label htmlFor="addr-phone">Phone number</label>
                  <input
                    id="addr-phone"
                    placeholder="Phone number"
                    value={addressForm.phoneNo}
                    onChange={(event) =>
                      setAddressForm((prev) => ({ ...prev, phoneNo: event.target.value }))
                    }
                  />
                </div>
              </div>
              <div className="nova-field">
                <label htmlFor="addr-street">Street address</label>
                <textarea
                  id="addr-street"
                  placeholder="Street address"
                  value={addressForm.address}
                  onChange={(event) =>
                    setAddressForm((prev) => ({ ...prev, address: event.target.value }))
                  }
                />
              </div>
              <div className="profile-address-actions">
                <button type="submit" className="nova-btn nova-btn--sm">
                  {editingId ? 'Update address' : 'Save address'}
                </button>
                {editingId ? (
                  <button
                    type="button"
                    className="nova-btn nova-btn--ghost nova-btn--sm"
                    onClick={() => {
                      setEditingId('');
                      setAddressForm(emptyAddress);
                    }}
                  >
                    Cancel
                  </button>
                ) : null}
              </div>
            </form>
          </section>
        </div>
      </div>
    </>
  );
};

export default Profile;
