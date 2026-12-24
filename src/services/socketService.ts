import { io, type Socket } from 'socket.io-client'
import { getAuthToken, getSocketBaseUrl } from './apiClient'
import type { BackendCanvasObject } from '../utils/canvasAdapter'

export type PresenceUser = {
  userId: string
  name: string
  avatar?: string | null
}

export type RemoteCursor = {
  userId: string
  name: string
  x: number
  y: number
}

export type CanvasSyncPayload = {
  canvasId: string
  workspaceId: string
  canvas: {
    id: string
    name: string
  }
  objects: BackendCanvasObject[]
  users: PresenceUser[]
}

export type SocketAck<T = Record<string, unknown>> = {
  success: boolean
  data?: T
  error?: {
    code?: string
    message?: string
  }
  latestObject?: BackendCanvasObject
}

export function createCanvasSocket(tokenOverride?: string | null): Socket | null {
  const socketUrl = getSocketBaseUrl()
  const token = tokenOverride ?? getAuthToken()

  if (!socketUrl || !token) {
    return null
  }

  return io(socketUrl, {
    auth: { token },
    autoConnect: false,
    withCredentials: true,
    transports: ['websocket', 'polling'],
  })
}

export function emitWithAck<TReq, TRes = Record<string, unknown>>(
  socket: Socket,
  event: string,
  payload: TReq,
): Promise<SocketAck<TRes>> {
  return new Promise((resolve) => {
    socket.emit(event, payload, (ack?: SocketAck<TRes>) => {
      resolve(
        ack ?? {
          success: false,
          error: { code: 'NO_ACK', message: 'No acknowledgement received.' },
        },
      )
    })
  })
}
