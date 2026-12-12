import {
  MAX_ZOOM,
  MIN_ZOOM,
  STICKY_SWATCHES,
  SHAPE_SWATCHES,
  type Bounds,
  type CanvasObject,
  type CanvasObjectType,
  type CanvasViewport,
  type ConnectorObject,
  type Point,
} from '../types/canvas'

export function clampZoom(zoom: number): number {
  return Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, Number(zoom.toFixed(3))))
}

export function screenToWorld(
  clientPoint: Point,
  containerRect: DOMRect,
  viewport: CanvasViewport,
): Point {
  return {
    x: (clientPoint.x - containerRect.left - viewport.x) / viewport.zoom,
    y: (clientPoint.y - containerRect.top - viewport.y) / viewport.zoom,
  }
}

export function zoomViewportAtPoint(
  viewport: CanvasViewport,
  nextZoomRaw: number,
  clientPoint: Point,
  containerRect: DOMRect,
): CanvasViewport {
  const nextZoom = clampZoom(nextZoomRaw)
  if (nextZoom === viewport.zoom) return viewport

  const localX = clientPoint.x - containerRect.left
  const localY = clientPoint.y - containerRect.top
  const worldX = (localX - viewport.x) / viewport.zoom
  const worldY = (localY - viewport.y) / viewport.zoom

  return {
    zoom: nextZoom,
    x: localX - worldX * nextZoom,
    y: localY - worldY * nextZoom,
  }
}

export function getObjectCenter(obj: CanvasObject): Point {
  if (obj.type === 'connector') {
    return {
      x: (obj.startX + obj.endX) / 2,
      y: (obj.startY + obj.endY) / 2,
    }
  }
  return {
    x: obj.x + obj.width / 2,
    y: obj.y + obj.height / 2,
  }
}

export function getAnchorOnBox(box: Bounds, towards: Point): Point {
  const cx = box.x + box.width / 2
  const cy = box.y + box.height / 2
  const dx = towards.x - cx
  const dy = towards.y - cy

  if (dx === 0 && dy === 0) {
    return { x: cx, y: cy }
  }

  const halfW = Math.max(box.width / 2, 1)
  const halfH = Math.max(box.height / 2, 1)
  const scale = Math.min(
    halfW / (Math.abs(dx) || 0.0001),
    halfH / (Math.abs(dy) || 0.0001),
  )

  return {
    x: cx + dx * scale,
    y: cy + dy * scale,
  }
}

export function resolveConnectorEndpoints(
  connector: ConnectorObject,
  objectsById: Map<string, CanvasObject>,
): { start: Point; end: Point } {
  const fromObj = connector.fromId
    ? objectsById.get(connector.fromId)
    : undefined
  const toObj = connector.toId
    ? objectsById.get(connector.toId)
    : undefined

  const rawStart = fromObj
    ? getObjectCenter(fromObj)
    : { x: connector.startX, y: connector.startY }
  const rawEnd = toObj
    ? getObjectCenter(toObj)
    : { x: connector.endX, y: connector.endY }

  const start =
    fromObj && fromObj.type !== 'connector'
      ? getAnchorOnBox(fromObj, rawEnd)
      : rawStart
  const end =
    toObj && toObj.type !== 'connector'
      ? getAnchorOnBox(toObj, rawStart)
      : rawEnd

  return { start, end }
}

export function getObjectBounds(
  obj: CanvasObject,
  objectsById?: Map<string, CanvasObject>,
): Bounds {
  if (obj.type === 'connector') {
    const { start, end } = objectsById
      ? resolveConnectorEndpoints(obj, objectsById)
      : {
          start: { x: obj.startX, y: obj.startY },
          end: { x: obj.endX, y: obj.endY },
        }
    const minX = Math.min(start.x, end.x)
    const minY = Math.min(start.y, end.y)
    const maxX = Math.max(start.x, end.x)
    const maxY = Math.max(start.y, end.y)
    return {
      x: minX,
      y: minY,
      width: Math.max(maxX - minX, 8),
      height: Math.max(maxY - minY, 8),
    }
  }

  return {
    x: obj.x,
    y: obj.y,
    width: obj.width,
    height: obj.height,
  }
}

export function boundsIntersect(a: Bounds, b: Bounds): boolean {
  return !(
    a.x + a.width < b.x ||
    b.x + b.width < a.x ||
    a.y + a.height < b.y ||
    b.y + b.height < a.y
  )
}

export function pointNearSegment(
  point: Point,
  a: Point,
  b: Point,
  threshold = 10,
): boolean {
  const dx = b.x - a.x
  const dy = b.y - a.y
  const lenSq = dx * dx + dy * dy

  if (lenSq === 0) {
    return Math.hypot(point.x - a.x, point.y - a.y) <= threshold
  }

  const t = Math.max(
    0,
    Math.min(1, ((point.x - a.x) * dx + (point.y - a.y) * dy) / lenSq),
  )
  const projX = a.x + t * dx
  const projY = a.y + t * dy
  return Math.hypot(point.x - projX, point.y - projY) <= threshold
}

export type SnapGuide = {
  orientation: 'vertical' | 'horizontal'
  position: number
}

export function computeSnapAndGuides(
  movingBox: Bounds,
  otherObjects: CanvasObject[],
  threshold = 6,
): { dx: number; dy: number; guides: SnapGuide[] } {
  let bestDx = 0
  let bestDistX = threshold + 1
  let snapXPos: number | null = null

  let bestDy = 0
  let bestDistY = threshold + 1
  let snapYPos: number | null = null

  const mLeft = movingBox.x
  const mCenterX = movingBox.x + movingBox.width / 2
  const mRight = movingBox.x + movingBox.width

  const mTop = movingBox.y
  const mCenterY = movingBox.y + movingBox.height / 2
  const mBottom = movingBox.y + movingBox.height

  for (const other of otherObjects) {
    if (other.type === 'connector') continue

    const oXs = [other.x, other.x + other.width / 2, other.x + other.width]
    const mXs = [mLeft, mCenterX, mRight]

    for (const mx of mXs) {
      for (const ox of oXs) {
        const diff = ox - mx
        const dist = Math.abs(diff)
        if (dist < bestDistX) {
          bestDistX = dist
          bestDx = diff
          snapXPos = ox
        }
      }
    }

    const oYs = [other.y, other.y + other.height / 2, other.y + other.height]
    const mYs = [mTop, mCenterY, mBottom]

    for (const my of mYs) {
      for (const oy of oYs) {
        const diff = oy - my
        const dist = Math.abs(diff)
        if (dist < bestDistY) {
          bestDistY = dist
          bestDy = diff
          snapYPos = oy
        }
      }
    }
  }

  const guides: SnapGuide[] = []
  if (snapXPos !== null && bestDistX <= threshold) {
    guides.push({ orientation: 'vertical', position: snapXPos })
  } else {
    bestDx = 0
  }

  if (snapYPos !== null && bestDistY <= threshold) {
    guides.push({ orientation: 'horizontal', position: snapYPos })
  } else {
    bestDy = 0
  }

  return { dx: bestDx, dy: bestDy, guides }
}

export function createDefaultObject(
  type: Exclude<CanvasObjectType, 'connector'>,
  worldPoint: Point,
  zIndex: number,
): CanvasObject {
  const now = new Date().toISOString()
  const id = crypto.randomUUID()

  switch (type) {
    case 'sticky': {
      const width = 200
      const height = 160
      const swatch = STICKY_SWATCHES[0]
      return {
        id,
        type: 'sticky',
        x: Math.round(worldPoint.x - width / 2),
        y: Math.round(worldPoint.y - height / 2),
        width,
        height,
        zIndex,
        content: 'Double-click to edit',
        style: {
          fill: swatch.fill,
          stroke: swatch.stroke,
          textColor: swatch.textColor,
          fontSize: 14,
        },
        createdAt: now,
        updatedAt: now,
      }
    }

    case 'text': {
      const width = 200
      const height = 52
      return {
        id,
        type: 'text',
        x: Math.round(worldPoint.x - width / 2),
        y: Math.round(worldPoint.y - height / 2),
        width,
        height,
        zIndex,
        content: 'Text label',
        style: {
          fill: 'transparent',
          stroke: 'transparent',
          textColor: '#202624',
          fontSize: 18,
        },
        createdAt: now,
        updatedAt: now,
      }
    }

    case 'rectangle': {
      const width = 180
      const height = 120
      const swatch = SHAPE_SWATCHES[0]
      return {
        id,
        type: 'rectangle',
        x: Math.round(worldPoint.x - width / 2),
        y: Math.round(worldPoint.y - height / 2),
        width,
        height,
        zIndex,
        content: '',
        style: {
          fill: swatch.fill,
          stroke: swatch.stroke,
          textColor: swatch.textColor,
          strokeWidth: 2,
          fontSize: 14,
        },
        createdAt: now,
        updatedAt: now,
      }
    }

    case 'ellipse': {
      const width = 160
      const height = 120
      const swatch = SHAPE_SWATCHES[2]
      return {
        id,
        type: 'ellipse',
        x: Math.round(worldPoint.x - width / 2),
        y: Math.round(worldPoint.y - height / 2),
        width,
        height,
        zIndex,
        content: '',
        style: {
          fill: swatch.fill,
          stroke: swatch.stroke,
          textColor: swatch.textColor,
          strokeWidth: 2,
          fontSize: 14,
        },
        createdAt: now,
        updatedAt: now,
      }
    }
  }
}

export function createConnectorObject(
  start: Point,
  end: Point,
  zIndex: number,
  fromId?: string,
  toId?: string,
): ConnectorObject {
  const now = new Date().toISOString()
  return {
    id: crypto.randomUUID(),
    type: 'connector',
    x: Math.min(start.x, end.x),
    y: Math.min(start.y, end.y),
    width: Math.max(Math.abs(end.x - start.x), 8),
    height: Math.max(Math.abs(end.y - start.y), 8),
    startX: start.x,
    startY: start.y,
    endX: end.x,
    endY: end.y,
    fromId,
    toId,
    zIndex,
    style: {
      fill: 'transparent',
      stroke: '#0DAB9B',
      textColor: '#202624',
      strokeWidth: 2.5,
    },
    createdAt: now,
    updatedAt: now,
  }
}
