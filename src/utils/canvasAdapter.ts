import {
  STICKY_SWATCHES,
  SHAPE_SWATCHES,
  type CanvasObject,
  type CanvasObjectStyle,
} from '../types/canvas'

export type BackendCanvasObjectType =
  | 'sticky-note'
  | 'text'
  | 'shape'
  | 'connector'
  | 'image'
  | string

export type BackendCanvasObjectData = {
  x?: number
  y?: number
  width?: number
  height?: number
  zIndex?: number
  text?: string
  content?: string
  color?: string
  shapeType?: 'rectangle' | 'ellipse'
  style?: Partial<CanvasObjectStyle>
  startX?: number
  startY?: number
  endX?: number
  endY?: number
  fromId?: string
  toId?: string
  [key: string]: unknown
}

export type BackendCanvasObject = {
  id: string
  canvasId?: string
  type: BackendCanvasObjectType
  data: BackendCanvasObjectData
  parentId?: string | null
  locked?: boolean
  version: number
  createdBy?: string
  createdAt?: string
  updatedAt?: string
}

export type BackendCreateObjectRequest = {
  type: BackendCanvasObjectType
  data: BackendCanvasObjectData
  locked?: boolean
}

export type BackendUpdateObjectRequest = {
  baseVersion: number
  data: BackendCanvasObjectData
  locked?: boolean
}

export function toBackendObjectType(
  type: CanvasObject['type'],
): BackendCanvasObjectType {
  switch (type) {
    case 'sticky':
      return 'sticky-note'
    case 'rectangle':
    case 'ellipse':
      return 'shape'
    case 'text':
      return 'text'
    case 'connector':
      return 'connector'
  }
}

export function toBackendCanvasObject(
  obj: CanvasObject,
): BackendCreateObjectRequest {
  const baseData: BackendCanvasObjectData = {
    x: obj.x,
    y: obj.y,
    width: obj.width,
    height: obj.height,
    zIndex: obj.zIndex,
    style: { ...obj.style },
  }

  if (obj.type === 'sticky') {
    baseData.content = obj.content
    baseData.text = obj.content
    baseData.color = obj.style.fill
  } else if (obj.type === 'text') {
    baseData.content = obj.content
    baseData.text = obj.content
    baseData.color = obj.style.textColor
  } else if (obj.type === 'rectangle' || obj.type === 'ellipse') {
    baseData.shapeType = obj.type
    baseData.content = obj.content ?? ''
    baseData.color = obj.style.fill
  } else if (obj.type === 'connector') {
    baseData.startX = obj.startX
    baseData.startY = obj.startY
    baseData.endX = obj.endX
    baseData.endY = obj.endY
    baseData.fromId = obj.fromId
    baseData.toId = obj.toId
    baseData.color = obj.style.stroke
  }

  return {
    type: toBackendObjectType(obj.type),
    data: baseData,
    locked: Boolean(obj.locked),
  }
}

export function toBackendPatchPayload(
  current: CanvasObject,
  patch: Partial<CanvasObject>,
): BackendUpdateObjectRequest {
  const merged = { ...current, ...patch } as CanvasObject
  const serialized = toBackendCanvasObject(merged)

  return {
    baseVersion: current.version ?? 1,
    data: serialized.data,
    locked: Boolean(merged.locked),
  }
}

function resolveStyleFromBackend(
  backendType: BackendCanvasObjectType,
  data: BackendCanvasObjectData,
): CanvasObjectStyle {
  const defaultSticky = STICKY_SWATCHES[0]
  const defaultShape = SHAPE_SWATCHES[0]

  const fallbackFill =
    backendType === 'sticky-note'
      ? (data.color ?? defaultSticky.fill)
      : backendType === 'shape'
        ? (data.color ?? defaultShape.fill)
        : 'transparent'

  const fallbackStroke =
    backendType === 'sticky-note'
      ? defaultSticky.stroke
      : backendType === 'connector'
        ? (data.color ?? '#0DAB9B')
        : backendType === 'shape'
          ? defaultShape.stroke
          : 'transparent'

  const fallbackTextColor =
    backendType === 'sticky-note'
      ? defaultSticky.textColor
      : backendType === 'text'
        ? (data.color ?? '#202624')
        : defaultShape.textColor

  return {
    fill: data.style?.fill ?? fallbackFill,
    stroke: data.style?.stroke ?? fallbackStroke,
    textColor: data.style?.textColor ?? fallbackTextColor,
    fontSize:
      data.style?.fontSize ?? (backendType === 'text' ? 18 : 14),
    strokeWidth:
      data.style?.strokeWidth ??
      (backendType === 'connector' ? 2.5 : backendType === 'shape' ? 2 : 1),
  }
}

export function fromBackendCanvasObject(
  dto: BackendCanvasObject,
): CanvasObject {
  const data = dto.data ?? {}
  const now = new Date().toISOString()
  const createdAt = dto.createdAt ?? now
  const updatedAt = dto.updatedAt ?? now
  const style = resolveStyleFromBackend(dto.type, data)

  const x = typeof data.x === 'number' ? data.x : 0
  const y = typeof data.y === 'number' ? data.y : 0
  const width = typeof data.width === 'number' ? data.width : 180
  const height = typeof data.height === 'number' ? data.height : 120
  const zIndex = typeof data.zIndex === 'number' ? data.zIndex : 1
  const textValue =
    typeof data.content === 'string'
      ? data.content
      : typeof data.text === 'string'
        ? data.text
        : ''

  if (dto.type === 'connector') {
    const startX = typeof data.startX === 'number' ? data.startX : x
    const startY = typeof data.startY === 'number' ? data.startY : y
    const endX = typeof data.endX === 'number' ? data.endX : x + width
    const endY = typeof data.endY === 'number' ? data.endY : y + height

    return {
      id: dto.id,
      type: 'connector',
      x,
      y,
      width,
      height,
      zIndex,
      locked: Boolean(dto.locked),
      version: dto.version,
      startX,
      startY,
      endX,
      endY,
      fromId: typeof data.fromId === 'string' ? data.fromId : undefined,
      toId: typeof data.toId === 'string' ? data.toId : undefined,
      style,
      createdAt,
      updatedAt,
    }
  }

  if (dto.type === 'text') {
    return {
      id: dto.id,
      type: 'text',
      x,
      y,
      width,
      height,
      zIndex,
      locked: Boolean(dto.locked),
      version: dto.version,
      content: textValue,
      style,
      createdAt,
      updatedAt,
    }
  }

  if (dto.type === 'shape') {
    const shapeType = data.shapeType === 'ellipse' ? 'ellipse' : 'rectangle'
    return {
      id: dto.id,
      type: shapeType,
      x,
      y,
      width,
      height,
      zIndex,
      locked: Boolean(dto.locked),
      version: dto.version,
      content: textValue,
      style,
      createdAt,
      updatedAt,
    }
  }

  // Default & 'sticky-note'
  return {
    id: dto.id,
    type: 'sticky',
    x,
    y,
    width,
    height,
    zIndex,
    locked: Boolean(dto.locked),
    version: dto.version,
    content: textValue,
    style,
    createdAt,
    updatedAt,
  }
}
