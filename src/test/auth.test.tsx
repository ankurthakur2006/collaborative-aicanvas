import { beforeEach, describe, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import {
  apiRequest,
  getAuthToken,
  resetApiClientState,
  setAuthToken,
  setSessionExpiredHandler,
} from '../services/apiClient'
import { authService } from '../services/authService'
import { AuthProvider } from '../context/AuthContext'
import LoginPage from '../pages/LoginPage'
import RegisterPage from '../pages/RegisterPage'
import App from '../App'

function jsonResponse(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  })
}

describe('API Client & Authentication', () => {
  beforeEach(() => {
    resetApiClientState()
    vi.unstubAllEnvs()
    vi.restoreAllMocks()
    vi.stubEnv('VITE_API_BASE_URL', 'http://localhost:5001/api')
  })

  it('attaches Authorization header and credentials: include', async () => {
    setAuthToken('access-123')
    const fetchSpy = vi
      .spyOn(globalThis, 'fetch')
      .mockResolvedValueOnce(jsonResponse({ success: true, data: { ok: true } }))

    const res = await apiRequest<{ ok: boolean }>('/workspaces')
    expect(res).toEqual({ ok: true })
    expect(fetchSpy).toHaveBeenCalledTimes(1)

    const [, init] = fetchSpy.mock.calls[0]
    expect(init?.credentials).toBe('include')
    expect((init?.headers as Headers).get('Authorization')).toBe('Bearer access-123')
  })

  it('performs single-flight refresh on concurrent 401 responses and retries once', async () => {
    setAuthToken('expired-token')

    let refreshCalls = 0
    const fetchSpy = vi.spyOn(globalThis, 'fetch').mockImplementation(async (input, init) => {
      const url = String(input)
      if (url.endsWith('/auth/refresh')) {
        refreshCalls += 1
        return jsonResponse({
          success: true,
          data: { accessToken: 'fresh-token', expiresIn: 900 },
        })
      }

      const authHeader = (init?.headers as Headers).get('Authorization')
      if (authHeader === 'Bearer expired-token') {
        return jsonResponse(
          { success: false, error: { code: 'UNAUTHORIZED', message: 'Expired' } },
          401,
        )
      }

      return jsonResponse({ success: true, data: { item: url } })
    })

    const [a, b, c] = await Promise.all([
      apiRequest<{ item: string }>('/workspaces'),
      apiRequest<{ item: string }>('/auth/me'),
      apiRequest<{ item: string }>('/workspaces/1/canvases'),
    ])

    expect(refreshCalls).toBe(1)
    expect(getAuthToken()).toBe('fresh-token')
    expect(a.item).toContain('/workspaces')
    expect(b.item).toContain('/auth/me')
    expect(c.item).toContain('/canvases')
    expect(fetchSpy).toHaveBeenCalledTimes(7)
  })

  it('prevents infinite refresh loops and triggers sessionExpiredHandler when refresh fails', async () => {
    setAuthToken('expired-token')
    const onExpired = vi.fn()
    setSessionExpiredHandler(onExpired)

    const fetchSpy = vi.spyOn(globalThis, 'fetch').mockImplementation(async (input) => {
      const url = String(input)
      if (url.endsWith('/auth/refresh')) {
        return jsonResponse(
          { success: false, error: { code: 'REFRESH_TOKEN_EXPIRED', message: 'Expired' } },
          401,
        )
      }
      return jsonResponse(
        { success: false, error: { code: 'UNAUTHORIZED', message: 'Unauthorized' } },
        401,
      )
    })

    await expect(apiRequest('/workspaces')).rejects.toThrow('Unauthorized')
    expect(onExpired).toHaveBeenCalledTimes(1)
    expect(getAuthToken()).toBeNull()
    expect(fetchSpy).toHaveBeenCalledTimes(2)
  })

  it('supports login, register, restoreSession, and logout via authService', async () => {
    vi.spyOn(globalThis, 'fetch').mockImplementation(async (input) => {
      const url = String(input)
      if (url.endsWith('/auth/login')) {
        return jsonResponse({
          success: true,
          data: {
            user: { id: 'u1', name: 'Ayush', email: 'ayush@example.com' },
            accessToken: 'login-jwt',
            expiresIn: 900,
          },
        })
      }
      if (url.endsWith('/auth/register')) {
        return jsonResponse({
          success: true,
          data: {
            user: { id: 'u2', name: 'Ankur', email: 'ankur@example.com' },
            accessToken: 'reg-jwt',
            expiresIn: 900,
          },
        }, 201)
      }
      if (url.endsWith('/auth/refresh')) {
        return jsonResponse({
          success: true,
          data: { accessToken: 'restored-jwt', expiresIn: 900 },
        })
      }
      if (url.endsWith('/auth/me')) {
        return jsonResponse({
          success: true,
          data: { id: 'u1', name: 'Ayush', email: 'ayush@example.com' },
        })
      }
      if (url.endsWith('/auth/logout')) {
        return jsonResponse({ success: true, data: { loggedOut: true } })
      }
      return jsonResponse({}, 404)
    })

    const loginRes = await authService.login({
      email: 'ayush@example.com',
      password: 'password123',
    })
    expect(loginRes.authenticated).toBe(true)
    expect(getAuthToken()).toBe('login-jwt')

    const regRes = await authService.register({
      name: 'Ankur',
      email: 'ankur@example.com',
      password: 'password123',
    })
    expect(regRes.authenticated).toBe(true)
    expect(getAuthToken()).toBe('reg-jwt')

    await authService.logout()
    expect(getAuthToken()).toBeNull()

    const restoredUser = await authService.restoreSession()
    expect(restoredUser?.email).toBe('ayush@example.com')
    expect(getAuthToken()).toBe('restored-jwt')
  })

  it('validates LoginPage and RegisterPage inputs cleanly', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      jsonResponse({ success: false, error: { code: 'UNAUTHORIZED', message: 'No session' } }, 401),
    )

    render(
      <MemoryRouter>
        <AuthProvider>
          <LoginPage theme="dark" toggleTheme={vi.fn()} />
        </AuthProvider>
      </MemoryRouter>,
    )

    fireEvent.click(screen.getByRole('button', { name: /sign in/i }))
    expect(screen.getByText('Email address is required.')).toBeInTheDocument()
    expect(screen.getByText('Password is required.')).toBeInTheDocument()
    cleanup()

    render(
      <MemoryRouter>
        <AuthProvider>
          <RegisterPage theme="dark" toggleTheme={vi.fn()} />
        </AuthProvider>
      </MemoryRouter>,
    )

    fireEvent.change(screen.getByLabelText(/full name/i), { target: { value: 'Ayush' } })
    fireEvent.change(screen.getByLabelText(/email address/i), { target: { value: 'ayush@example.com' } })
    fireEvent.change(screen.getByLabelText(/^password$/i), { target: { value: 'Password123!' } })
    fireEvent.change(screen.getByLabelText(/^confirm password$/i), { target: { value: 'Mismatch123!' } })
    fireEvent.click(screen.getByRole('button', { name: /create account/i }))

    expect(screen.getByText('Passwords do not match.')).toBeInTheDocument()
  })

  it('redirects unauthenticated users from protected /dashboard to /login when backend is configured', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      jsonResponse({ success: false, error: { code: 'UNAUTHORIZED', message: 'No session' } }, 401),
    )
    window.history.pushState({}, '', '/dashboard')

    render(<App />)

    await waitFor(() => {
      expect(screen.getByRole('heading', { name: /welcome back/i })).toBeInTheDocument()
    })
  })
})
