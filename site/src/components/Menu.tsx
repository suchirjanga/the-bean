import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import './Menu.css'

type MenuItem = { name: string; description: string }
type MenuTab = { id: string; label: string; items: MenuItem[] }

const TABS: MenuTab[] = [
  {
    id: 'espresso',
    label: 'Espresso',
    items: [
      { name: 'Espresso', description: 'A double shot. Small. Strong. Honest.' },
      { name: 'Macchiato', description: 'Espresso marked with a dot of foam.' },
      { name: 'Cortado', description: 'Equal parts espresso and warm milk.' },
      { name: 'Flat White', description: 'A double ristretto, velvety microfoam.' },
      { name: 'Cappuccino', description: 'Espresso, steamed milk, foam — in proportion.' },
      { name: 'Latte', description: 'Espresso, slow-poured milk, gentle foam.' },
      { name: 'Mocha', description: 'Espresso, single-origin chocolate, milk.' },
    ],
  },
  {
    id: 'brew-bar',
    label: 'Brew Bar',
    items: [
      { name: 'Pour Over', description: 'Hand-poured over a single-origin filter. Clean and clear.' },
      { name: 'Chemex', description: 'A slower brew. Smoother body, brighter notes.' },
      { name: 'French Press', description: 'Full immersion. Heavier body, fuller flavor.' },
      { name: 'AeroPress', description: 'Pressure-brewed. Concentrated and smooth.' },
      { name: 'Cold Brew', description: 'Steeped twelve hours. Naturally sweet, naturally smooth.' },
      { name: 'Nitro Cold Brew', description: 'Cold brew on tap. Cascading foam, creamy finish.' },
    ],
  },
  {
    id: 'pastries',
    label: 'Pastries',
    items: [
      { name: 'Almond Croissant', description: 'Twice-baked. Crisp shell, frangipane center.' },
      { name: 'Pain au Chocolat', description: 'Layered butter pastry, dark chocolate batons.' },
      { name: 'Morning Bun', description: 'Cardamom sugar, flaky spirals.' },
      { name: 'Sourdough Toast', description: "Cultured butter, flaky salt. That's it." },
      { name: 'Banana Bread', description: 'Brown butter, dark molasses, walnut.' },
      { name: 'Cardamom Knot', description: 'Slow-proofed, brushed with cardamom syrup.' },
      { name: 'Lemon Scone', description: 'Buttermilk, fresh zest, demerara crust.' },
    ],
  },
  {
    id: 'beans',
    label: 'Beans',
    items: [
      { name: 'House Blend', description: 'Our daily drinker. Chocolate, citrus, brown sugar.' },
      { name: 'Ethiopia', description: 'Single origin. Bright, floral, blueberry finish.' },
      { name: 'Colombia', description: 'Single origin. Caramel, milk chocolate, soft body.' },
      { name: 'Guatemala', description: 'Single origin. Cocoa nib, dried fig, lingering finish.' },
      { name: 'Decaf', description: 'Swiss water process. All flavor, no jitters.' },
      { name: 'Espresso Blend', description: 'Built for milk drinks. Honey, hazelnut, plum.' },
      { name: 'Cold Brew Blend', description: 'Coarse-ground for slow steep.' },
    ],
  },
  {
    id: 'other',
    label: 'Other',
    items: [
      { name: 'Matcha Latte', description: 'Stone-ground ceremonial grade, steamed milk.' },
      { name: 'Chai Latte', description: 'House-spiced, slow-steeped, no syrup.' },
      { name: 'Hot Chocolate', description: 'Single-origin dark chocolate, steamed milk, no sugar added.' },
      { name: 'Loose Leaf Tea', description: 'Rotating selection. Ask the barista.' },
      { name: 'Sparkling Espresso', description: 'A double shot over tonic. Bitter, bright, surprising.' },
      { name: 'Affogato', description: 'Vanilla ice cream drowned in fresh espresso.' },
    ],
  },
]

type MenuProps = {
  open: boolean
  onClose: () => void
}

export function Menu({ open, onClose }: MenuProps) {
  const [activeTabId, setActiveTabId] = useState<string>(TABS[0].id)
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

  // Focus management: trap inside panel, restore on close, Esc to close
  useEffect(() => {
    if (!open) return
    const prevActive = document.activeElement as HTMLElement | null

    const getFocusables = () =>
      Array.from(
        panelRef.current?.querySelectorAll<HTMLElement>(
          'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])',
        ) ?? [],
      )

    // Defer initial focus until after motion mounts the panel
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

  const activeTab = TABS.find((t) => t.id === activeTabId) ?? TABS[0]

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="menu-modal"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          onClick={onClose}
          role="dialog"
          aria-modal="true"
          aria-labelledby="menu-modal-title"
        >
          <motion.div
            ref={panelRef}
            className="menu-modal__panel"
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.96 }}
            transition={{ duration: 0.3, ease: 'easeOut' }}
            onClick={(e) => e.stopPropagation()}
          >
            <h2 id="menu-modal-title" className="menu-modal__sr-only">
              The Card
            </h2>
            <button
              type="button"
              className="menu-modal__close"
              onClick={onClose}
              aria-label="Close menu"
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

            <TabNav
              tabs={TABS}
              activeId={activeTabId}
              onChange={setActiveTabId}
            />

            <div className="menu-modal__content">
              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={activeTab.id}
                  className="menu-grid"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.2 }}
                >
                  {activeTab.items.map((item) => (
                    <div className="menu-item" key={item.name}>
                      <div className="menu-item__name">{item.name}</div>
                      <div className="menu-item__description">
                        {item.description}
                      </div>
                    </div>
                  ))}
                </motion.div>
              </AnimatePresence>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

type TabNavProps = {
  tabs: MenuTab[]
  activeId: string
  onChange: (id: string) => void
}

function TabNav({ tabs, activeId, onChange }: TabNavProps) {
  return (
    <div className="menu-tabs" role="tablist">
      {tabs.map((tab) => {
        const isActive = tab.id === activeId
        return (
          <button
            type="button"
            key={tab.id}
            role="tab"
            aria-selected={isActive}
            className={`menu-tab${isActive ? ' menu-tab--active' : ''}`}
            onClick={() => onChange(tab.id)}
          >
            <span className="menu-tab__label">{tab.label}</span>
            {isActive && (
              <motion.span
                layoutId="menu-tab-underline"
                className="menu-tab__underline"
                transition={{ duration: 0.2, ease: 'easeOut' }}
              />
            )}
          </button>
        )
      })}
    </div>
  )
}
