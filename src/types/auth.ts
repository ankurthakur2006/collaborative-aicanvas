export type AuthUser = {
  id: string
  name: string
  email: string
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

export type AuthActionResult = {
  connected: boolean
  message: string
}
