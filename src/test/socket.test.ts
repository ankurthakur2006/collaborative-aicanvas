import { beforeEach, describe, expect, it, vi } from 'vitest'
import { act, renderHook } from '@testing-library/react'
import { useCanvasSocket } from '../hooks/useCanvasSocket'

type Listener = (...args: unknown[]) => void

const mockSocket = {
  connected: false,
  listeners: new Map<string, Set<Listener>>(),
  on: vi.fn((event: string, fn: Listener) => {
    const set = mockSocket.listeners.get(event) ?? new Set()
    set.add(fn)
    mockSocket.listeners.set(event, set)
  }),
  off: vi.fn((event: string, fn: Listener) => {
    mockSocket.listeners.get(event)?.delete(fn)
  }),
  emit: vi.fn((event: string, payload: unknown, ack?: (res: unknown) => void) => {
    if (event === 'object:update' && ack) {
      ack({
        success: false,
        error: {
          code: 'VERSION_CONFLICT',
          message: 'Object modified by another user.',
        },
        latestObject: {
          id: 'obj-1',
          canvasId: 'c1',
          type: 'sticky-note',
          data: { x: 320, y: 200, width: 200, height: 150, content: 'Remote' },
          version: 4,
        },
      })
    } else if (ack) {
      ack({ success: true, data: { joined: true, payload } })
    }
  }),
  connect: vi.fn(() => {
    mockSocket.connected = true
    for (const fn of mockSocket.listeners.get('connect') ?? []) {
      fn()
    }
  }),
  disconnect: vi.fn(() => {
    mockSocket.connected = false
  }),
  trigger(event: string, payload: unknown) {
    for (const fn of mockSocket.listeners.get(event) ?? []) {
      fn(payload)
    }
  },
}

const ioMock = vi.fn((..._args: unknown[]) => {
  void _args
  return mockSocket
})

vi.mock('socket.io-client', () => ({
  io: (...args: unknown[]) => ioMock(...args),
}))

describe('Socket.IO Collaboration', () => {
  beforeEach(() => {
    vi.unstubAllEnvs()
    vi.stubEnv('VITE_API_BASE_URL', 'http://localhost:5001/api')
    vi.stubEnv('VITE_SOCKET_URL', 'http://localhost:5001')
    mockSocket.connected = false
    mockSocket.listeners.clear()
    mockSocket.on.mockClear()
    mockSocket.off.mockClear()
    mockSocket.emit.mockClear()
    mockSocket.connect.mockClear()
    mockSocket.disconnect.mockClear()
    ioMock.mockClear()
  })

  it('connects with JWT auth, joins/leaves rooms, syncs state, and cleans up listeners', () => {
    const onSyncObjects = vi.fn()
    const onRemoteObjectUpsert = vi.fn()
    const onRemoteObjectDelete = vi.fn()
    const onVersionConflict = vi.fn()

    const { result, rerender, unmount } = renderHook(
      ({ canvasId }) =>
        useCanvasSocket({
          canvasId,
          enabled: true,
          accessToken: 'jwt-socket-token',
          onSyncObjects,
          onRemoteObjectUpsert,
          onRemoteObjectDelete,
          onVersionConflict,
        }),
      { initialProps: { canvasId: 'canvas-1' } },
    )

    expect(ioMock).toHaveBeenCalledWith(
      'http://localhost:5001',
      expect.objectContaining({
        auth: { token: 'jwt-socket-token' },
      }),
    )
    expect(mockSocket.emit).toHaveBeenCalledWith(
      'canvas:join',
      { canvasId: 'canvas-1' },
      expect.any(Function),
    )
    expect(result.current.connected).toBe(true)

    act(() => {
      mockSocket.trigger('canvas:sync', {
        canvasId: 'canvas-1',
        workspaceId: 'ws-1',
        canvas: { id: 'canvas-1', name: 'Main' },
        objects: [
          {
            id: 'obj-1',
            canvasId: 'canvas-1',
            type: 'sticky-note',
            data: { x: 10, y: 20, width: 200, height: 150, text: 'Synced' },
            version: 1,
          },
        ],
        users: [{ userId: 'u2', name: 'Ankur', avatar: null }],
      })
    })

    expect(onSyncObjects).toHaveBeenCalledTimes(1)
    expect(result.current.users).toHaveLength(1)

    act(() => {
      mockSocket.trigger('cursor:move', {
        userId: 'u2',
        name: 'Ankur',
        x: 150,
        y: 260,
      })
    })
    expect(result.current.cursors).toHaveLength(1)

    // Switch canvases -> leaves canvas-1 and joins canvas-2
    rerender({ canvasId: 'canvas-2' })
    expect(mockSocket.emit).toHaveBeenCalledWith('canvas:leave', {
      canvasId: 'canvas-1',
    })
    expect(mockSocket.emit).toHaveBeenCalledWith(
      'canvas:join',
      { canvasId: 'canvas-2' },
      expect.any(Function),
    )

    unmount()
    expect(mockSocket.disconnect).toHaveBeenCalled()
    expect(mockSocket.off).toHaveBeenCalled()
    for (const set of mockSocket.listeners.values()) {
      expect(set.size).toBe(0)
    }
  })
})
