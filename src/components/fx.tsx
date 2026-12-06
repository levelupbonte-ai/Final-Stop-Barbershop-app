// Motion kit for the Final Stop site: smooth scroll, word reveals, parallax
// photos, cursor bubble, first-visit intro and page transitions.
import Lenis from 'lenis';
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform
} from 'motion/react';
import { type ReactNode, useEffect, useRef, useState } from 'react';

export const EASE = [0.22, 1, 0.36, 1] as const;

let lenis: Lenis | null = null;

/** Weighted smooth scrolling for the whole site, off for reduced motion. */
export function useSmoothScroll() {
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    lenis = new Lenis({ duration: 1.15, smoothWheel: true });
    let id = 0;
    const raf = (t: number) => {
      lenis?.raf(t);
      id = requestAnimationFrame(raf);
    };
    id = requestAnimationFrame(raf);
    return () => {
      cancelAnimationFrame(id);
      lenis?.destroy();
      lenis = null;
    };
  }, []);
}

export function scrollToTop() {
  if (lenis) lenis.scrollTo(0, { immediate: true, force: true });
  else window.scrollTo({ top: 0, behavior: 'instant' });
}

/** Freezes the page behind full-screen menus and modals. */
export function lockScroll(locked: boolean) {
  document.body.style.overflow = locked ? 'hidden' : '';
  if (locked) lenis?.stop();
  else lenis?.start();
}

/** Words slide up from behind a mask, one after the other. */
export function SplitWords({
  text,
  className,
  delay = 0,
  as: Tag = 'span',
  onView = true
}: {
  text: string;
  className?: string;
  delay?: number;
  as?: 'span' | 'h1' | 'h2' | 'h3' | 'p';
  onView?: boolean;
}) {
  const reduce = useReducedMotion();
  const lines = text.split('\n');
  let n = 0;
  const MotionTag = motion[Tag];
  return (
    <MotionTag
      className={className}
      aria-label={text.replace(/\n/g, ' ')}
      initial='hidden'
      {...(onView
        ? { whileInView: 'show', viewport: { once: true, margin: '0px 0px -8% 0px' } }
        : { animate: 'show' })}
    >
      {lines.map((line, li) => (
        <span key={li} className='block' aria-hidden>
          {line.split(' ').map((w, wi, arr) => {
            const i = n++;
            return (
              <span key={wi} className='inline-block overflow-hidden pb-[0.08em] -mb-[0.08em] align-bottom'>
                <motion.span
                  className='inline-block'
                  variants={{
                    hidden: reduce ? { y: 0 } : { y: '110%', rotate: 3 },
                    show: { y: 0, rotate: 0, transition: { duration: 0.9, ease: EASE, delay: delay + i * 0.06 } }
                  }}
                >
                  {w}
                  {wi < arr.length - 1 ? ' ' : ''}
                </motion.span>
              </span>
            );
          })}
        </span>
      ))}
    </MotionTag>
  );
}

/** Fades and lifts its children in when scrolled into view. */
export function Reveal({
  children,
  className,
  delay = 0,
  y = 28
}: {
  children: ReactNode;
  key?: string;
  className?: string;
  delay?: number;
  y?: number;
}) {
  const reduce = useReducedMotion();
  return (
    <motion.div
      className={className}
      initial={reduce ? false : { opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '0px 0px -8% 0px' }}
      transition={{ duration: 0.9, ease: EASE, delay }}
    >
      {children}
    </motion.div>
  );
}

/** A photo that drifts slower than the page and opens like a curtain. */
export function ParallaxImage({
  src,
  alt,
  className = '',
  strength = 10,
  eager = false,
  rounded = 20
}: {
  src: string;
  alt: string;
  className?: string;
  strength?: number;
  eager?: boolean;
  rounded?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] });
  const y = useTransform(scrollYProgress, [0, 1], [`-${strength}%`, `${strength}%`]);
  return (
    <motion.div
      ref={ref}
      className={`relative overflow-hidden bg-[#1a1712] ${className}`}
      initial={reduce ? false : { clipPath: `inset(14% 8% 14% 8% round ${rounded + 8}px)` }}
      whileInView={{ clipPath: `inset(0% 0% 0% 0% round ${rounded}px)` }}
      viewport={{ once: true, margin: '0px 0px -10% 0px' }}
      transition={{ duration: 1.2, ease: EASE }}
    >
      <motion.img
        src={src}
        alt={alt}
        loading={eager ? 'eager' : 'lazy'}
        referrerPolicy='no-referrer'
        style={reduce ? undefined : { y, scale: 1 + strength / 45 }}
        className='absolute inset-0 size-full object-cover'
      />
    </motion.div>
  );
}

/** A soft dot that follows the mouse and grows over links (mouse only). */
export function Cursor() {
  const [enabled, setEnabled] = useState(false);
  const [hover, setHover] = useState(false);
  const x = useMotionValue(-100);
  const y = useMotionValue(-100);
  const sx = useSpring(x, { stiffness: 500, damping: 40, mass: 0.4 });
  const sy = useSpring(y, { stiffness: 500, damping: 40, mass: 0.4 });
  useEffect(() => {
    const fine = window.matchMedia('(pointer: fine)').matches;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!fine || reduce) return;
    setEnabled(true);
    const move = (e: PointerEvent) => {
      x.set(e.clientX);
      y.set(e.clientY);
      setHover(!!(e.target as Element | null)?.closest('a, button, [role="button"]'));
    };
    window.addEventListener('pointermove', move, { passive: true });
    return () => window.removeEventListener('pointermove', move);
  }, [x, y]);
  if (!enabled) return null;
  return (
    <motion.div
      aria-hidden
      className='pointer-events-none fixed left-0 top-0 z-[120] rounded-full bg-[#F2ECE1] mix-blend-difference'
      style={{ x: sx, y: sy, translateX: '-50%', translateY: '-50%' }}
      animate={{ width: hover ? 56 : 12, height: hover ? 56 : 12 }}
      transition={{ type: 'spring', stiffness: 400, damping: 30 }}
    />
  );
}

/** First visit of the session: the wordmark rises, then the curtain lifts. */
export function Intro() {
  const [show, setShow] = useState(() => {
    try {
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return false;
      return sessionStorage.getItem('fs-intro') !== '1';
    } catch {
      return true;
    }
  });
  useEffect(() => {
    if (!show) return;
    try {
      sessionStorage.setItem('fs-intro', '1');
    } catch {
      // private mode: the intro may show again, that's fine
    }
    const id = window.setTimeout(() => setShow(false), 1600);
    return () => window.clearTimeout(id);
  }, [show]);
  return (
    <AnimatePresence>
      {show && (
        <motion.div
          key='intro'
          className='fixed inset-0 z-[110] flex flex-col items-center justify-center bg-ink'
          exit={{ y: '-100%' }}
          transition={{ duration: 0.9, ease: [0.76, 0, 0.24, 1] }}
        >
          <div className='overflow-hidden'>
            <motion.p
              className='font-serif text-[clamp(3.5rem,14vw,10rem)] font-light italic leading-none text-ivory'
              initial={{ y: '105%' }}
              animate={{ y: 0 }}
              transition={{ duration: 0.85, ease: EASE, delay: 0.1 }}
            >
              Final Stop
            </motion.p>
          </div>
          <div className='mt-4 overflow-hidden'>
            <motion.p
              className='eyebrow'
              initial={{ y: '105%' }}
              animate={{ y: 0 }}
              transition={{ duration: 0.7, ease: EASE, delay: 0.35 }}
            >
              Barber Shop &amp; Salon · San Diego
            </motion.p>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/** Each page fades and lifts in; a dark panel sweeps across between pages. */
// `key` is listed because this project builds without React's type package.
export function PageTransition({ children }: { children: ReactNode; key?: string }) {
  const reduce = useReducedMotion();
  if (reduce) return <>{children}</>;
  return (
    <>
      <motion.div
        aria-hidden
        className='pointer-events-none fixed inset-0 z-[90] origin-top bg-[#15130f]'
        initial={{ scaleY: 1 }}
        animate={{ scaleY: 0, transition: { duration: 0.7, ease: [0.76, 0, 0.24, 1] } }}
        exit={{ scaleY: 0 }}
      />
      <motion.div
        aria-hidden
        className='pointer-events-none fixed inset-0 z-[90] origin-bottom bg-[#15130f]'
        initial={{ scaleY: 0 }}
        animate={{ scaleY: 0 }}
        exit={{ scaleY: 1, transition: { duration: 0.45, ease: [0.76, 0, 0.24, 1] } }}
      />
      <motion.div
        initial={{ opacity: 0, y: 40 }}
        animate={{ opacity: 1, y: 0, transition: { duration: 0.8, ease: EASE, delay: 0.25 } }}
        exit={{ opacity: 0, transition: { duration: 0.3 } }}
      >
        {children}
      </motion.div>
    </>
  );
}

/** Endless band of words. */
export function Marquee({ items, className = '' }: { items: string[]; className?: string }) {
  const row = [...items, ...items];
  return (
    <div className={`overflow-hidden ${className}`} aria-hidden>
      <div className='animate-marquee items-center'>
        {row.map((item, i) => (
          <span key={i} className='flex items-center'>
            <span className='px-6 font-serif text-[clamp(1.75rem,4vw,3.25rem)] font-light italic leading-none'>{item}</span>
            <span className='text-gold text-xl'>✦</span>
          </span>
        ))}
      </div>
    </div>
  );
}
