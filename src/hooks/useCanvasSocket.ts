import { useCallback, useEffect, useRef, useState } from 'react'
import type { Socket } from 'socket.io-client'
import type { CanvasObject } from '../types/canvas'
import {
  fromBackendCanvasObject,
  toBackendCanvasObject,
  toBackendPatchPayload,
  type BackendCanvasObject,
} from '../utils/canvasAdapter'
import {
  createCanvasSocket,
  emitWithAck,
  type CanvasSyncPayload,
  type PresenceUser,
  type RemoteCursor,
} from '../services/socketService'

type Options = {
  canvasId: string
  enabled: boolean
  accessToken?: string | null
  onSyncObjects?: (objects: CanvasObject[]) => void
  onRemoteObjectUpsert?: (obj: CanvasObject) => void
  onRemoteObjectDelete?: (objectId: string) => void
  onVersionConflict?: (latestObject: CanvasObject, message: string) => void
}

export function useCanvasSocket({
  canvasId,
  enabled,
  accessToken,
  onSyncObjects,
  onRemoteObjectUpsert,
  onRemoteObjectDelete,
  onVersionConflict,
}: Options) {
  const socketRef = useRef<Socket | null>(null)
  const joinedCanvasRef = useRef<string | null>(null)

  const [connected, setConnected] = useState(false)
  const [users, setUsers] = useState<PresenceUser[]>([])
  const [cursors, setCursors] = useState<Record<string, RemoteCursor>>({})

  useEffect(() => {
    if (!enabled) {
      return
    }

    const socket = createCanvasSocket(accessToken)
    if (!socket) return

    socketRef.current = socket

    const joinCurrentCanvas = () => {
      if (joinedCanvasRef.current && joinedCanvasRef.current !== canvasId) {
        socket.emit('canvas:leave', { canvasId: joinedCanvasRef.current })
      }
      joinedCanvasRef.current = canvasId
      void emitWithAck(socket, 'canvas:join', { canvasId })
    }

    const handleConnect = () => {
      setConnected(true)
      joinCurrentCanvas()
    }

    const handleDisconnect = () => {
      setConnected(false)
    }

    const handleCanvasSync = (payload: CanvasSyncPayload) => {
      if (payload.canvasId !== canvasId) return
      setUsers(payload.users ?? [])
      onSyncObjects?.((payload.objects ?? []).map(fromBackendCanvasObject))
    }

    const handleUserJoined = (user: PresenceUser) => {
      setUsers((prev) =>
        prev.some((u) => u.userId === user.userId) ? prev : [...prev, user],
      )
    }

    const handleUserLeft = (payload: { userId: string }) => {
      setUsers((prev) => prev.filter((u) => u.userId !== payload.userId))
      setCursors((prev) => {
        if (!(payload.userId in prev)) return prev
        const next = { ...prev }
        delete next[payload.userId]
        return next
      })
    }

    const handleRemoteCreate = (payload: BackendCanvasObject) => {
      onRemoteObjectUpsert?.(fromBackendCanvasObject(payload))
    }

    const handleRemoteUpdate = (payload: BackendCanvasObject) => {
      onRemoteObjectUpsert?.(fromBackendCanvasObject(payload))
    }

    const handleRemoteDelete = (payload: { objectId: string }) => {
      onRemoteObjectDelete?.(payload.objectId)
    }

    const handleCursorMove = (payload: RemoteCursor) => {
      if (!payload.userId) return
      setCursors((prev) => ({
        ...prev,
        [payload.userId]: payload,
      }))
    }

    socket.on('connect', handleConnect)
    socket.on('disconnect', handleDisconnect)
    socket.on('canvas:sync', handleCanvasSync)
    socket.on('user:joined', handleUserJoined)
    socket.on('user:left', handleUserLeft)
    socket.on('object:create', handleRemoteCreate)
    socket.on('object:update', handleRemoteUpdate)
    socket.on('object:delete', handleRemoteDelete)
    socket.on('cursor:move', handleCursorMove)

    socket.connect()

    return () => {
      if (joinedCanvasRef.current) {
        socket.emit('canvas:leave', { canvasId: joinedCanvasRef.current })
        joinedCanvasRef.current = null
      }
      socket.off('connect', handleConnect)
      socket.off('disconnect', handleDisconnect)
      socket.off('canvas:sync', handleCanvasSync)
      socket.off('user:joined', handleUserJoined)
      socket.off('user:left', handleUserLeft)
      socket.off('object:create', handleRemoteCreate)
      socket.off('object:update', handleRemoteUpdate)
      socket.off('object:delete', handleRemoteDelete)
      socket.off('cursor:move', handleCursorMove)
      socket.disconnect()
      socketRef.current = null
      setConnected(false)
    }
  }, [
    accessToken,
    canvasId,
    enabled,
    onRemoteObjectDelete,
    onRemoteObjectUpsert,
    onSyncObjects,
  ])

  const emitObjectCreate = useCallback(
    async (obj: CanvasObject) => {
      const socket = socketRef.current
      if (!socket || !socket.connected) return null

      const serialized = toBackendCanvasObject(obj)
      return emitWithAck(socket, 'object:create', {
        canvasId,
        type: serialized.type,
        data: serialized.data,
      })
    },
    [canvasId],
  )

  const emitObjectUpdate = useCallback(
    async (current: CanvasObject, patch: Partial<CanvasObject>) => {
      const socket = socketRef.current
      if (!socket || !socket.connected) return null

      const payload = toBackendPatchPayload(current, patch)
      const ack = await emitWithAck(socket, 'object:update', {
        canvasId,
        objectId: current.id,
        baseVersion: payload.baseVersion,
        data: payload.data,
      })

      if (!ack.success && ack.error?.code === 'VERSION_CONFLICT' && ack.latestObject) {
        onVersionConflict?.(
          fromBackendCanvasObject(ack.latestObject),
          ack.error.message ?? 'Object modified by another user.',
        )
      }
      return ack
    },
    [canvasId, onVersionConflict],
  )

  const emitObjectDelete = useCallback(
    async (obj: CanvasObject) => {
      const socket = socketRef.current
      if (!socket || !socket.connected) return null

      return emitWithAck(socket, 'object:delete', {
        canvasId,
        objectId: obj.id,
        baseVersion: obj.version ?? 1,
      })
    },
    [canvasId],
  )

  const emitCursorMove = useCallback(
    (x: number, y: number) => {
      const socket = socketRef.current
      if (!socket || !socket.connected) return
      socket.emit('cursor:move', { canvasId, x, y })
    },
    [canvasId],
  )

  return {
    connected: enabled && connected,
    users: enabled ? users : [],
    cursors: enabled ? Object.values(cursors) : [],
    emitObjectCreate,
    emitObjectUpdate,
    emitObjectDelete,
    emitCursorMove,
  }
}
