import {
  ApiError,
  apiRequest,
  clearAuthToken,
  isBackendConfigured,
  refreshAccessToken,
  setAuthToken,
} from './apiClient'
import type {
  AuthActionResult,
  AuthSessionPayload,
  AuthState,
  AuthUser,
  LoginCredentials,
  RegisterPayload,
} from '../types/auth'

export interface AuthService {
  getInitialState: () => AuthState
  login: (credentials: LoginCredentials) => Promise<AuthActionResult>
  register: (payload: RegisterPayload) => Promise<AuthActionResult>
  logout: () => Promise<void>
  restoreSession: () => Promise<AuthUser | null>
}

export const authService: AuthService = {
  getInitialState(): AuthState {
    return {
      status: isBackendConfigured() ? 'loading' : 'unauthenticated',
      user: null,
    }
  },

  async login(credentials: LoginCredentials): Promise<AuthActionResult> {
    if (!isBackendConfigured()) {
      return {
        connected: false,
        authenticated: false,
        message:
          'Account authentication is not yet connected to the backend. You can explore the full local-first workspace in the meantime.',
      }
    }

    try {
      const session = await apiRequest<AuthSessionPayload>('/auth/login', {
        method: 'POST',
        body: JSON.stringify(credentials),
        skipAuthRefresh: true,
      })

      setAuthToken(session.accessToken)
      return {
        connected: true,
        authenticated: true,
        user: session.user,
        message: 'Signed in successfully.',
      }
    } catch (error) {
      const message =
        error instanceof ApiError
          ? error.message
          : 'Unable to reach authentication server.'
      return {
        connected: true,
        authenticated: false,
        message,
      }
    }
  },

  async register(payload: RegisterPayload): Promise<AuthActionResult> {
    if (!isBackendConfigured()) {
      return {
        connected: false,
        authenticated: false,
        message:
          'Account registration is not yet connected to the backend. You can explore the full local-first workspace in the meantime.',
      }
    }

    try {
      const session = await apiRequest<AuthSessionPayload>('/auth/register', {
        method: 'POST',
        body: JSON.stringify(payload),
        skipAuthRefresh: true,
      })

      setAuthToken(session.accessToken)
      return {
        connected: true,
        authenticated: true,
        user: session.user,
        message: 'Account created successfully.',
      }
    } catch (error) {
      const message =
        error instanceof ApiError
          ? error.message
          : 'Unable to reach registration server.'
      return {
        connected: true,
        authenticated: false,
        message,
      }
    }
  },

  async logout(): Promise<void> {
    try {
      if (isBackendConfigured()) {
        await apiRequest<{ loggedOut: boolean }>('/auth/logout', {
          method: 'POST',
          skipAuthRefresh: true,
        })
      }
    } finally {
      clearAuthToken()
    }
  },

  async restoreSession(): Promise<AuthUser | null> {
    if (!isBackendConfigured()) return null

    try {
      const refreshed = await refreshAccessToken()
      if (!refreshed) return null

      const user = await apiRequest<AuthUser>('/auth/me', {
        method: 'GET',
      })
      return user
    } catch {
      clearAuthToken()
      return null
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
