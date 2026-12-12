import { useMemo } from 'react'
import type { CanvasObject, CanvasViewport } from '../../types/canvas'
import { getObjectBounds } from '../../utils/canvasGeometry'

type Props = {
  objects: CanvasObject[]
  viewport: CanvasViewport
}

export default function CanvasMinimap({ objects, viewport }: Props) {
  const { items, viewBox } = useMemo(() => {
    const objectsById = new Map(objects.map((o) => [o.id, o]))
    let minX = -400
    let minY = -300
    let maxX = 1200
    let maxY = 800

    for (const obj of objects) {
      const b = getObjectBounds(obj, objectsById)
      minX = Math.min(minX, b.x - 80)
      minY = Math.min(minY, b.y - 80)
      maxX = Math.max(maxX, b.x + b.width + 80)
      maxY = Math.max(maxY, b.y + b.height + 80)
    }

    const width = Math.max(maxX - minX, 400)
    const height = Math.max(maxY - minY, 300)

    return {
      viewBox: { minX, minY, width, height },
      items: objects.map((obj) => ({
        id: obj.id,
        type: obj.type,
        bounds: getObjectBounds(obj, objectsById),
      })),
    }
  }, [objects])

  const mapW = 148
  const mapH = 92
  const scale = Math.min(mapW / viewBox.width, mapH / viewBox.height)

  const vpWorldX = -viewport.x / viewport.zoom
  const vpWorldY = -viewport.y / viewport.zoom
  const vpWorldW = 900 / viewport.zoom
  const vpWorldH = 560 / viewport.zoom

  return (
    <div
      aria-label="Canvas minimap"
      onPointerDown={(event) => event.stopPropagation()}
      className="glass-panel-strong hidden overflow-hidden rounded-xl p-2 sm:block"
    >
      <svg
        width={mapW}
        height={mapH}
        viewBox={`0 0 ${mapW} ${mapH}`}
        className="block rounded-lg bg-[var(--app-bg)]/80"
      >
        {items.map(({ id, type, bounds }) => {
          const x = (bounds.x - viewBox.minX) * scale
          const y = (bounds.y - viewBox.minY) * scale
          const w = Math.max(bounds.width * scale, 4)
          const h = Math.max(bounds.height * scale, 3)

          return (
            <rect
              key={id}
              x={x}
              y={y}
              width={w}
              height={h}
              rx={1.5}
              fill={type === 'sticky' ? '#0DAB9B' : 'var(--text-muted)'}
              fillOpacity={type === 'connector' ? 0.25 : 0.55}
            />
          )
        })}

        <rect
          x={(vpWorldX - viewBox.minX) * scale}
          y={(vpWorldY - viewBox.minY) * scale}
          width={Math.max(vpWorldW * scale, 16)}
          height={Math.max(vpWorldH * scale, 10)}
          rx={2}
          fill="rgba(20, 184, 166, 0.12)"
          stroke="#14B8A6"
          strokeWidth={1.2}
        />
      </svg>

      <div className="mt-1 flex items-center justify-between px-0.5 text-[10px] font-medium text-[var(--text-muted)]">
        <span>{objects.length} items</span>
        <span className="tabular-nums">{Math.round(viewport.zoom * 100)}%</span>
      </div>
    </div>
  )
}
