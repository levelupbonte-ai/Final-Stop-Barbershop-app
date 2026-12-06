import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Phone } from 'lucide-react';
import { useSiteData } from '../lib/site/SiteDataProvider';
import { EASE, lockScroll } from './fx';
import { StatusPill } from './kit';

export type NavView = 'home' | 'barbers' | 'services' | 'waitlist' | 'gallery' | 'reviews' | 'route' | 'policies';

interface NavbarProps {
  currentView?: string;
  onNavigateToBooking?: (serviceName?: string) => void;
  onNavigateToView?: (view: NavView) => void;
  onOpenCheckStatus?: () => void;
  onOpenWaitlist?: () => void;
  onOpenCallModal?: () => void;
  isWaitlistOpen?: boolean;
}

export default function Navbar({
  currentView = 'home',
  onNavigateToBooking,
  onNavigateToView,
  onOpenCheckStatus,
  onOpenCallModal,
  isWaitlistOpen = false
}: NavbarProps) {
  const { site } = useSiteData();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    lockScroll(open);
    return () => lockScroll(false);
  }, [open]);

  const links: { name: string; view: NavView }[] = [
    { name: 'Barbers', view: 'barbers' },
    { name: 'Services', view: 'services' },
    { name: 'Portfolio', view: 'gallery' },
    { name: 'Reviews', view: 'reviews' },
    { name: 'Visit', view: 'route' },
    ...(isWaitlistOpen ? [{ name: 'Walk-in line', view: 'waitlist' as NavView }] : [])
  ];

  const mobileLinks: { name: string; view: NavView }[] = [
    { name: 'Home', view: 'home' },
    ...links,
    { name: 'Policies', view: 'policies' }
  ];

  const go = (view: NavView) => {
    setOpen(false);
    onNavigateToView?.(view);
  };

  return (
    <>
      <header
        className={`fixed inset-x-0 top-0 z-[80] transition-[background-color,border-color,padding] duration-500 ${
          scrolled && !open
            ? 'border-b border-ivory/[0.07] bg-ink/80 py-3 backdrop-blur-xl'
            : 'border-b border-transparent bg-transparent py-5'
        }`}
      >
        <div className='mx-auto flex w-full max-w-[1440px] items-center justify-between gap-4 px-5 sm:px-8 lg:px-12'>
          <button
            type='button'
            onClick={() => go('home')}
            className='group flex items-baseline gap-2 text-ivory'
            aria-label='Final Stop Barber Shop, home'
          >
            <span className='font-serif text-[26px] font-normal italic leading-none tracking-[-0.02em] md:text-[28px]'>
              Final Stop
            </span>
            <span className='hidden text-[10px] font-semibold uppercase tracking-[0.24em] text-gold sm:inline'>
              San Diego
            </span>
          </button>

          <nav className='hidden items-center gap-1 lg:flex' aria-label='Main'>
            {links.map((link) => {
              const active = currentView === link.view;
              return (
                <button
                  key={link.view}
                  type='button'
                  onClick={() => go(link.view)}
                  className={`relative px-3.5 py-2 text-[13px] font-medium transition-colors ${
                    active ? 'text-ivory' : 'text-ivory/60 hover:text-ivory'
                  }`}
                >
                  {link.name}
                  {active && (
                    <motion.span
                      layoutId='nav-underline'
                      className='absolute inset-x-3.5 -bottom-0.5 h-px bg-gold'
                      transition={{ duration: 0.5, ease: EASE }}
                    />
                  )}
                </button>
              );
            })}
          </nav>

          <div className='flex items-center gap-2'>
            <button
              type='button'
              onClick={() => onNavigateToBooking?.()}
              className='btn-gold h-10 px-5 text-[11px] sm:h-11 sm:px-6'
            >
              Book
            </button>
            <button
              type='button'
              onClick={() => setOpen((v) => !v)}
              className='relative flex size-11 items-center justify-center rounded-full border border-ivory/15 text-ivory lg:hidden'
              aria-label={open ? 'Close menu' : 'Open menu'}
              aria-expanded={open}
            >
              <span
                className={`absolute h-px w-5 bg-current transition-transform duration-500 ${open ? 'rotate-45' : '-translate-y-[4px]'}`}
              />
              <span
                className={`absolute h-px w-5 bg-current transition-transform duration-500 ${open ? '-rotate-45' : 'translate-y-[4px]'}`}
              />
            </button>
          </div>
        </div>
      </header>

      <AnimatePresence>
        {open && (
          <motion.div
            key='menu'
            className='fixed inset-0 z-[75] flex flex-col bg-ink px-5 pb-8 pt-28 sm:px-8 lg:hidden'
            initial={{ clipPath: 'inset(0 0 100% 0)' }}
            animate={{ clipPath: 'inset(0 0 0% 0)' }}
            exit={{ clipPath: 'inset(0 0 100% 0)' }}
            transition={{ duration: 0.7, ease: [0.76, 0, 0.24, 1] }}
            data-lenis-prevent
          >
            <nav className='flex flex-1 flex-col overflow-y-auto' aria-label='Mobile'>
              {mobileLinks.map((link, i) => (
                <div key={link.view} className='overflow-hidden border-b border-ivory/[0.08]'>
                  <motion.button
                    type='button'
                    onClick={() => go(link.view)}
                    initial={{ y: '100%' }}
                    animate={{ y: 0 }}
                    transition={{ duration: 0.7, ease: EASE, delay: 0.25 + i * 0.05 }}
                    className={`flex w-full items-baseline justify-between py-3.5 text-left font-serif text-[clamp(2rem,9vw,3rem)] font-light leading-none ${
                      currentView === link.view ? 'italic text-gold' : 'text-ivory'
                    }`}
                  >
                    <span>{link.name}</span>
                    <span className='font-sans text-[11px] tracking-[0.2em] text-ivory/35'>0{i + 1}</span>
                  </motion.button>
                </div>
              ))}
            </nav>

            <motion.div
              className='mt-6 grid gap-3'
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, ease: EASE, delay: 0.6 }}
            >
              <StatusPill site={site} className='w-fit' />
              <div className='grid grid-cols-2 gap-3'>
                <button
                  type='button'
                  onClick={() => {
                    setOpen(false);
                    onOpenCallModal?.();
                  }}
                  className='btn-obsidian h-12 text-[11px]'
                >
                  <Phone className='size-4' />
                  Call
                </button>
                <button
                  type='button'
                  onClick={() => {
                    setOpen(false);
                    onOpenCheckStatus?.();
                  }}
                  className='btn-obsidian h-12 text-[11px]'
                >
                  My booking
                </button>
              </div>
              <button
                type='button'
                onClick={() => {
                  setOpen(false);
                  onNavigateToBooking?.();
                }}
                className='btn-gold h-14 text-[12px]'
              >
                Book an appointment
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
