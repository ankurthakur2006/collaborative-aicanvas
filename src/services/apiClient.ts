/**
 * Centralized HTTP client for AICanvas REST APIs.
 * - Uses VITE_API_BASE_URL (no hardcoded URLs).
 * - Sends credentials: 'include' for HttpOnly refresh cookie transport.
 * - Attaches Authorization: Bearer <accessToken> from in-memory state.
 * - Performs single-flight POST /auth/refresh on eligible 401 responses.
 */

export type ApiErrorPayload = {
  success?: false
  error?: {
    code?: string
    message?: string
  }
  latestObject?: unknown
}

export type ApiSuccessEnvelope<T> = {
  success: true
  data: T
}

export class ApiError extends Error {
  readonly status: number
  readonly code: string
  readonly details?: unknown

  constructor(
    message: string,
    status: number,
    code = 'API_ERROR',
    details?: unknown,
  ) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.code = code
    this.details = details
  }
}

let inMemoryAccessToken: string | null = null
let refreshInFlight: Promise<string | null> | null = null
let sessionExpiredHandler: (() => void) | null = null

const NON_REFRESHABLE_AUTH_PATHS = new Set([
  '/auth/login',
  '/auth/register',
  '/auth/refresh',
  '/auth/logout',
])

export function getApiBaseUrl(): string {
  return (
    (import.meta.env.VITE_API_BASE_URL as string | undefined)?.trim().replace(/\/+$/, '') ??
    ''
  )
}

export function getSocketBaseUrl(): string {
  const explicit = (import.meta.env.VITE_SOCKET_URL as string | undefined)?.trim()
  if (explicit) return explicit.replace(/\/+$/, '')

  const apiBase = getApiBaseUrl()
  if (!apiBase) return ''

  try {
    return new URL(apiBase).origin
  } catch {
    return apiBase.replace(/\/api\/?$/, '')
  }
}

export function isBackendConfigured(): boolean {
  return Boolean(getApiBaseUrl())
}

export function getAuthToken(): string | null {
  return inMemoryAccessToken
}

export function setAuthToken(token: string | null): void {
  inMemoryAccessToken = token
}

export function clearAuthToken(): void {
  inMemoryAccessToken = null
}

export function setSessionExpiredHandler(handler: (() => void) | null): void {
  sessionExpiredHandler = handler
}

export function resetApiClientState(): void {
  inMemoryAccessToken = null
  refreshInFlight = null
  sessionExpiredHandler = null
}

async function parseResponseBody(response: Response): Promise<unknown> {
  const contentType = response.headers.get('content-type') ?? ''
  if (contentType.includes('application/json')) {
    try {
      return await response.json()
    } catch {
      return null
    }
  }
  return await response.text()
}

function buildApiError(status: number, payload: unknown): ApiError {
  if (payload && typeof payload === 'object') {
    const body = payload as ApiErrorPayload
    const message =
      body.error?.message || `Request failed with status ${status}`
    const code = body.error?.code || 'API_ERROR'
    return new ApiError(message, status, code, payload)
  }

  return new ApiError(`Request failed with status ${status}`, status, 'API_ERROR', payload)
}

/**
 * Single-flight refresh token rotation via POST /auth/refresh.
 * Concurrent 401 callers share the same in-flight promise.
 */
export async function refreshAccessToken(): Promise<string | null> {
  const baseUrl = getApiBaseUrl()
  if (!baseUrl) return null

  if (refreshInFlight) {
    return refreshInFlight
  }

  refreshInFlight = (async () => {
    try {
      const response = await fetch(`${baseUrl}/auth/refresh`, {
        method: 'POST',
        credentials: 'include',
        headers: {
          Accept: 'application/json',
        },
      })

      if (!response.ok) {
        clearAuthToken()
        sessionExpiredHandler?.()
        return null
      }

      const payload = (await parseResponseBody(response)) as
        | ApiSuccessEnvelope<{ accessToken?: string }>
        | { accessToken?: string }
        | null

      const nextToken =
        payload && typeof payload === 'object' && 'data' in payload
          ? payload.data?.accessToken
          : (payload as { accessToken?: string } | null)?.accessToken

      if (!nextToken) {
        clearAuthToken()
        sessionExpiredHandler?.()
        return null
      }

      setAuthToken(nextToken)
      return nextToken
    } catch {
      clearAuthToken()
      sessionExpiredHandler?.()
      return null
    } finally {
      refreshInFlight = null
    }
  })()

  return refreshInFlight
}

export type ApiRequestOptions = RequestInit & {
  skipAuthRefresh?: boolean
  _retried?: boolean
}

export async function apiRequest<T>(
  path: string,
  options: ApiRequestOptions = {},
): Promise<T> {
  const baseUrl = getApiBaseUrl()

  if (!baseUrl) {
    throw new ApiError('Backend API base URL is not configured.', 0, 'BACKEND_UNCONFIGURED')
  }

  const { skipAuthRefresh = false, _retried = false, ...fetchOptions } = options
  const normalizedPath = path.startsWith('/') ? path : `/${path}`
  const headers = new Headers(fetchOptions.headers)

  if (!headers.has('Content-Type') && fetchOptions.body && !(fetchOptions.body instanceof FormData)) {
    headers.set('Content-Type', 'application/json')
  }

  const token = getAuthToken()
  if (token && !headers.has('Authorization')) {
    headers.set('Authorization', `Bearer ${token}`)
  }

  const response = await fetch(`${baseUrl}${normalizedPath}`, {
    ...fetchOptions,
    credentials: 'include',
    headers,
  })

  const isRefreshEligible =
    response.status === 401 &&
    !skipAuthRefresh &&
    !_retried &&
    !NON_REFRESHABLE_AUTH_PATHS.has(normalizedPath)

  if (isRefreshEligible) {
    const refreshedToken = await refreshAccessToken()
    if (refreshedToken) {
      const retryHeaders = new Headers(fetchOptions.headers)
      if (!retryHeaders.has('Content-Type') && fetchOptions.body && !(fetchOptions.body instanceof FormData)) {
        retryHeaders.set('Content-Type', 'application/json')
      }
      retryHeaders.set('Authorization', `Bearer ${refreshedToken}`)

      return apiRequest<T>(normalizedPath, {
        ...fetchOptions,
        headers: retryHeaders,
        skipAuthRefresh: true,
        _retried: true,
      })
    }
  }

  const payload = await parseResponseBody(response)

  if (!response.ok) {
    throw buildApiError(response.status, payload)
  }

  // Unwrap backend { success: true, data } envelope transparently when present
  if (
    payload &&
    typeof payload === 'object' &&
    'success' in payload &&
    (payload as { success?: unknown }).success === true &&
    'data' in payload
  ) {
    return (payload as ApiSuccessEnvelope<T>).data
  }

  return payload as T
}
