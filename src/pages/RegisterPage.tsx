import { useState, type FormEvent } from 'react'
import { ArrowRight, Eye, EyeOff, Lock, Mail, User } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import type { Theme } from '../hooks/useTheme'
import {
  getPasswordStrength,
  validateEmail,
} from '../services/authService'
import { useAuth } from '../context/AuthContext'
import AuthLayout from '../components/auth/AuthLayout'

type Props = {
  theme: Theme
  toggleTheme: () => void
}

type RegisterErrors = {
  name?: string
  email?: string
  password?: string
  confirmPassword?: string
}

export default function RegisterPage({ theme, toggleTheme }: Props) {
  const navigate = useNavigate()
  const { register, isBackendEnabled } = useAuth()

  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirm, setShowConfirm] = useState(false)
  const [errors, setErrors] = useState<RegisterErrors>({})
  const [statusMessage, setStatusMessage] = useState<string | null>(null)
  const [isErrorStatus, setIsErrorStatus] = useState(false)
  const [submitting, setSubmitting] = useState(false)

  const strength = getPasswordStrength(password)

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setStatusMessage(null)
    setIsErrorStatus(false)

    const nextErrors: RegisterErrors = {}
    if (!name.trim()) {
      nextErrors.name = 'Full name is required.'
    } else if (name.trim().length < 2) {
      nextErrors.name = 'Please enter at least 2 characters.'
    }

    if (!email.trim()) {
      nextErrors.email = 'Email address is required.'
    } else if (!validateEmail(email)) {
      nextErrors.email = 'Please enter a valid email address.'
    }

    if (!password) {
      nextErrors.password = 'Password is required.'
    } else if (password.length < 8) {
      nextErrors.password = 'Password must be at least 8 characters.'
    }

    if (!confirmPassword) {
      nextErrors.confirmPassword = 'Please confirm your password.'
    } else if (confirmPassword !== password) {
      nextErrors.confirmPassword = 'Passwords do not match.'
    }

    setErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) return

    setSubmitting(true)
    try {
      const result = await register({
        name: name.trim(),
        email: email.trim(),
        password,
      })
      if (result.authenticated) {
        navigate('/dashboard', { replace: true })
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
      title="Create your account"
      subtitle="Start collaborating on infinite visual workspaces"
      theme={theme}
      toggleTheme={toggleTheme}
    >
      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        <div>
          <label
            htmlFor="register-name"
            className="mb-1.5 block text-xs font-semibold text-[var(--text-primary)]"
          >
            Full name
          </label>
          <div className="relative">
            <User
              size={16}
              className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--text-muted)]"
            />
            <input
              id="register-name"
              type="text"
              autoComplete="name"
              value={name}
              aria-invalid={Boolean(errors.name)}
              onChange={(event) => {
                setName(event.target.value)
                if (errors.name) setErrors((prev) => ({ ...prev, name: undefined }))
              }}
              placeholder="Ayush Verma"
              className={`w-full rounded-xl border bg-[var(--surface-secondary)] py-2.5 pl-10 pr-3.5 text-sm text-[var(--text-primary)] outline-none transition placeholder:text-[var(--text-muted)] focus:bg-[var(--surface)] ${
                errors.name
                  ? 'border-[var(--danger)]'
                  : 'border-[var(--border)] focus:border-[var(--brand)]'
              }`}
            />
          </div>
          {errors.name && (
            <p role="alert" className="mt-1.5 text-xs font-medium text-[var(--danger)]">
              {errors.name}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="register-email"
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
              id="register-email"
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
          <label
            htmlFor="register-password"
            className="mb-1.5 block text-xs font-semibold text-[var(--text-primary)]"
          >
            Password
          </label>
          <div className="relative">
            <Lock
              size={16}
              className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--text-muted)]"
            />
            <input
              id="register-password"
              type={showPassword ? 'text' : 'password'}
              autoComplete="new-password"
              value={password}
              aria-invalid={Boolean(errors.password)}
              onChange={(event) => {
                setPassword(event.target.value)
                if (errors.password) {
                  setErrors((prev) => ({ ...prev, password: undefined }))
                }
              }}
              placeholder="At least 8 characters"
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

          <div className="mt-2 flex items-center gap-2">
            <div className="flex flex-1 gap-1">
              {[1, 2, 3, 4].map((level) => (
                <span
                  key={level}
                  className={`h-1 flex-1 rounded-full transition ${
                    strength.score >= level
                      ? 'bg-[var(--brand)]'
                      : 'bg-[var(--border)]'
                  }`}
                />
              ))}
            </div>
            <span className="text-[11px] font-medium text-[var(--text-muted)]">
              {strength.label}
            </span>
          </div>

          {errors.password && (
            <p role="alert" className="mt-1.5 text-xs font-medium text-[var(--danger)]">
              {errors.password}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="register-confirm"
            className="mb-1.5 block text-xs font-semibold text-[var(--text-primary)]"
          >
            Confirm password
          </label>
          <div className="relative">
            <Lock
              size={16}
              className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--text-muted)]"
            />
            <input
              id="register-confirm"
              type={showConfirm ? 'text' : 'password'}
              autoComplete="new-password"
              value={confirmPassword}
              aria-invalid={Boolean(errors.confirmPassword)}
              onChange={(event) => {
                setConfirmPassword(event.target.value)
                if (errors.confirmPassword) {
                  setErrors((prev) => ({ ...prev, confirmPassword: undefined }))
                }
              }}
              placeholder="Re-enter your password"
              className={`w-full rounded-xl border bg-[var(--surface-secondary)] py-2.5 pl-10 pr-10 text-sm text-[var(--text-primary)] outline-none transition placeholder:text-[var(--text-muted)] focus:bg-[var(--surface)] ${
                errors.confirmPassword
                  ? 'border-[var(--danger)]'
                  : 'border-[var(--border)] focus:border-[var(--brand)]'
              }`}
            />
            <button
              type="button"
              onClick={() => setShowConfirm((prev) => !prev)}
              aria-label={showConfirm ? 'Hide confirm password' : 'Show confirm password'}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-lg p-1 text-[var(--text-muted)] transition hover:text-[var(--text-primary)]"
            >
              {showConfirm ? <EyeOff size={16} /> : <Eye size={16} />}
            </button>
          </div>
          {errors.confirmPassword && (
            <p role="alert" className="mt-1.5 text-xs font-medium text-[var(--danger)]">
              {errors.confirmPassword}
            </p>
          )}
        </div>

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
          <span>{submitting ? 'Creating account...' : 'Create account'}</span>
          <ArrowRight size={16} />
        </button>
      </form>

      <div className="mt-6 border-t border-[var(--border)] pt-5 text-center text-xs text-[var(--text-secondary)]">
        Already have an account?{' '}
        <Link
          to="/login"
          className="font-semibold text-[var(--brand)] hover:underline"
        >
          Sign in
        </Link>
      </div>
    </AuthLayout>
  )
}
