import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react'
import type {
  AuthActionResult,
  AuthState,
  LoginCredentials,
  RegisterPayload,
} from '../types/auth'
import {
  isBackendConfigured,
  setSessionExpiredHandler,
} from '../services/apiClient'
import { authService } from '../services/authService'

type AuthContextValue = AuthState & {
  isBackendEnabled: boolean
  login: (credentials: LoginCredentials) => Promise<AuthActionResult>
  register: (payload: RegisterPayload) => Promise<AuthActionResult>
  logout: () => Promise<void>
}

const AuthContext = createContext<AuthContextValue | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AuthState>(() =>
    authService.getInitialState(),
  )
  const backendEnabled = isBackendConfigured()

  useEffect(() => {
    setSessionExpiredHandler(() => {
      setState({ status: 'unauthenticated', user: null })
    })
    return () => setSessionExpiredHandler(null)
  }, [])

  useEffect(() => {
    if (!backendEnabled) return

    let active = true
    void authService.restoreSession().then((user) => {
      if (!active) return
      if (user) {
        setState({ status: 'authenticated', user })
      } else {
        setState({ status: 'unauthenticated', user: null })
      }
    })

    return () => {
      active = false
    }
  }, [backendEnabled])

  const login = useCallback(async (credentials: LoginCredentials) => {
    const result = await authService.login(credentials)
    if (result.authenticated && result.user) {
      setState({ status: 'authenticated', user: result.user })
    }
    return result
  }, [])

  const register = useCallback(async (payload: RegisterPayload) => {
    const result = await authService.register(payload)
    if (result.authenticated && result.user) {
      setState({ status: 'authenticated', user: result.user })
    }
    return result
  }, [])

  const logout = useCallback(async () => {
    await authService.logout()
    setState({ status: 'unauthenticated', user: null })
  }, [])

  return (
    <AuthContext.Provider
      value={{
        ...state,
        isBackendEnabled: backendEnabled,
        login,
        register,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext)
  if (!ctx) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return ctx
}
