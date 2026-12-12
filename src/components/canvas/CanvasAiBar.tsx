import { useEffect, useRef, useState, type FormEvent } from 'react'
import { ArrowUp, Info, Sparkles, X } from 'lucide-react'

const SUGGESTIONS = ['Cluster notes', 'Summarize board', 'Map user flow']

export default function CanvasAiBar() {
  const [prompt, setPrompt] = useState('')
  const [notice, setNotice] = useState<string | null>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'j') {
        event.preventDefault()
        inputRef.current?.focus()
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [])

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!prompt.trim()) {
      setNotice('Enter a prompt or pick a suggestion to preview AI readiness.')
      return
    }
    setNotice(
      'AI canvas actions are not connected yet. Backend AI endpoints will power this bar in the next phase.',
    )
  }

  return (
    <div
      onPointerDown={(event) => event.stopPropagation()}
      className="flex w-full max-w-xl flex-col items-center gap-2"
    >
      {notice && (
        <div
          role="status"
          className="glass-panel-strong animate-modal-in flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs text-[var(--text-primary)]"
        >
          <Info size={14} className="shrink-0 text-[var(--brand)]" />
          <span>{notice}</span>
          <button
            type="button"
            onClick={() => setNotice(null)}
            aria-label="Dismiss AI notice"
            className="rounded p-0.5 text-[var(--text-muted)] hover:text-[var(--text-primary)]"
          >
            <X size={13} />
          </button>
        </div>
      )}

      <div className="hidden items-center gap-1.5 sm:flex">
        {SUGGESTIONS.map((item) => (
          <button
            key={item}
            type="button"
            onClick={() => {
              setPrompt(item)
              inputRef.current?.focus()
            }}
            className="glass-panel rounded-lg px-2.5 py-1 text-[10px] font-medium text-[var(--text-secondary)] transition hover:border-[var(--brand)]/50 hover:text-[var(--text-primary)]"
          >
            {item}
          </button>
        ))}
      </div>

      <form
        onSubmit={handleSubmit}
        className="glass-panel-strong flex w-full items-center gap-2 rounded-2xl p-1.5 pl-3"
      >
        <Sparkles size={15} className="shrink-0 text-[var(--brand)]" />

        <input
          ref={inputRef}
          type="text"
          value={prompt}
          onChange={(event) => setPrompt(event.target.value)}
          onKeyDown={(event) => event.stopPropagation()}
          placeholder="Ask AI to organize, connect, summarize or create..."
          aria-label="Ask AI prompt"
          className="min-w-0 flex-1 bg-transparent text-xs text-[var(--text-primary)] outline-none placeholder:text-[var(--text-muted)]"
        />

        <kbd className="hidden shrink-0 rounded-md border border-[var(--border)] bg-[var(--surface-secondary)] px-1.5 py-0.5 text-[10px] font-medium text-[var(--text-muted)] sm:inline-block">
          ⌘J
        </kbd>

        <button
          type="submit"
          aria-label="Submit AI prompt"
          className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[var(--brand)] text-[var(--brand-contrast)] transition hover:bg-[var(--brand-hover)] active:scale-95"
        >
          <ArrowUp size={15} />
        </button>
      </form>
    </div>
  )
}
