import { ApiError, apiRequest, isBackendConfigured } from './apiClient'
import type { Canvas, CanvasObject } from '../types/canvas'
import {
  fromBackendCanvasObject,
  toBackendCanvasObject,
  toBackendPatchPayload,
  type BackendCanvasObject,
} from '../utils/canvasAdapter'

const CANVASES_KEY_PREFIX = 'aicanvas-canvases:'
const OBJECTS_KEY_PREFIX = 'aicanvas-canvas-objects:'

export interface CanvasRepository {
  loadCanvases: (workspaceId: string) => Canvas[]
  saveCanvases: (workspaceId: string, canvases: Canvas[]) => void
  deleteWorkspaceCanvases: (workspaceId: string) => void
  loadObjects: (canvasId: string) => CanvasObject[]
  saveObjects: (canvasId: string, objects: CanvasObject[]) => void
  deleteCanvasObjects: (canvasId: string) => void
}

function isValidCanvas(item: unknown): item is Canvas {
  if (!item || typeof item !== 'object') return false
  const record = item as Record<string, unknown>
  return (
    typeof record.id === 'string' &&
    typeof record.workspaceId === 'string' &&
    typeof record.name === 'string'
  )
}

function isValidCanvasObject(item: unknown): item is CanvasObject {
  if (!item || typeof item !== 'object') return false
  const record = item as Record<string, unknown>
  return (
    typeof record.id === 'string' &&
    typeof record.type === 'string' &&
    typeof record.x === 'number' &&
    typeof record.y === 'number' &&
    typeof record.width === 'number' &&
    typeof record.height === 'number' &&
    Boolean(record.style && typeof record.style === 'object')
  )
}

export function createCanvasRecord(workspaceId: string, name: string): Canvas {
  const now = new Date().toISOString()
  return {
    id: crypto.randomUUID(),
    workspaceId,
    name: name.trim() || 'Untitled Canvas',
    createdAt: now,
    updatedAt: now,
  }
}

export const localCanvasRepository: CanvasRepository = {
  loadCanvases(workspaceId: string): Canvas[] {
    try {
      const raw = localStorage.getItem(`${CANVASES_KEY_PREFIX}${workspaceId}`)
      if (raw) {
        const parsed: unknown = JSON.parse(raw)
        if (Array.isArray(parsed)) {
          const valid = parsed.filter(isValidCanvas)
          if (valid.length > 0) return valid
        }
      }
    } catch (error) {
      console.error('Could not load canvases:', error)
    }

    const defaultCanvas = createCanvasRecord(workspaceId, 'Main Canvas')
    this.saveCanvases(workspaceId, [defaultCanvas])
    return [defaultCanvas]
  },

  saveCanvases(workspaceId: string, canvases: Canvas[]): void {
    try {
      localStorage.setItem(
        `${CANVASES_KEY_PREFIX}${workspaceId}`,
        JSON.stringify(canvases),
      )
    } catch (error) {
      console.error('Could not save canvases:', error)
    }
  },

  deleteWorkspaceCanvases(workspaceId: string): void {
    try {
      const raw = localStorage.getItem(`${CANVASES_KEY_PREFIX}${workspaceId}`)
      if (raw) {
        const parsed: unknown = JSON.parse(raw)
        if (Array.isArray(parsed)) {
          for (const item of parsed) {
            if (isValidCanvas(item)) {
              localStorage.removeItem(`${OBJECTS_KEY_PREFIX}${item.id}`)
            }
          }
        }
      }
      localStorage.removeItem(`${CANVASES_KEY_PREFIX}${workspaceId}`)
    } catch (error) {
      console.error('Could not clean up workspace canvases:', error)
    }
  },

  loadObjects(canvasId: string): CanvasObject[] {
    try {
      const raw = localStorage.getItem(`${OBJECTS_KEY_PREFIX}${canvasId}`)
      if (!raw) return []
      const parsed: unknown = JSON.parse(raw)
      if (Array.isArray(parsed)) {
        return parsed.filter(isValidCanvasObject)
      }
    } catch (error) {
      console.error('Could not load canvas objects:', error)
    }
    return []
  },

  saveObjects(canvasId: string, objects: CanvasObject[]): void {
    try {
      localStorage.setItem(
        `${OBJECTS_KEY_PREFIX}${canvasId}`,
        JSON.stringify(objects),
      )
    } catch (error) {
      console.error('Could not save canvas objects:', error)
    }
  },

  deleteCanvasObjects(canvasId: string): void {
    try {
      localStorage.removeItem(`${OBJECTS_KEY_PREFIX}${canvasId}`)
    } catch (error) {
      console.error('Could not delete canvas objects:', error)
    }
  },
}

export type ObjectUpdateResult =
  | { conflict: false; object: CanvasObject }
  | { conflict: true; latestObject: CanvasObject; message: string }

export const canvasApiService = {
  isEnabled(): boolean {
    return isBackendConfigured()
  },

  async listCanvases(workspaceId: string): Promise<Canvas[]> {
    return apiRequest<Canvas[]>(`/workspaces/${workspaceId}/canvases`, {
      method: 'GET',
    })
  },

  async createCanvas(workspaceId: string, name: string): Promise<Canvas> {
    return apiRequest<Canvas>(`/workspaces/${workspaceId}/canvases`, {
      method: 'POST',
      body: JSON.stringify({ name: name.trim() || 'Untitled Canvas' }),
    })
  },

  async getCanvasWithObjects(
    canvasId: string,
  ): Promise<{ canvas: Canvas; objects: CanvasObject[] }> {
    const res = await apiRequest<{
      canvas?: Canvas
      id?: string
      workspaceId?: string
      name?: string
      createdAt?: string
      updatedAt?: string
      objects: BackendCanvasObject[]
    }>(`/canvases/${canvasId}`, {
      method: 'GET',
    })

    const canvas: Canvas = res.canvas ?? {
      id: res.id ?? canvasId,
      workspaceId: res.workspaceId ?? '',
      name: res.name ?? 'Canvas',
      createdAt: res.createdAt ?? new Date().toISOString(),
      updatedAt: res.updatedAt ?? new Date().toISOString(),
    }

    return {
      canvas,
      objects: (res.objects ?? []).map(fromBackendCanvasObject),
    }
  },

  async renameCanvas(canvasId: string, name: string): Promise<Canvas> {
    return apiRequest<Canvas>(`/canvases/${canvasId}`, {
      method: 'PATCH',
      body: JSON.stringify({ name: name.trim() }),
    })
  },

  async deleteCanvas(canvasId: string): Promise<void> {
    await apiRequest<unknown>(`/canvases/${canvasId}`, {
      method: 'DELETE',
    })
  },

  async listObjects(canvasId: string): Promise<CanvasObject[]> {
    const dtos = await apiRequest<BackendCanvasObject[]>(
      `/canvases/${canvasId}/objects`,
      { method: 'GET' },
    )
    return dtos.map(fromBackendCanvasObject)
  },

  async createObject(
    canvasId: string,
    obj: CanvasObject,
  ): Promise<CanvasObject> {
    const dto = await apiRequest<BackendCanvasObject>(
      `/canvases/${canvasId}/objects`,
      {
        method: 'POST',
        body: JSON.stringify(toBackendCanvasObject(obj)),
      },
    )
    return fromBackendCanvasObject(dto)
  },

  async updateObject(
    canvasId: string,
    current: CanvasObject,
    patch: Partial<CanvasObject>,
  ): Promise<ObjectUpdateResult> {
    try {
      const dto = await apiRequest<BackendCanvasObject>(
        `/canvases/${canvasId}/objects/${current.id}`,
        {
          method: 'PATCH',
          body: JSON.stringify(toBackendPatchPayload(current, patch)),
        },
      )
      return {
        conflict: false,
        object: fromBackendCanvasObject(dto),
      }
    } catch (error) {
      if (error instanceof ApiError && error.status === 409) {
        const details = error.details as
          | { latestObject?: BackendCanvasObject }
          | undefined
        if (details?.latestObject) {
          return {
            conflict: true,
            latestObject: fromBackendCanvasObject(details.latestObject),
            message: error.message,
          }
        }
      }
      throw error
    }
  },

  async deleteObject(canvasId: string, objectId: string): Promise<void> {
    await apiRequest<unknown>(`/canvases/${canvasId}/objects/${objectId}`, {
      method: 'DELETE',
    })
  },
}
