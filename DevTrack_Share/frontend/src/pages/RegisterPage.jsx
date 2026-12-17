import { useId, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeSlash } from '@phosphor-icons/react';
import { extractApiErrorMessage } from '../api/client.js';
import { AlertBanner } from '../components/AlertBanner.jsx';
import { AuthLayout } from '../components/AuthLayout.jsx';
import { useAuth } from '../context/AuthContext.jsx';

export function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();

  const nameId = useId();
  const emailId = useId();
  const passwordId = useId();
  const passwordHintId = useId();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (name.trim().length < 2) {
      setErrorMessage('Full name must be at least 2 characters.');
      return;
    }
    if (!email.trim()) {
      setErrorMessage('Please provide a valid email address.');
      return;
    }
    if (password.length < 8) {
      setErrorMessage('Password must be at least 8 characters long.');
      return;
    }

    setErrorMessage('');
    setIsSubmitting(true);

    try {
      await register({
        name: name.trim(),
        email: email.trim(),
        password,
      });
      navigate('/', { replace: true });
    } catch (err) {
      setErrorMessage(extractApiErrorMessage(err, 'Registration failed. Please try again.'));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AuthLayout
      heading="Create your account"
      subheading="Start tracking issues and tasks in your own workspace."
    >
      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        <AlertBanner message={errorMessage} onDismiss={() => setErrorMessage('')} />

        <div className="flex flex-col gap-1.5">
          <label htmlFor={nameId} className="text-xs font-semibold uppercase tracking-wider text-[#141413]">
            Full name
          </label>
          <input
            id={nameId}
            name="name"
            type="text"
            required
            minLength={2}
            maxLength={80}
            autoComplete="name"
            enterKeyHint="next"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Alex Rivera"
            className="h-11 w-full border border-[#D8D7D0] bg-[#FFFFFF] px-3 text-base sm:text-sm text-[#141413] placeholder:text-[#575650] rounded-[2px] focus:border-[#141413]"
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <label htmlFor={emailId} className="text-xs font-semibold uppercase tracking-wider text-[#141413]">
            Email
          </label>
          <input
            id={emailId}
            name="email"
            type="email"
            required
            autoComplete="username"
            spellCheck={false}
            enterKeyHint="next"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="alex@example.com"
            className="h-11 w-full border border-[#D8D7D0] bg-[#FFFFFF] px-3 text-base sm:text-sm text-[#141413] placeholder:text-[#575650] rounded-[2px] focus:border-[#141413]"
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <label htmlFor={passwordId} className="text-xs font-semibold uppercase tracking-wider text-[#141413]">
            Password
          </label>
          <div className="relative">
            <input
              id={passwordId}
              name="password"
              type={showPassword ? 'text' : 'password'}
              required
              minLength={8}
              autoComplete="new-password"
              aria-describedby={passwordHintId}
              enterKeyHint="done"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Minimum 8 characters"
              className="h-11 w-full border border-[#D8D7D0] bg-[#FFFFFF] pl-3 pr-11 text-base sm:text-sm text-[#141413] placeholder:text-[#575650] rounded-[2px] focus:border-[#141413]"
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-pressed={showPassword}
              aria-label={showPassword ? 'Hide password' : 'Show password'}
              className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 text-[#575650] hover:text-[#141413]"
            >
              {showPassword ? (
                <EyeSlash size={18} weight="bold" aria-hidden="true" />
              ) : (
                <Eye size={18} weight="bold" aria-hidden="true" />
              )}
            </button>
          </div>
          <span id={passwordHintId} className="text-xs text-[#575650]">
            Use at least 8 characters.
          </span>
        </div>

        <button
          type="submit"
          disabled={isSubmitting}
          className="mt-2 h-11 w-full border border-[#141413] bg-[#E5481A] text-sm font-bold text-white rounded-[2px] shadow-[2px_2px_0_#141413] hover:bg-[#C93B12] disabled:opacity-60 active:translate-y-[1px] transition-colors"
        >
          {isSubmitting ? 'Creating account...' : 'Create account'}
        </button>

        <p className="pt-2 text-center text-xs text-[#575650]">
          Already have an account?{' '}
          <Link to="/login" className="font-semibold text-[#141413] underline underline-offset-4 hover:text-[#E5481A]">
            Sign in
          </Link>
        </p>
      </form>
    </AuthLayout>
  );
}
