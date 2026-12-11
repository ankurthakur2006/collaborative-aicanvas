import type { Canvas, CanvasObject } from '../types/canvas'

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
