import { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { useSiteData } from '../../lib/site/SiteDataProvider';
import ImageLightboxModal, { LightboxImageItem } from '../../components/ImageLightboxModal';
import { EASE, Reveal } from '../../components/fx';
import { PageIntro, PillButton } from '../../components/kit';
import { getBarberForSpecialist, getGalleryItemSpecialist, SpecialistKey } from '../../lib/site/specialist';

interface GalleryPageProps {
  onBackToHome: () => void;
  onNavigateToBooking: (service?: string, barberId?: string) => void;
  onNavigateToBarbers: () => void;
}

const WRAP = 'mx-auto w-full max-w-[1440px] px-5 sm:px-8 lg:px-12';

export default function GalleryPage({ onNavigateToBooking, onNavigateToBarbers }: GalleryPageProps) {
  const { gallery, barbers } = useSiteData();
  const [filter, setFilter] = useState<'all' | SpecialistKey>('all');
  const [selected, setSelected] = useState<{ item: LightboxImageItem; key: SpecialistKey } | null>(null);

  const items = useMemo(
    () =>
      gallery
        .filter((g) => g.category !== 'The Shop')
        .map((g) => ({ g, key: getGalleryItemSpecialist(g) }))
        .filter((x) => filter === 'all' || x.key === filter),
    [gallery, filter]
  );

  const tabs: { id: 'all' | SpecialistKey; label: string }[] = [
    { id: 'all', label: 'All work' },
    { id: 'lusca', label: getBarberForSpecialist(barbers, 'lusca')?.name ?? 'Lusca' },
    { id: 'mika', label: getBarberForSpecialist(barbers, 'mika')?.name ?? 'Mika' }
  ];

  return (
    <div>
      <PageIntro
        label='Portfolio'
        title={'Fresh out\nof the chair.'}
        intro='Fades, beards, braids and locs done at Final Stop. Tap a look to see it up close and book it.'
      >
        <div className='mt-10 inline-flex rounded-full border border-ivory/15 p-1'>
          {tabs.map((t) => (
            <button key={t.id} type='button' onClick={() => setFilter(t.id)} className='relative rounded-full px-5 py-2.5 text-[12px] font-semibold uppercase tracking-[0.14em]'>
              {filter === t.id && <motion.span layoutId='gallery-tab' className='absolute inset-0 rounded-full bg-ivory' transition={{ duration: 0.5, ease: EASE }} />}
              <span className={`relative ${filter === t.id ? 'text-ink' : 'text-ivory/70'}`}>{t.label}</span>
            </button>
          ))}
        </div>
      </PageIntro>

      <section className={`${WRAP} pb-24 md:pb-36`}>
        <AnimatePresence mode='wait'>
          <motion.div
            key={filter}
            className='columns-2 gap-3 md:columns-3 md:gap-5'
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.6, ease: EASE }}
          >
            {items.map(({ g, key }, i) => (
              <button
                key={g.id}
                type='button'
                onClick={() =>
                  setSelected({
                    key,
                    item: { src: g.imageUrl, alt: g.title, title: g.title, category: g.category, barber: g.barber, description: g.description }
                  })
                }
                className='group mb-3 block w-full break-inside-avoid text-left md:mb-5'
              >
                <div className={`overflow-hidden rounded-[16px] bg-[#1a1712] ${i % 3 === 1 ? 'aspect-[3/4]' : 'aspect-[4/5]'}`}>
                  <img
                    src={g.imageUrl}
                    alt={g.title}
                    loading='lazy'
                    referrerPolicy='no-referrer'
                    className='size-full object-cover transition-transform duration-[1.2s] ease-[cubic-bezier(.22,1,.36,1)] group-hover:scale-105'
                  />
                </div>
                <p className='mt-3 text-[10px] font-semibold uppercase tracking-[0.2em] text-gold'>{g.category}</p>
                <p className='mt-1 font-serif text-lg font-light leading-snug text-ivory md:text-xl'>{g.title}</p>
              </button>
            ))}
          </motion.div>
        </AnimatePresence>

        <Reveal className='mt-14 flex flex-wrap gap-3'>
          <PillButton onClick={() => onNavigateToBooking()}>Book a look</PillButton>
          <PillButton variant='ghost' onClick={onNavigateToBarbers}>
            Meet the barbers
          </PillButton>
        </Reveal>
      </section>

      <ImageLightboxModal
        image={selected?.item ?? null}
        isOpen={!!selected}
        onClose={() => setSelected(null)}
        onBookStyle={(style) => {
          const key = selected?.key;
          setSelected(null);
          onNavigateToBooking(style, key ? getBarberForSpecialist(barbers, key)?.id : undefined);
        }}
      />
    </div>
  );
}
