import { isBackendConfigured } from './apiClient'
import type {
  AuthActionResult,
  AuthState,
  LoginCredentials,
  RegisterPayload,
} from '../types/auth'

export interface AuthService {
  getInitialState: () => AuthState
  login: (credentials: LoginCredentials) => Promise<AuthActionResult>
  register: (payload: RegisterPayload) => Promise<AuthActionResult>
}

export const authService: AuthService = {
  getInitialState(): AuthState {
    return {
      status: 'unauthenticated',
      user: null,
    }
  },

  async login(credentials: LoginCredentials): Promise<AuthActionResult> {
    // Do not store passwords or invent endpoints/tokens before backend contract is finalized.
    void credentials
    if (!isBackendConfigured()) {
      return {
        connected: false,
        message:
          'Account authentication is not yet connected to the backend. You can explore the full local-first workspace in the meantime.',
      }
    }

    return {
      connected: false,
      message:
        'Backend auth endpoint integration is pending the finalized API contract.',
    }
  },

  async register(payload: RegisterPayload): Promise<AuthActionResult> {
    void payload
    if (!isBackendConfigured()) {
      return {
        connected: false,
        message:
          'Account registration is not yet connected to the backend. You can explore the full local-first workspace in the meantime.',
      }
    }

    return {
      connected: false,
      message:
        'Backend registration endpoint integration is pending the finalized API contract.',
    }
  },
}

export function validateEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())
}

export function getPasswordStrength(password: string): {
  score: number
  label: string
} {
  if (!password) return { score: 0, label: 'Enter a password' }

  let score = 0
  if (password.length >= 8) score += 1
  if (/[A-Z]/.test(password) && /[a-z]/.test(password)) score += 1
  if (/\d/.test(password)) score += 1
  if (/[^A-Za-z0-9]/.test(password)) score += 1

  const labels = ['Weak', 'Fair', 'Good', 'Strong', 'Very strong']
  return { score, label: labels[score] ?? 'Weak' }
}
