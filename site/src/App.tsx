import { useEffect, useRef, useState, type ReactNode } from 'react'
import {
  motion,
  useInView,
  useScroll,
  useTransform,
  type Variants,
} from 'motion/react'
import { BrewingJourney } from './BrewingJourney'
import { Menu } from './components/Menu'
import { FindUsModal } from './components/FindUsModal'
import './App.css'

type ContentSection = {
  id: string
  image: string
  alt: string
  eyebrow: string
  headline: string
  body: string
  cta?: string
}

const sections: ContentSection[] = [
  {
    id: 'section-2',
    image: '/section-2-beans.jpg',
    alt: 'Roasted coffee beans scattered on linen cloth in soft window light',
    eyebrow: 'Single Origin',
    headline: 'Single intention. Single origin.',
    body: 'Every batch is traced from the farm to your cup. We know the altitude, the harvest week, and the name of the person who picked it.',
  },
  {
    id: 'section-3',
    image: '/section-3-pour.jpg',
    alt: 'Coffee being poured from a copper kettle into a ceramic mug',
    eyebrow: 'The Method',
    headline: 'Brewed without rush.',
    body: "Slow extraction, controlled temperature, water that's been waiting. The result tastes like patience.",
  },
  {
    id: 'section-4',
    image: '/section-4-cafe.jpg',
    alt: 'Interior of a cozy cafe with Edison bulb lighting and exposed brick',
    eyebrow: 'The Space',
    headline: 'A space, not just a stop.',
    body: "Soft light. Quiet conversation. Wood that's been worn in by elbows. Stay as long as you want.",
  },
  {
    id: 'section-5',
    image: '/section-5-hands.jpg',
    alt: 'Hands wrapped around a steaming mug, knit sweater sleeves visible',
    eyebrow: 'The Ritual',
    headline: 'Held in warm hands.',
    body: "There's a reason we wrap our fingers around the cup. Coffee was never just about caffeine.",
  },
  {
    id: 'section-6',
    image: '/section-6-final.jpg',
    alt: 'A close-up portrait of a rustic ceramic coffee cup with soft side lighting',
    eyebrow: 'Visit',
    headline: 'Stay a while.',
    body: "Come find us. Mornings are best, but we're here all day.",
    cta: 'Find Our Cafe',
  },
]

const groupVariants: Variants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.1 } },
  exited: { transition: { staggerChildren: 0.1 } },
}

const itemVariants: Variants = {
  hidden: { opacity: 0, y: 40 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.8, ease: 'easeOut' },
  },
  exited: {
    opacity: 0,
    y: -40,
    transition: { duration: 0.8, ease: 'easeIn' },
  },
}

const dividerVariants: Variants = {
  hidden: { opacity: 0, transition: { duration: 0.8, ease: 'easeIn' } },
  visible: { opacity: 1, transition: { duration: 0.8, ease: 'easeOut' } },
  exited: { opacity: 0, transition: { duration: 0.8, ease: 'easeIn' } },
}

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

type SectionState = 'hidden' | 'visible' | 'exited'

type ParallaxSectionProps = {
  id: string
  image: string
  alt: string
  isHero?: boolean
  align?: 'left' | 'right'
  children: ReactNode
}

function ParallaxSection({
  id,
  image,
  alt,
  isHero = false,
  align,
  children,
}: ParallaxSectionProps) {
  const isMobile = useIsMobile()
  const sectionRef = useRef<HTMLElement>(null)

  const inView = useInView(sectionRef, { amount: 0.3 })
  const [state, setState] = useState<SectionState>('hidden')

  useEffect(() => {
    if (inView) {
      setState('visible')
    } else {
      setState((prev) =>
        prev === 'visible' && !isHero ? 'exited' : prev,
      )
    }
  }, [inView, isHero])

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start end', 'end start'],
  })
  const parallaxRange = isMobile
    ? ['-5vh', '5vh']
    : ['-15vh', '15vh']
  const bgY = useTransform(scrollYProgress, [0, 1], parallaxRange)

  return (
    <section
      ref={sectionRef}
      id={id}
      className={`section${isHero ? ' section--hero' : ''}${align ? ` section--${align}` : ''}`}
    >
      <motion.img
        className="section__bg"
        src={image}
        alt={alt}
        loading={isHero ? 'eager' : 'lazy'}
        decoding="async"
        draggable={false}
        style={{ y: bgY }}
      />
      <div className="section__overlay" />
      {!isHero && (
        <motion.div
          className="section__divider"
          variants={dividerVariants}
          initial="hidden"
          animate={state}
          aria-hidden="true"
        />
      )}
      <motion.div
        className="section__content"
        variants={groupVariants}
        initial="hidden"
        animate={state}
      >
        {children}
      </motion.div>
      {isHero && (
        <div className="scroll-indicator" aria-hidden="true">
          <span className="scroll-indicator__text">scroll to explore</span>
          <svg
            className="scroll-indicator__chevron"
            viewBox="0 0 16 10"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              d="M1.5 1.5L8 7.5L14.5 1.5"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </div>
      )}
    </section>
  )
}

function App() {
  const [menuOpen, setMenuOpen] = useState(false)
  const [findUsOpen, setFindUsOpen] = useState(false)

  return (
    <>
      <header className="site-header">
        <a href="#hero" className="brand">
          The Bean
        </a>
        <nav>
          <button
            type="button"
            className="menu-link"
            onClick={() => setMenuOpen(true)}
          >
            The Card
          </button>
        </nav>
      </header>

      <main>
        <ParallaxSection
          id="hero"
          image="/hero-cup.jpg"
          alt="A ceramic coffee cup with steam rising on a wooden table in warm morning light"
          isHero
        >
          <motion.span variants={itemVariants} className="hero-eyebrow">
            A QUIET RITUAL
          </motion.span>
          <motion.span
            variants={itemVariants}
            className="hero-rule"
            aria-hidden="true"
          />
          <motion.h1
            variants={itemVariants}
            className="headline headline--hero"
          >
            Slow mornings, properly made.
          </motion.h1>
          <motion.p variants={itemVariants} className="subheadline">
            A coffee brand for people who refuse to rush the good things.
          </motion.p>
        </ParallaxSection>

        <BrewingJourney />

        {sections.map((s, i) => (
          <ParallaxSection
            key={s.id}
            id={s.id}
            image={s.image}
            alt={s.alt}
            align={i % 2 === 0 ? 'left' : 'right'}
          >
            <motion.span variants={itemVariants} className="eyebrow">
              {s.eyebrow}
            </motion.span>
            <motion.span
              variants={itemVariants}
              className="section-rule"
              aria-hidden="true"
            />
            <motion.h2 variants={itemVariants} className="headline">
              {s.headline}
            </motion.h2>
            <motion.p variants={itemVariants} className="body">
              {s.body}
            </motion.p>
            {s.cta && (
              <motion.button
                variants={itemVariants}
                type="button"
                className="cta"
                onClick={() => setFindUsOpen(true)}
                aria-haspopup="dialog"
              >
                {s.cta}
              </motion.button>
            )}
          </ParallaxSection>
        ))}
      </main>

      <Menu open={menuOpen} onClose={() => setMenuOpen(false)} />
      <FindUsModal
        open={findUsOpen}
        onClose={() => setFindUsOpen(false)}
      />
    </>
  )
}

export default App
