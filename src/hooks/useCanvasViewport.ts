import { useCallback, useState } from 'react'
import {
  DEFAULT_VIEWPORT,
  type CanvasObject,
  type CanvasViewport,
  type Point,
} from '../types/canvas'
import {
  getObjectBounds,
  zoomViewportAtPoint,
} from '../utils/canvasGeometry'

export function useCanvasViewport() {
  const [viewport, setViewport] = useState<CanvasViewport>(DEFAULT_VIEWPORT)

  const panBy = useCallback((dx: number, dy: number) => {
    setViewport((current) => ({
      ...current,
      x: current.x + dx,
      y: current.y + dy,
    }))
  }, [])

  const zoomAt = useCallback(
    (nextZoom: number, clientPoint: Point, containerRect: DOMRect) => {
      setViewport((current) =>
        zoomViewportAtPoint(current, nextZoom, clientPoint, containerRect),
      )
    },
    [],
  )

  const zoomIn = useCallback(
    (containerRect: DOMRect | null) => {
      setViewport((current) => {
        const nextZoom = current.zoom * 1.2
        if (!containerRect) {
          return { ...current, zoom: Math.min(3, Number(nextZoom.toFixed(3))) }
        }
        return zoomViewportAtPoint(
          current,
          nextZoom,
          {
            x: containerRect.left + containerRect.width / 2,
            y: containerRect.top + containerRect.height / 2,
          },
          containerRect,
        )
      })
    },
    [],
  )

  const zoomOut = useCallback(
    (containerRect: DOMRect | null) => {
      setViewport((current) => {
        const nextZoom = current.zoom / 1.2
        if (!containerRect) {
          return { ...current, zoom: Math.max(0.2, Number(nextZoom.toFixed(3))) }
        }
        return zoomViewportAtPoint(
          current,
          nextZoom,
          {
            x: containerRect.left + containerRect.width / 2,
            y: containerRect.top + containerRect.height / 2,
          },
          containerRect,
        )
      })
    },
    [],
  )

  const resetZoom = useCallback(() => {
    setViewport(DEFAULT_VIEWPORT)
  }, [])

  const fitToContent = useCallback(
    (objects: CanvasObject[], containerRect: DOMRect | null) => {
      if (!containerRect || objects.length === 0) {
        setViewport(DEFAULT_VIEWPORT)
        return
      }

      const objectsById = new Map(objects.map((obj) => [obj.id, obj]))
      let minX = Infinity
      let minY = Infinity
      let maxX = -Infinity
      let maxY = -Infinity

      for (const obj of objects) {
        const bounds = getObjectBounds(obj, objectsById)
        minX = Math.min(minX, bounds.x)
        minY = Math.min(minY, bounds.y)
        maxX = Math.max(maxX, bounds.x + bounds.width)
        maxY = Math.max(maxY, bounds.y + bounds.height)
      }

      const contentW = Math.max(maxX - minX, 1)
      const contentH = Math.max(maxY - minY, 1)
      const padding = 80
      const availableW = Math.max(containerRect.width - padding * 2, 120)
      const availableH = Math.max(containerRect.height - padding * 2, 120)
      const zoom = Math.min(
        1.5,
        Math.max(0.2, Math.min(availableW / contentW, availableH / contentH)),
      )

      const centerX = minX + contentW / 2
      const centerY = minY + contentH / 2

      setViewport({
        zoom: Number(zoom.toFixed(3)),
        x: containerRect.width / 2 - centerX * zoom,
        y: containerRect.height / 2 - centerY * zoom,
      })
    },
    [],
  )

  return {
    viewport,
    panBy,
    zoomAt,
    zoomIn,
    zoomOut,
    resetZoom,
    fitToContent,
  }
}
