import { useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useGSAP } from '@gsap/react'
import './BrewingJourney.css'

gsap.registerPlugin(ScrollTrigger)

type Panel = {
  image: string
  alt: string
  eyebrow: string
  title: string
  description: string
}

const panelData: Panel[] = [
  {
    image: '/brew-1-beans.jpg',
    alt: 'Whole roasted coffee beans, glossy and dark',
    eyebrow: '01 / THE BEAN',
    title: 'Where it begins.',
    description: 'Single origin. Picked at peak, roasted in small batches.',
  },
  {
    image: '/brew-2-grind.jpg',
    alt: 'Coarse coffee grounds with light catching the texture',
    eyebrow: '02 / THE GRIND',
    title: 'Coarse, even, ready.',
    description:
      'Twenty seconds of patience. The texture matters more than the speed.',
  },
  {
    image: '/brew-3-filter.jpg',
    alt: 'Fresh grounds blooming in a paper filter as steam rises',
    eyebrow: '03 / THE BLOOM',
    title: 'Hot water meets fresh grounds.',
    description:
      'Thirty seconds. Watch the grounds breathe before the real pour begins.',
  },
  {
    image: '/brew-4-pour.jpg',
    alt: 'Slow circular pour from a gooseneck kettle into a brewer',
    eyebrow: '04 / THE POUR',
    title: 'Slow circles, steady stream.',
    description: 'Two and a half minutes total. The water decides the flavor.',
  },
  {
    image: '/brew-5-cup.jpg',
    alt: 'A finished cup steaming, cradled by warm hands',
    eyebrow: '05 / THE CUP',
    title: 'Held in warm hands.',
    description: 'Drunk slowly. The way it should be.',
  },
]

function useIsMobile() {
  const [isMobile, setIsMobile] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth < 768 : false,
  )
  useEffect(() => {
    const onResize = () => setIsMobile(window.innerWidth < 768)
    window.addEventListener('resize', onResize)
    return () => window.removeEventListener('resize', onResize)
  }, [])
  return isMobile
}

function buildEntranceTimeline(panel: HTMLElement): gsap.core.Timeline {
  const letters = panel.querySelectorAll('.brewing-panel__eyebrow-letter')
  const line = panel.querySelector('.brewing-panel__eyebrow-line')
  const title = panel.querySelector(
    '.brewing-panel__title',
  ) as HTMLElement | null
  const description = panel.querySelector('.brewing-panel__description')

  const tl = gsap.timeline({ paused: true })

  tl.fromTo(
    letters,
    { opacity: 0, y: 8, rotate: 3 },
    {
      opacity: 1,
      y: 0,
      rotate: 0,
      duration: 0.2,
      ease: 'power2.out',
      stagger: 0.03,
    },
    0,
  )

  tl.fromTo(
    title,
    { clipPath: 'inset(0 100% 0 0)', scale: 0.85, filter: 'blur(4px)' },
    {
      clipPath: 'inset(0 0% 0 0)',
      scale: 1,
      filter: 'blur(0px)',
      duration: 1.2,
      ease: 'cubic-bezier(0.65, 0, 0.35, 1)',
      onStart: () => {
        if (title) title.style.willChange = 'transform, filter, clip-path'
      },
      onComplete: () => {
        if (title) title.style.willChange = 'auto'
      },
    },
    0,
  )

  tl.fromTo(
    description,
    { opacity: 0, y: 30 },
    { opacity: 1, y: 0, duration: 0.8, ease: 'power2.out' },
    0.2,
  )

  tl.fromTo(
    line,
    { width: 0 },
    { width: 24, duration: 0.5, ease: 'power2.out' },
    0.6,
  )

  return tl
}

export function BrewingJourney() {
  const wrapperRef = useRef<HTMLDivElement>(null)
  const pinnedRef = useRef<HTMLDivElement>(null)
  const trackRef = useRef<HTMLDivElement>(null)
  const progressFillRef = useRef<HTMLDivElement>(null)
  const progressLabelRef = useRef<HTMLDivElement>(null)
  const isMobile = useIsMobile()

  useGSAP(
    () => {
      const wrapper = wrapperRef.current
      const pinned = pinnedRef.current
      const track = trackRef.current
      if (!wrapper || !pinned || !track) return

      const panelEls = gsap.utils.toArray<HTMLElement>(
        '.brewing-panel',
        wrapper,
      )

      if (isMobile) {
        // Mobile: vertical stack — entrance triggers when panel scrolls into view
        panelEls.forEach((panel) => {
          const tl = buildEntranceTimeline(panel)
          ScrollTrigger.create({
            trigger: panel,
            start: 'top 70%',
            end: 'bottom 30%',
            onEnter: () => tl.play(),
            onEnterBack: () => tl.play(),
            onLeaveBack: () => tl.reverse(),
          })
        })
        return
      }

      // Desktop: horizontal scroll pin
      const lastIndex = panelEls.length - 1
      gsap.to(track, {
        x: () => `-${lastIndex * 100}vw`,
        ease: 'none',
        scrollTrigger: {
          trigger: wrapper,
          start: 'top top',
          end: 'bottom bottom',
          pin: pinned,
          scrub: 1,
          anticipatePin: 1,
          invalidateOnRefresh: true,
        },
      })

      panelEls.forEach((panel, i) => {
        const bg = panel.querySelector(
          '.brewing-panel__bg',
        ) as HTMLElement | null
        if (!bg) return

        // Tunnel scale + parallax x — single timeline mapped to panel's full visibility
        // Visibility window: panel N is in viewport from scroll (i-1)*100vh to (i+1)*100vh
        const startVh = Math.max(0, (i - 1) * 100)
        const endVh = (i + 1) * 100

        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: wrapper,
            start: () => `top+=${startVh}vh top`,
            end: () => `top+=${endVh}vh top`,
            scrub: true,
            invalidateOnRefresh: true,
          },
          defaults: { ease: 'none' },
        })

        // Parallax x: -15vw to +15vw across full visibility (Enhancement B, 0.7x speed)
        tl.fromTo(bg, { x: '-15vw' }, { x: '15vw', duration: 1 }, 0)

        // Tunnel scale + opacity (Enhancement C):
        //   0%-30%:  scale 0.92 → 1.0
        //   30%-70%: hold (no tween, value persists)
        //   70%-100%: scale 1.0 → 1.08, opacity 1 → 0.7
        tl.fromTo(
          bg,
          { scale: 0.92, opacity: 1 },
          { scale: 1, duration: 0.3 },
          0,
        )
        tl.to(bg, { scale: 1.08, opacity: 0.7, duration: 0.3 }, 0.7)

        // Per-panel entrance — fires when panel reaches center
        const centerVh = i * 100
        const entranceTl = buildEntranceTimeline(panel)
        ScrollTrigger.create({
          trigger: wrapper,
          start: () => `top+=${Math.max(0, centerVh - 30)}vh top`,
          end: () => `top+=${centerVh + 30}vh top`,
          onEnter: () => entranceTl.play(),
          onEnterBack: () => entranceTl.play(),
          onLeaveBack: () => entranceTl.reverse(),
        })
      })

      // Progress bar fill (scaleX 0 → 1) + counter label
      gsap.to(progressFillRef.current, {
        scaleX: 1,
        ease: 'none',
        scrollTrigger: {
          trigger: wrapper,
          start: 'top top',
          end: 'bottom bottom',
          scrub: true,
          onUpdate: (self) => {
            const idx = Math.min(
              panelEls.length - 1,
              Math.floor(self.progress * panelEls.length),
            )
            const label = progressLabelRef.current
            const total = String(panelEls.length).padStart(2, '0')
            const current = String(idx + 1).padStart(2, '0')
            if (label) label.textContent = `${current} / ${total}`
          },
        },
      })
    },
    { dependencies: [isMobile], scope: wrapperRef },
  )

  return (
    <section
      className={`brewing-journey${isMobile ? ' brewing-journey--mobile' : ''}`}
      ref={wrapperRef}
      aria-label="Brewing journey"
    >
      <div className="brewing-journey__pinned" ref={pinnedRef}>
        <div className="brewing-journey__track" ref={trackRef}>
          {panelData.map((p, i) => (
            <PanelView key={p.eyebrow} panel={p} index={i} />
          ))}
        </div>
        {!isMobile && (
          <div className="brewing-progress" aria-hidden="true">
            <div className="brewing-progress__count" ref={progressLabelRef}>
              01 / 05
            </div>
            <div className="brewing-progress__bar">
              <div className="brewing-progress__fill" ref={progressFillRef} />
            </div>
            <div className="brewing-progress__label">Brewing Journey</div>
          </div>
        )}
      </div>
    </section>
  )
}

function PanelView({ panel, index }: { panel: Panel; index: number }) {
  const letters = panel.eyebrow.split('')
  return (
    <div className="brewing-panel">
      <img
        className="brewing-panel__bg"
        src={panel.image}
        alt={panel.alt}
        loading={index === 0 ? 'eager' : 'lazy'}
        decoding="async"
        draggable={false}
      />
      <div className="brewing-panel__overlay" />
      <div className="brewing-panel__content">
        <div className="brewing-panel__eyebrow">
          <span
            className="brewing-panel__eyebrow-line"
            aria-hidden="true"
          />
          <span
            className="brewing-panel__eyebrow-text"
            aria-label={panel.eyebrow}
          >
            {letters.map((c, j) => (
              <span
                key={j}
                className="brewing-panel__eyebrow-letter"
                aria-hidden="true"
              >
                {c === ' ' ? ' ' : c}
              </span>
            ))}
          </span>
        </div>
        <h2 className="brewing-panel__title">{panel.title}</h2>
        <p className="brewing-panel__description">{panel.description}</p>
      </div>
    </div>
  )
}
