import { useEffect, useRef } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import './FindUsModal.css'

type FindUsModalProps = {
  open: boolean
  onClose: () => void
}

export function FindUsModal({ open, onClose }: FindUsModalProps) {
  const panelRef = useRef<HTMLDivElement>(null)

  // Body scroll lock
  useEffect(() => {
    if (!open) return
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = prev
    }
  }, [open])

  // Focus trap + Esc + restore-focus-on-close
  useEffect(() => {
    if (!open) return
    const prevActive = document.activeElement as HTMLElement | null

    const getFocusables = () =>
      Array.from(
        panelRef.current?.querySelectorAll<HTMLElement>(
          'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])',
        ) ?? [],
      )

    const id = window.requestAnimationFrame(() => {
      const focusables = getFocusables()
      focusables[0]?.focus()
    })

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault()
        onClose()
        return
      }
      if (e.key === 'Tab') {
        const focusables = getFocusables()
        if (focusables.length === 0) return
        const first = focusables[0]
        const last = focusables[focusables.length - 1]
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault()
          last.focus()
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault()
          first.focus()
        }
      }
    }
    document.addEventListener('keydown', onKey)
    return () => {
      window.cancelAnimationFrame(id)
      document.removeEventListener('keydown', onKey)
      prevActive?.focus?.()
    }
  }, [open, onClose])

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="findus-modal"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          onClick={onClose}
          role="dialog"
          aria-modal="true"
          aria-labelledby="findus-modal-title"
        >
          <motion.div
            ref={panelRef}
            className="findus-modal__panel"
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.96 }}
            transition={{ duration: 0.3, ease: 'easeOut' }}
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              className="findus-modal__close"
              onClick={onClose}
              aria-label="Close"
            >
              <svg
                viewBox="0 0 24 24"
                width="18"
                height="18"
                fill="none"
                stroke="currentColor"
                aria-hidden="true"
              >
                <path
                  d="M6 6l12 12M18 6L6 18"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                />
              </svg>
            </button>

            <div className="findus-modal__eyebrow">COMING SOON</div>
            <span className="findus-modal__rule" aria-hidden="true" />
            <h2 id="findus-modal-title" className="findus-modal__title">
              Our doors are still being built.
            </h2>
            <p className="findus-modal__body">
              The first The Bean cafe opens later this year. Be the first to
              know when we pour.
            </p>
            <p className="findus-modal__footer">Until then — slowly.</p>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
