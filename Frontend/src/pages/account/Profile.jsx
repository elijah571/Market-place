import { useEffect, useRef, useState } from 'react';
import { useSelector } from 'react-redux';
import { toast } from 'react-toastify';
import PhotoCameraRounded from '@mui/icons-material/PhotoCameraRounded';
import { useMe, useUpdateProfile } from '../../api/account';
import { selectUser } from '../../features/auth/authSlice';
import { HttpState } from '../../components/ui/states';

const initials = (name = '') =>
  name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() || '')
    .join('') || '?';

const splitName = (name = '') => {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  return { first: parts[0] || '', last: parts.slice(1).join(' ') };
};

export default function Profile() {
  const meQuery = useMe();
  const reduxUser = useSelector(selectUser);
  const user = meQuery.data || reduxUser;
  const updateProfile = useUpdateProfile();
  const fileRef = useRef(null);

  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [avatarFile, setAvatarFile] = useState(null);
  const [preview, setPreview] = useState('');

  const seed = (u) => {
    if (!u) return;
    const { first, last } = splitName(u.name || '');
    setFirstName(first);
    setLastName(last);
    setEmail(u.email || '');
    setPhone(u.phoneNo ? String(u.phoneNo) : '');
    setAvatarFile(null);
    setPreview('');
  };

  useEffect(() => {
    seed(user);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?._id, user?.name, user?.email]);

  useEffect(() => {
    if (!avatarFile) return undefined;
    const url = URL.createObjectURL(avatarFile);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [avatarFile]);

  if (meQuery.isLoading && !reduxUser) {
    return (
      <div>
        <h1 className="font-display text-2xl font-extrabold text-brand">Profile</h1>
        <div className="card mt-6 h-64 animate-pulse" />
      </div>
    );
  }

  if (meQuery.isError && !reduxUser) {
    return (
      <div>
        <h1 className="font-display text-2xl font-extrabold text-brand">Profile</h1>
        <div className="mt-6">
          <HttpState status={meQuery.error?.response?.status} onRetry={meQuery.refetch} />
        </div>
      </div>
    );
  }

  const handleSave = async (e) => {
    e.preventDefault();
    const name = `${firstName.trim()} ${lastName.trim()}`.trim();
    if (!name) {
      toast.error('Please enter your name.');
      return;
    }
    const formData = new FormData();
    formData.append('name', name);
    formData.append('email', email.trim());
    if (avatarFile) formData.append('avatar', avatarFile);
    try {
      await updateProfile.mutateAsync(formData);
      toast.success('Changes saved');
      setAvatarFile(null);
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Could not save your changes.');
    }
  };

  const avatarUrl = preview || user?.avatar?.url;

  return (
    <div>
      <h1 className="font-display text-2xl font-extrabold text-brand">Profile</h1>

      <form onSubmit={handleSave} className="card mt-6 p-6">
        <div className="flex items-center gap-4">
          <div className="relative h-20 w-20 shrink-0">
            {avatarUrl ? (
              <img
                src={avatarUrl}
                alt={user?.name || 'Avatar'}
                className="h-20 w-20 rounded-full object-cover"
              />
            ) : (
              <div className="grid h-20 w-20 place-items-center rounded-full bg-brand-soft font-display text-xl font-bold text-brand">
                {initials(`${firstName} ${lastName}`.trim() || user?.name)}
              </div>
            )}
          </div>
          <div>
            <button
              type="button"
              className="btn-secondary btn-sm"
              onClick={() => fileRef.current?.click()}
            >
              <PhotoCameraRounded style={{ fontSize: 16 }} />
              Change photo
            </button>
            <p className="field-hint mt-1.5">JPG or PNG, up to 2MB.</p>
            <input
              ref={fileRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => setAvatarFile(e.target.files?.[0] || null)}
            />
          </div>
        </div>

        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          <div>
            <label className="field-label" htmlFor="firstName">
              First name
            </label>
            <input
              id="firstName"
              className="field"
              value={firstName}
              onChange={(e) => setFirstName(e.target.value)}
              placeholder="Ada"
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
              placeholder="Obi"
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
              placeholder="ada@example.com"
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
              placeholder="+1 555 000 0000"
            />
          </div>
        </div>

        <div className="mt-6 flex gap-3">
          <button type="submit" className="btn-primary" disabled={updateProfile.isPending}>
            {updateProfile.isPending ? 'Saving…' : 'Save changes'}
          </button>
          <button
            type="button"
            className="btn-secondary"
            onClick={() => seed(user)}
            disabled={updateProfile.isPending}
          >
            Discard
          </button>
        </div>
      </form>
    </div>
  );
}
