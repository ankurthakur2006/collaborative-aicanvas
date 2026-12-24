import { beforeEach, describe, expect, it, vi } from 'vitest'
import { act, renderHook } from '@testing-library/react'
import {
  fromBackendCanvasObject,
  toBackendCanvasObject,
  toBackendPatchPayload,
} from '../utils/canvasAdapter'
import { canvasApiService } from '../services/canvasService'
import { resetApiClientState, setAuthToken } from '../services/apiClient'
import { useCanvasObjects } from '../hooks/useCanvasObjects'
import type { CanvasObject } from '../types/canvas'

function jsonResponse(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  })
}

const sampleSticky: CanvasObject = {
  id: 'obj-sticky-1',
  type: 'sticky',
  x: 120,
  y: 160,
  width: 220,
  height: 170,
  zIndex: 3,
  locked: false,
  version: 2,
  content: 'User interview insights',
  style: {
    fill: '#DDF7F2',
    stroke: '#0DAB9B',
    textColor: '#123D39',
    fontSize: 16,
    strokeWidth: 1,
  },
  createdAt: '2026-12-10T00:00:00.000Z',
  updatedAt: '2026-12-10T00:00:00.000Z',
}

describe('Canvas Adapter, APIs, Conflicts & Undo/Redo', () => {
  beforeEach(() => {
    localStorage.clear()
    resetApiClientState()
    vi.unstubAllEnvs()
    vi.restoreAllMocks()
    vi.stubEnv('VITE_API_BASE_URL', 'http://localhost:5001/api')
    setAuthToken('valid-jwt')
  })

  it('serializes and deserializes CanvasObjects without losing properties or versions', () => {
    const serialized = toBackendCanvasObject(sampleSticky)
    expect(serialized.type).toBe('sticky-note')
    expect(serialized.data.x).toBe(120)
    expect(serialized.data.width).toBe(220)
    expect(serialized.data.style?.fontSize).toBe(16)

    const roundTripped = fromBackendCanvasObject({
      id: sampleSticky.id,
      canvasId: 'c1',
      type: serialized.type,
      data: serialized.data,
      locked: serialized.locked,
      version: 2,
    })

    expect(roundTripped.id).toBe(sampleSticky.id)
    expect(roundTripped.type).toBe('sticky')
    expect(roundTripped.version).toBe(2)
    expect(roundTripped.x).toBe(120)
    expect(roundTripped.width).toBe(220)
    expect(roundTripped.style.fill).toBe('#DDF7F2')
    if (roundTripped.type === 'sticky') {
      expect(roundTripped.content).toBe('User interview insights')
    }

    const patchPayload = toBackendPatchPayload(sampleSticky, { x: 300 })
    expect(patchPayload.baseVersion).toBe(2)
    expect(patchPayload.data.x).toBe(300)
  })

  it('deserializes minimal backend contract sticky-note format', () => {
    const obj = fromBackendCanvasObject({
      id: 'cuid-obj-1',
      canvasId: 'cuid-canvas-1',
      type: 'sticky-note',
      data: {
        x: 100,
        y: 150,
        width: 200,
        height: 150,
        text: 'New idea',
        color: '#fef08a',
      },
      locked: false,
      version: 1,
    })

    expect(obj.id).toBe('cuid-obj-1')
    expect(obj.type).toBe('sticky')
    expect(obj.version).toBe(1)
    expect(obj.style.fill).toBe('#fef08a')
    if (obj.type === 'sticky') {
      expect(obj.content).toBe('New idea')
    }
  })

  it('loads canvases, creates canvases, and handles 409 VERSION_CONFLICT', async () => {
    vi.spyOn(globalThis, 'fetch').mockImplementation(async (input, init) => {
      const url = String(input)
      const method = init?.method ?? 'GET'

      if (url.endsWith('/workspaces/ws-1/canvases') && method === 'GET') {
        return jsonResponse({
          success: true,
          data: [
            {
              id: 'c1',
              workspaceId: 'ws-1',
              name: 'Main Canvas',
              createdAt: '2026-12-10T00:00:00.000Z',
              updatedAt: '2026-12-10T00:00:00.000Z',
            },
          ],
        })
      }

      if (url.endsWith('/workspaces/ws-1/canvases') && method === 'POST') {
        return jsonResponse({
          success: true,
          data: {
            id: 'c2',
            workspaceId: 'ws-1',
            name: 'Architecture',
            createdAt: '2026-12-10T00:00:00.000Z',
            updatedAt: '2026-12-10T00:00:00.000Z',
          },
        }, 201)
      }

      if (url.endsWith('/canvases/c1/objects/obj-sticky-1') && method === 'PATCH') {
        return jsonResponse(
          {
            success: false,
            error: {
              code: 'VERSION_CONFLICT',
              message: 'Object has been modified by another user.',
            },
            latestObject: {
              id: 'obj-sticky-1',
              canvasId: 'c1',
              type: 'sticky-note',
              data: {
                x: 420,
                y: 160,
                width: 220,
                height: 170,
                content: 'Server latest',
              },
              locked: false,
              version: 5,
            },
          },
          409,
        )
      }

      return jsonResponse({}, 404)
    })

    const canvases = await canvasApiService.listCanvases('ws-1')
    expect(canvases).toHaveLength(1)

    const created = await canvasApiService.createCanvas('ws-1', 'Architecture')
    expect(created.name).toBe('Architecture')

    const result = await canvasApiService.updateObject('c1', sampleSticky, {
      x: 240,
    })

    expect(result.conflict).toBe(true)
    if (result.conflict) {
      expect(result.latestObject.version).toBe(5)
      expect(result.latestObject.x).toBe(420)
    }
  })

  it('supports undo and redo in useCanvasObjects', () => {
    const { result } = renderHook(() => useCanvasObjects('local-canvas-1'))

    act(() => {
      result.current.addObject(sampleSticky)
    })
    expect(result.current.objects).toHaveLength(1)
    expect(result.current.canUndo).toBe(true)

    act(() => {
      result.current.updateObject(sampleSticky.id, { x: 500 }, true)
    })
    expect(result.current.objects[0].x).toBe(500)

    act(() => {
      result.current.undo()
    })
    expect(result.current.objects[0].x).toBe(120)
    expect(result.current.canRedo).toBe(true)

    act(() => {
      result.current.redo()
    })
    expect(result.current.objects[0].x).toBe(500)
  })
})
