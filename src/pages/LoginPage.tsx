import { useState, type FormEvent } from 'react'
import { ArrowRight, Eye, EyeOff, Info, Lock, Mail } from 'lucide-react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import type { Theme } from '../hooks/useTheme'
import { validateEmail } from '../services/authService'
import { useAuth } from '../context/AuthContext'
import AuthLayout from '../components/auth/AuthLayout'

type Props = {
  theme: Theme
  toggleTheme: () => void
}

export default function LoginPage({ theme, toggleTheme }: Props) {
  const navigate = useNavigate()
  const location = useLocation()
  const { login, isBackendEnabled } = useAuth()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [errors, setErrors] = useState<{ email?: string; password?: string }>({})
  const [statusMessage, setStatusMessage] = useState<string | null>(null)
  const [isErrorStatus, setIsErrorStatus] = useState(false)
  const [forgotNotice, setForgotNotice] = useState(false)
  const [submitting, setSubmitting] = useState(false)

  const redirectTo =
    (location.state as { from?: string } | null)?.from || '/dashboard'

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setStatusMessage(null)
    setIsErrorStatus(false)

    const nextErrors: { email?: string; password?: string } = {}
    if (!email.trim()) {
      nextErrors.email = 'Email address is required.'
    } else if (!validateEmail(email)) {
      nextErrors.email = 'Please enter a valid email address.'
    }

    if (!password) {
      nextErrors.password = 'Password is required.'
    }

    setErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) return

    setSubmitting(true)
    try {
      const result = await login({ email: email.trim(), password })
      if (result.authenticated) {
        navigate(redirectTo, { replace: true })
        return
      }
      setIsErrorStatus(result.connected)
      setStatusMessage(result.message)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <AuthLayout
      title="Welcome back"
      subtitle="Sign in to access your AICanvas workspaces"
      theme={theme}
      toggleTheme={toggleTheme}
    >
      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        <div>
          <label
            htmlFor="login-email"
            className="mb-1.5 block text-xs font-semibold text-[var(--text-primary)]"
          >
            Email address
          </label>
          <div className="relative">
            <Mail
              size={16}
              className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--text-muted)]"
            />
            <input
              id="login-email"
              type="email"
              autoComplete="email"
              value={email}
              aria-invalid={Boolean(errors.email)}
              onChange={(event) => {
                setEmail(event.target.value)
                if (errors.email) setErrors((prev) => ({ ...prev, email: undefined }))
              }}
              placeholder="you@company.com"
              className={`w-full rounded-xl border bg-[var(--surface-secondary)] py-2.5 pl-10 pr-3.5 text-sm text-[var(--text-primary)] outline-none transition placeholder:text-[var(--text-muted)] focus:bg-[var(--surface)] ${
                errors.email
                  ? 'border-[var(--danger)]'
                  : 'border-[var(--border)] focus:border-[var(--brand)]'
              }`}
            />
          </div>
          {errors.email && (
            <p role="alert" className="mt-1.5 text-xs font-medium text-[var(--danger)]">
              {errors.email}
            </p>
          )}
        </div>

        <div>
          <div className="mb-1.5 flex items-center justify-between">
            <label
              htmlFor="login-password"
              className="block text-xs font-semibold text-[var(--text-primary)]"
            >
              Password
            </label>
            <button
              type="button"
              onClick={() => setForgotNotice((v) => !v)}
              className="text-xs font-medium text-[var(--brand)] transition hover:underline"
            >
              Forgot password?
            </button>
          </div>
          <div className="relative">
            <Lock
              size={16}
              className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--text-muted)]"
            />
            <input
              id="login-password"
              type={showPassword ? 'text' : 'password'}
              autoComplete="current-password"
              value={password}
              aria-invalid={Boolean(errors.password)}
              onChange={(event) => {
                setPassword(event.target.value)
                if (errors.password) {
                  setErrors((prev) => ({ ...prev, password: undefined }))
                }
              }}
              placeholder="Enter your password"
              className={`w-full rounded-xl border bg-[var(--surface-secondary)] py-2.5 pl-10 pr-10 text-sm text-[var(--text-primary)] outline-none transition placeholder:text-[var(--text-muted)] focus:bg-[var(--surface)] ${
                errors.password
                  ? 'border-[var(--danger)]'
                  : 'border-[var(--border)] focus:border-[var(--brand)]'
              }`}
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={showPassword ? 'Hide password' : 'Show password'}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-lg p-1 text-[var(--text-muted)] transition hover:text-[var(--text-primary)]"
            >
              {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
            </button>
          </div>
          {errors.password && (
            <p role="alert" className="mt-1.5 text-xs font-medium text-[var(--danger)]">
              {errors.password}
            </p>
          )}
        </div>

        {forgotNotice && (
          <div className="flex items-start gap-2.5 rounded-xl border border-[var(--border)] bg-[var(--surface-secondary)] p-3 text-xs leading-5 text-[var(--text-secondary)]">
            <Info size={15} className="mt-0.5 shrink-0 text-[var(--brand)]" />
            <span>
              Password reset is not yet available in the backend API contract.
            </span>
          </div>
        )}

        {statusMessage && (
          <div
            role={isErrorStatus ? 'alert' : 'status'}
            className={`rounded-xl border p-3.5 text-xs leading-5 ${
              isErrorStatus
                ? 'border-[var(--danger)]/40 bg-[var(--danger-soft)] text-[var(--danger)]'
                : 'border-[var(--brand)]/35 bg-[var(--brand-soft)] text-[var(--text-primary)]'
            }`}
          >
            <p>{statusMessage}</p>
            {!isBackendEnabled && (
              <Link
                to="/dashboard"
                className="mt-2 inline-flex items-center gap-1 font-semibold text-[var(--brand)] hover:underline"
              >
                <span>Open local workspace</span>
                <ArrowRight size={13} />
              </Link>
            )}
          </div>
        )}

        <button
          type="submit"
          disabled={submitting}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-[var(--brand)] px-4 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[var(--brand-hover)] disabled:opacity-60"
        >
          <span>{submitting ? 'Signing in...' : 'Sign in'}</span>
          <ArrowRight size={16} />
        </button>
      </form>

      <div className="mt-6 border-t border-[var(--border)] pt-5 text-center text-xs text-[var(--text-secondary)]">
        Don&apos;t have an account?{' '}
        <Link
          to="/register"
          className="font-semibold text-[var(--brand)] hover:underline"
        >
          Create one
        </Link>
      </div>
    </AuthLayout>
  )
}
