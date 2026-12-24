export type Canvas = {
  id: string
  workspaceId: string
  name: string
  createdAt: string
  updatedAt: string
}

export type CanvasTool =
  | 'select'
  | 'hand'
  | 'sticky'
  | 'text'
  | 'rectangle'
  | 'ellipse'
  | 'connector'

export type CanvasObjectType =
  | 'sticky'
  | 'text'
  | 'rectangle'
  | 'ellipse'
  | 'connector'

export type CanvasObjectStyle = {
  fill: string
  stroke: string
  textColor: string
  fontSize?: number
  strokeWidth?: number
}

export type CanvasObjectBase = {
  id: string
  type: CanvasObjectType
  x: number
  y: number
  width: number
  height: number
  zIndex: number
  locked?: boolean
  version?: number
  style: CanvasObjectStyle
  createdAt: string
  updatedAt: string
}

export type StickyNoteObject = CanvasObjectBase & {
  type: 'sticky'
  content: string
}

export type TextObject = CanvasObjectBase & {
  type: 'text'
  content: string
}

export type ShapeObject = CanvasObjectBase & {
  type: 'rectangle' | 'ellipse'
  content?: string
}

export type ConnectorObject = CanvasObjectBase & {
  type: 'connector'
  fromId?: string
  toId?: string
  startX: number
  startY: number
  endX: number
  endY: number
}

export type CanvasObject =
  | StickyNoteObject
  | TextObject
  | ShapeObject
  | ConnectorObject

export type CanvasViewport = {
  x: number
  y: number
  zoom: number
}

export type Point = {
  x: number
  y: number
}

export type Bounds = {
  x: number
  y: number
  width: number
  height: number
}

export const STICKY_SWATCHES = [
  { label: 'Mint Teal', fill: '#DDF7F2', stroke: '#0DAB9B', textColor: '#123D39' },
  { label: 'Warm Sand', fill: '#FEF3C7', stroke: '#D97706', textColor: '#451A03' },
  { label: 'Sky Blue', fill: '#E0F2FE', stroke: '#0284C7', textColor: '#0C4A6E' },
  { label: 'Soft Rose', fill: '#FFE4E6', stroke: '#E11D48', textColor: '#4C0519' },
  { label: 'Lavender', fill: '#EDE9FE', stroke: '#7C3AED', textColor: '#2E1065' },
] as const

export const SHAPE_SWATCHES = [
  { label: 'Teal', fill: '#DDF7F2', stroke: '#0DAB9B', textColor: '#123D39' },
  { label: 'Slate', fill: '#F1F5F9', stroke: '#475569', textColor: '#0F172A' },
  { label: 'Sky', fill: '#E0F2FE', stroke: '#0284C7', textColor: '#0C4A6E' },
  { label: 'Emerald', fill: '#D1FAE5', stroke: '#059669', textColor: '#064E3B' },
  { label: 'Transparent', fill: 'transparent', stroke: '#0DAB9B', textColor: '#202624' },
] as const

export const MIN_ZOOM = 0.2
export const MAX_ZOOM = 3.0
export const DEFAULT_VIEWPORT: CanvasViewport = { x: 0, y: 0, zoom: 1 }
