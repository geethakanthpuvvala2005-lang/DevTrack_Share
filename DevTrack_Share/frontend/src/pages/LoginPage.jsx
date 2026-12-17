import { useId, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeSlash } from '@phosphor-icons/react';
import { extractApiErrorMessage } from '../api/client.js';
import { AlertBanner } from '../components/AlertBanner.jsx';
import { AuthLayout } from '../components/AuthLayout.jsx';
import { useAuth } from '../context/AuthContext.jsx';

export function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();

  const emailId = useId();
  const passwordId = useId();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!email.trim() || !password) {
      setErrorMessage('Please enter both your email address and password.');
      return;
    }

    setErrorMessage('');
    setIsSubmitting(true);

    try {
      await login({ email: email.trim(), password });
      navigate('/', { replace: true });
    } catch (err) {
      setErrorMessage(extractApiErrorMessage(err, 'Unable to sign in. Check your credentials.'));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AuthLayout
      heading="Sign in to DevTrack"
      subheading="Access your personal issue backlog and sprint tasks."
    >
      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        <AlertBanner message={errorMessage} onDismiss={() => setErrorMessage('')} />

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
            placeholder="you@example.com"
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
              autoComplete="current-password"
              enterKeyHint="done"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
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
        </div>

        <button
          type="submit"
          disabled={isSubmitting}
          className="mt-2 h-11 w-full border border-[#141413] bg-[#E5481A] text-sm font-bold text-white rounded-[2px] shadow-[2px_2px_0_#141413] hover:bg-[#C93B12] disabled:opacity-60 active:translate-y-[1px] transition-colors"
        >
          {isSubmitting ? 'Signing in...' : 'Sign in'}
        </button>

        <p className="pt-2 text-center text-xs text-[#575650]">
          New to DevTrack?{' '}
          <Link to="/register" className="font-semibold text-[#141413] underline underline-offset-4 hover:text-[#E5481A]">
            Create account
          </Link>
        </p>
      </form>
    </AuthLayout>
  );
}
