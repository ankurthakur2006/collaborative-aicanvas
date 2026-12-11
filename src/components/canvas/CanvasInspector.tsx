import {
  SHAPE_SWATCHES,
  STICKY_SWATCHES,
  type CanvasObject,
} from '../../types/canvas'

type Props = {
  selectedObject: CanvasObject
  onUpdateStyle: (patch: Partial<CanvasObject['style']>) => void
}

const TEXT_COLORS = [
  { label: 'Charcoal', value: '#202624' },
  { label: 'Teal', value: '#0DAB9B' },
  { label: 'Slate', value: '#475569' },
  { label: 'White', value: '#FFFFFF' },
]

export default function CanvasInspector({
  selectedObject,
  onUpdateStyle,
}: Props) {
  if (selectedObject.type === 'connector') {
    return (
      <div
        onPointerDown={(event) => event.stopPropagation()}
        className="flex items-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--surface)]/95 px-3 py-2 text-xs shadow-[var(--shadow-md)] backdrop-blur-xs"
      >
        <span className="font-medium text-[var(--text-secondary)]">
          Connector
        </span>
        {['#0DAB9B', '#475569', '#0284C7', '#E11D48'].map((color) => (
          <button
            key={color}
            type="button"
            aria-label={`Set connector color ${color}`}
            onClick={() => onUpdateStyle({ stroke: color })}
            style={{ backgroundColor: color }}
            className={`h-5 w-5 rounded-full border border-black/15 transition hover:scale-110 ${
              selectedObject.style.stroke === color
                ? 'ring-2 ring-[var(--brand)] ring-offset-1 ring-offset-[var(--surface)]'
                : ''
            }`}
          />
        ))}
      </div>
    )
  }

  if (selectedObject.type === 'text') {
    return (
      <div
        onPointerDown={(event) => event.stopPropagation()}
        className="flex items-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--surface)]/95 px-3 py-2 text-xs shadow-[var(--shadow-md)] backdrop-blur-xs"
      >
        <span className="font-medium text-[var(--text-secondary)]">Text</span>
        {TEXT_COLORS.map((swatch) => (
          <button
            key={swatch.label}
            type="button"
            title={swatch.label}
            aria-label={`Text color ${swatch.label}`}
            onClick={() => onUpdateStyle({ textColor: swatch.value })}
            style={{ backgroundColor: swatch.value }}
            className={`h-5 w-5 rounded-full border border-[var(--border-strong)] transition hover:scale-110 ${
              selectedObject.style.textColor === swatch.value
                ? 'ring-2 ring-[var(--brand)] ring-offset-1 ring-offset-[var(--surface)]'
                : ''
            }`}
          />
        ))}
      </div>
    )
  }

  const swatches =
    selectedObject.type === 'sticky' ? STICKY_SWATCHES : SHAPE_SWATCHES

  return (
    <div
      onPointerDown={(event) => event.stopPropagation()}
      className="flex items-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--surface)]/95 px-3 py-2 text-xs shadow-[var(--shadow-md)] backdrop-blur-xs"
    >
      <span className="font-medium capitalize text-[var(--text-secondary)]">
        {selectedObject.type}
      </span>

      <div className="flex items-center gap-1.5">
        {swatches.map((swatch) => (
          <button
            key={swatch.label}
            type="button"
            title={swatch.label}
            aria-label={`Color ${swatch.label}`}
            onClick={() =>
              onUpdateStyle({
                fill: swatch.fill,
                stroke: swatch.stroke,
                textColor: swatch.textColor,
              })
            }
            style={{
              backgroundColor:
                swatch.fill === 'transparent' ? 'var(--surface)' : swatch.fill,
              borderColor: swatch.stroke,
            }}
            className={`h-5 w-5 rounded-full border-2 transition hover:scale-110 ${
              selectedObject.style.fill === swatch.fill &&
              selectedObject.style.stroke === swatch.stroke
                ? 'ring-2 ring-[var(--brand)] ring-offset-1 ring-offset-[var(--surface)]'
                : ''
            }`}
          />
        ))}
      </div>
    </div>
  )
}
