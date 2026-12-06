import { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowUpRight, Search } from 'lucide-react';
import { useSiteData } from '../../lib/site/SiteDataProvider';
import { EASE, Reveal } from '../../components/fx';
import { NoMenuYet, PageIntro, PillButton, barberPhoto } from '../../components/kit';
import {
  SPECIALIST_UNIVERSES,
  SpecialistKey,
  getBarberForSpecialist,
  getServiceSpecialist
} from '../../lib/site/specialist';

interface ServicesPageProps {
  onBackToHome: () => void;
  onNavigateToBooking: (serviceId?: string, barberId?: string) => void;
  onNavigateToBarbers: () => void;
}

const WRAP = 'mx-auto w-full max-w-[1440px] px-5 sm:px-8 lg:px-12';

export default function ServicesPage({ onNavigateToBooking, onNavigateToBarbers }: ServicesPageProps) {
  const { services, barbers, site } = useSiteData();
  const [tab, setTab] = useState<SpecialistKey>('lusca');
  const [category, setCategory] = useState('All');
  const [query, setQuery] = useState('');

  const barber = getBarberForSpecialist(barbers, tab);
  const meta = SPECIALIST_UNIVERSES[tab];

  const own = useMemo(() => {
    return services.filter((s) => getServiceSpecialist(s) === tab);
  }, [services, tab]);

  const categories = useMemo(() => ['All', ...Array.from(new Set(own.map((s) => s.category).filter(Boolean)))], [own]);

  const shown = own.filter((s) => {
    const q = query.trim().toLowerCase();
    return (
      (category === 'All' || s.category === category) &&
      (!q || s.name.toLowerCase().includes(q) || s.description.toLowerCase().includes(q))
    );
  });

  const switchTab = (key: SpecialistKey) => {
    setTab(key);
    setCategory('All');
  };

  return (
    <div>
      <PageIntro
        label='Services & prices'
        title={'The menu.'}
        intro={`Every price is shown up front. Book online with no deposit and pay in the shop, after your service — at ${site.contact.address}.`}
      />

      <section className={`${WRAP} pb-24 md:pb-36`}>
        {/* Specialist switch */}
        <div className='grid gap-3 sm:grid-cols-2'>
          {(['lusca', 'mika'] as SpecialistKey[]).map((key) => {
            const b = getBarberForSpecialist(barbers, key);
            const active = tab === key;
            const count = services.filter((s) => getServiceSpecialist(s) === key).length;
            return (
              <button
                key={key}
                type='button'
                onClick={() => switchTab(key)}
                className={`flex items-center gap-4 rounded-[20px] border p-3 pr-5 text-left transition-colors duration-300 ${
                  active ? 'border-gold bg-gold/[0.08]' : 'border-ivory/[0.1] hover:border-ivory/30'
                }`}
              >
                <span className='size-16 shrink-0 overflow-hidden rounded-[14px] bg-[#1a1712]'>
                  {b && <img src={barberPhoto(b)} alt='' referrerPolicy='no-referrer' className='size-full object-cover' />}
                </span>
                <span className='flex-1'>
                  <span className='block font-serif text-2xl font-light text-ivory'>{b?.name ?? SPECIALIST_UNIVERSES[key].name}</span>
                  <span className='block text-xs text-ivory/55'>{SPECIALIST_UNIVERSES[key].universeTitle}</span>
                </span>
                {count > 0 && (
                  <span className={`text-[11px] font-semibold tabular-nums tracking-[0.14em] ${active ? 'text-gold' : 'text-ivory/40'}`}>
                    {count}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Filters */}
        <div className={`mt-10 flex-col gap-4 md:flex-row md:items-center md:justify-between ${own.length ? 'flex' : 'hidden'}`}>
          <div className='-mx-5 flex gap-2 overflow-x-auto px-5 md:mx-0 md:flex-wrap md:px-0' data-lenis-prevent-horizontal>
            {categories.map((c) => (
              <button
                key={c}
                type='button'
                onClick={() => setCategory(c)}
                className={`shrink-0 rounded-full border px-4 py-2 text-[12px] font-medium transition-colors ${
                  category === c ? 'border-ivory bg-ivory text-ink' : 'border-ivory/15 text-ivory/70 hover:text-ivory'
                }`}
              >
                {c}
              </button>
            ))}
          </div>
          <label className='relative block md:w-72'>
            <Search className='pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-ivory/40' />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder='Search a service'
              aria-label='Search a service'
              className='h-11 w-full rounded-full border border-ivory/15 bg-transparent pl-11 pr-4 text-sm text-ivory placeholder:text-ivory/35 focus:border-gold focus:outline-none'
            />
          </label>
        </div>

        <p className='mt-10 text-sm text-ivory/50'>{meta.universeSubtitle}</p>

        <AnimatePresence mode='wait'>
          <motion.ul
            key={`${tab}-${category}`}
            className='mt-6 border-t border-ivory/[0.1]'
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.5, ease: EASE }}
          >
            {shown.map((s) => (
              <li key={s.id} className='border-b border-ivory/[0.1]'>
                <button
                  type='button'
                  onClick={() => onNavigateToBooking(s.id, barber?.id)}
                  className='group grid w-full grid-cols-[1fr_auto] gap-x-6 gap-y-2 py-6 text-left md:grid-cols-[1fr_8rem_7rem_2rem] md:items-baseline'
                >
                  <span>
                    <span className='flex flex-wrap items-baseline gap-x-3'>
                      <span className='font-serif text-[24px] font-light leading-tight text-ivory transition-colors group-hover:text-gold md:text-[30px]'>
                        {s.name}
                      </span>
                      {s.badge && <span className='text-[10px] font-semibold uppercase tracking-[0.2em] text-gold'>{s.badge}</span>}
                    </span>
                    {s.description && <span className='mt-2 block max-w-2xl text-sm leading-relaxed text-ivory/50'>{s.description}</span>}
                    {s.inclusions.length > 0 && (
                      <span className='mt-2 block text-xs text-ivory/40'>{s.inclusions.join(' · ')}</span>
                    )}
                    <span className='mt-2 block text-[13px] text-ivory/45 md:hidden'>{s.duration}</span>
                  </span>
                  <span className='hidden text-sm text-ivory/45 md:block'>{s.duration}</span>
                  <span className='font-serif text-[24px] tabular-nums text-ivory md:text-right md:text-[28px]'>{s.price}</span>
                  <ArrowUpRight className='hidden size-5 text-ivory/30 transition-all duration-500 group-hover:-translate-y-1 group-hover:translate-x-1 group-hover:text-gold md:block' />
                </button>
              </li>
            ))}
            {own.length === 0 ? (
              <li className='py-10'>
                <NoMenuYet name={barber?.name ?? meta.name} />
              </li>
            ) : (
              shown.length === 0 && <li className='py-10 text-sm text-ivory/50'>No service matches this search.</li>
            )}
          </motion.ul>
        </AnimatePresence>

        <Reveal className='mt-12 flex flex-wrap gap-3'>
          {barber && <PillButton onClick={() => onNavigateToBooking(undefined, barber.id)}>Book with {barber.name}</PillButton>}
          <PillButton variant='ghost' onClick={onNavigateToBarbers}>
            Meet the barbers
          </PillButton>
        </Reveal>
      </section>
    </div>
  );
}
