import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { MapPin, Phone } from 'lucide-react';
import { EASE } from './fx';

/** Sticky call / directions / book bar on phones, once the visitor scrolls. */
export default function MobileBar({
  mapsUrl,
  onCall,
  onBook,
  bookLabel = 'Book now'
}: {
  key?: string;
  mapsUrl: string;
  onCall: () => void;
  onBook: () => void;
  bookLabel?: string;
}) {
  const [show, setShow] = useState(false);
  useEffect(() => {
    const onScroll = () => setShow(window.scrollY > window.innerHeight * 0.6);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);
  return (
    <AnimatePresence>
      {show && (
        <motion.div
          className='fixed inset-x-3 bottom-3 z-[70] md:hidden'
          style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}
          initial={{ y: 120 }}
          animate={{ y: 0 }}
          exit={{ y: 120 }}
          transition={{ duration: 0.6, ease: EASE }}
        >
          <div className='flex items-center gap-2 rounded-full border border-ivory/10 bg-ink/85 p-1.5 shadow-[0_20px_50px_rgba(0,0,0,0.6)] backdrop-blur-xl'>
            <button
              type='button'
              onClick={onCall}
              aria-label='Call the shop'
              className='flex size-12 shrink-0 items-center justify-center rounded-full border border-ivory/15 text-ivory'
            >
              <Phone className='size-4' />
            </button>
            <a
              href={mapsUrl}
              target='_blank'
              rel='noopener noreferrer'
              aria-label='Directions'
              className='flex size-12 shrink-0 items-center justify-center rounded-full border border-ivory/15 text-ivory'
            >
              <MapPin className='size-4' />
            </a>
            <button type='button' onClick={onBook} className='btn-gold h-12 flex-1 truncate px-4 text-[12px]'>
              {bookLabel}
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
