export type AuthUser = {
  id: string
  name: string
  email: string
  avatar?: string | null
}

export type AuthStatus = 'unauthenticated' | 'authenticated' | 'loading'

export type AuthState = {
  status: AuthStatus
  user: AuthUser | null
}

export type LoginCredentials = {
  email: string
  password: string
}

export type RegisterPayload = {
  name: string
  email: string
  password: string
}

export type AuthSessionPayload = {
  user: AuthUser
  accessToken: string
  expiresIn: number
}

export type AuthActionResult = {
  connected: boolean
  authenticated: boolean
  user?: AuthUser
  message: string
}
