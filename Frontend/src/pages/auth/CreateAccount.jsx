import { useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import AddAPhotoRounded from '@mui/icons-material/AddAPhotoRounded';
import VisibilityRounded from '@mui/icons-material/VisibilityRounded';
import VisibilityOffRounded from '@mui/icons-material/VisibilityOffRounded';
import { useSignup } from '../../api/auth';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function CreateAccount() {
  const navigate = useNavigate();
  const signup = useSignup();
  const fileInputRef = useRef(null);

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [avatar, setAvatar] = useState(null);
  const [preview, setPreview] = useState('');
  const [errors, setErrors] = useState({});

  const handlePhoto = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setAvatar(file);
    setPreview(URL.createObjectURL(file));
  };

  const validate = () => {
    const next = {};
    if (!name.trim()) next.name = 'Enter your full name.';
    if (!EMAIL_RE.test(email)) next.email = 'Enter a full email address, like ada@example.com.';
    if (password.length < 8 || !/\d/.test(password))
      next.password = 'Use 8 or more characters with a number.';
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    const formData = new FormData();
    formData.append('name', name.trim());
    formData.append('email', email.trim());
    formData.append('password', password);
    if (avatar) formData.append('avatar', avatar);

    try {
      await signup.mutateAsync(formData);
      toast.success('Account created. Check your email to verify.');
      navigate('/verify');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not create your account.');
    }
  };

  return (
    <div>
      <h1 className="font-display text-3xl font-extrabold text-brand">Create your account</h1>
      <p className="mt-2 text-[14px] text-ink/60">Join Kasuwa and shop with one tap.</p>

      <form onSubmit={handleSubmit} className="mt-8 space-y-4" noValidate>
        {/* Photo upload */}
        <div className="flex items-center gap-4">
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="grid h-16 w-16 shrink-0 place-items-center overflow-hidden rounded-full border border-dashed border-line bg-mist text-ink/50 transition hover:border-brand hover:text-brand"
            aria-label="Upload photo"
          >
            {preview ? (
              <img src={preview} alt="Avatar preview" className="h-full w-full object-cover" />
            ) : (
              <AddAPhotoRounded fontSize="small" />
            )}
          </button>
          <div>
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="btn-ghost btn-sm"
            >
              Upload photo
            </button>
            <p className="field-hint mt-1">Optional. JPG or PNG.</p>
          </div>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={handlePhoto}
          />
        </div>

        <div>
          <label className="field-label" htmlFor="name">
            Full name
          </label>
          <input
            id="name"
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className={`field ${errors.name ? 'field-error' : ''}`}
            placeholder="Ada Obi"
            autoComplete="name"
          />
          {errors.name && <p className="field-error-text">{errors.name}</p>}
        </div>

        <div>
          <label className="field-label" htmlFor="email">
            Email
          </label>
          <input
            id="email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className={`field ${errors.email ? 'field-error' : ''}`}
            placeholder="ada@example.com"
            autoComplete="email"
          />
          {errors.email && <p className="field-error-text">{errors.email}</p>}
        </div>

        <div>
          <label className="field-label" htmlFor="phone">
            Phone
          </label>
          <input
            id="phone"
            type="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            className="field"
            placeholder="0800 000 0000"
            autoComplete="tel"
          />
          <p className="field-hint mt-1">Optional.</p>
        </div>

        <div>
          <label className="field-label" htmlFor="password">
            Password
          </label>
          <div className="relative">
            <input
              id="password"
              type={showPassword ? 'text' : 'password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className={`field pr-11 ${errors.password ? 'field-error' : ''}`}
              placeholder="••••••••"
              autoComplete="new-password"
            />
            <button
              type="button"
              onClick={() => setShowPassword((v) => !v)}
              className="absolute inset-y-0 right-0 grid w-11 place-items-center text-ink/50 hover:text-brand"
              aria-label={showPassword ? 'Hide password' : 'Show password'}
            >
              {showPassword ? (
                <VisibilityOffRounded fontSize="small" />
              ) : (
                <VisibilityRounded fontSize="small" />
              )}
            </button>
          </div>
          {errors.password ? (
            <p className="field-error-text">{errors.password}</p>
          ) : (
            <p className="field-hint mt-1">Use 8 or more characters with a number.</p>
          )}
        </div>

        <button type="submit" className="btn-primary w-full" disabled={signup.isPending}>
          {signup.isPending ? 'Creating…' : 'Create account'}
        </button>
      </form>

      <p className="mt-6 text-center text-[14px] text-ink/60">
        Already have an account?{' '}
        <Link to="/login" className="font-semibold text-brand hover:underline">
          Log in
        </Link>
      </p>
    </div>
  );
}
