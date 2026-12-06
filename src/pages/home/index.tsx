import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowUpRight, Plus } from 'lucide-react';
import { NavView } from '../../components/Navbar';
import { useSiteData } from '../../lib/site/SiteDataProvider';
import { EASE, Marquee, ParallaxImage, Reveal, SplitWords } from '../../components/fx';
import { NoMenuYet, PillButton, SectionHead, StatusPill, barberCraft, barberPhoto } from '../../components/kit';
import ImageLightboxModal, { LightboxImageItem } from '../../components/ImageLightboxModal';
import {
  SPECIALIST_UNIVERSES,
  SpecialistKey,
  getBarberForSpecialist,
  getServiceSpecialist
} from '../../lib/site/specialist';

interface HomePageProps {
  isWaitlistOpen: boolean;
  onNavigateToView: (view: NavView) => void;
  onNavigateToBooking: (params?: { barberId?: string; service?: string }) => void;
  onSelectBarber: (barberId: string) => void;
  onOpenCheckStatus: (initialQuery?: string) => void;
  onOpenCallModal: () => void;
  onOpenPolicies: () => void;
}

const WRAP = 'mx-auto w-full max-w-[1440px] px-5 sm:px-8 lg:px-12';

export default function HomePage({
  isWaitlistOpen,
  onNavigateToView,
  onNavigateToBooking,
  onSelectBarber,
  onOpenCheckStatus
}: HomePageProps) {
  return (
    <div>
      <Hero onBook={() => onNavigateToBooking()} onSelectBarber={onSelectBarber} onServices={() => onNavigateToView('services')} />
      <Barbers onSelectBarber={onSelectBarber} onBook={(barberId) => onNavigateToBooking({ barberId })} />
      <Menu
        onBook={(service, barberId) => onNavigateToBooking({ service, barberId })}
        onServices={() => onNavigateToView('services')}
      />
      <BookingBand
        isWaitlistOpen={isWaitlistOpen}
        onBook={() => onNavigateToBooking()}
        onWaitlist={() => onNavigateToView('waitlist')}
        onCheckStatus={() => onOpenCheckStatus()}
      />
      <Work onBook={(service, barberId) => onNavigateToBooking({ service, barberId })} onGallery={() => onNavigateToView('gallery')} />
      <Reviews onReviews={() => onNavigateToView('reviews')} />
      <Faq />
      <Visit onRoute={() => onNavigateToView('route')} />
    </div>
  );
}

/* ------------------------------------------------------------------ Hero */

function Hero({
  onBook,
  onSelectBarber,
  onServices
}: {
  onBook: () => void;
  onSelectBarber: (id: string) => void;
  onServices: () => void;
}) {
  const { site, barbers, hero, services } = useSiteData();
  const lusca = getBarberForSpecialist(barbers, 'lusca');
  const mika = getBarberForSpecialist(barbers, 'mika');
  const pair = [lusca, mika].filter((b, i, arr): b is NonNullable<typeof b> => !!b && arr.indexOf(b) === i);

  const marquee = useMemo(() => {
    const names = services.filter((s) => s.featured).map((s) => s.name);
    return (names.length >= 4 ? names : services.map((s) => s.name)).slice(0, 8);
  }, [services]);

  return (
    <section className='relative overflow-hidden pt-28 md:pt-36'>
      <div aria-hidden className='pointer-events-none absolute -left-40 top-10 size-[520px] rounded-full bg-gold/[0.07] blur-[140px]' />
      <div className={`${WRAP} relative grid gap-12 pb-14 lg:grid-cols-12 lg:items-end lg:gap-10 lg:pb-20`}>
        <div className='lg:col-span-7'>
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, ease: EASE, delay: 0.2 }}>
            <StatusPill site={site} />
          </motion.div>
          <SplitWords
            as='h1'
            onView={false}
            delay={0.35}
            text={'Two chairs.\nTwo crafts.\nOne address.'}
            className='mt-8 font-serif text-[clamp(3.4rem,10.5vw,9rem)] font-light leading-[0.9] tracking-[-0.035em] text-ivory [&>span:nth-child(2)]:italic [&>span:nth-child(2)]:text-gold'
          />
          <motion.p
            className='mt-8 max-w-xl text-[15px] leading-relaxed text-ivory/65 md:text-lg'
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, ease: EASE, delay: 0.75 }}
          >
            {hero?.description ?? site.branding.description}
          </motion.p>
          <motion.div
            className='mt-9 grid grid-cols-2 gap-3 sm:flex'
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, ease: EASE, delay: 0.85 }}
          >
            <PillButton onClick={onBook}>Book now</PillButton>
            <PillButton variant='ghost' onClick={onServices}>
              Prices
            </PillButton>
          </motion.div>
        </div>

        <div className='grid grid-cols-2 items-start gap-3 sm:gap-4 lg:col-span-5'>
          {pair.map((b, i) => (
            <motion.button
              key={b.id}
              type='button'
              onClick={() => onSelectBarber(b.id)}
              className={`group relative block overflow-hidden rounded-[20px] text-left ${i === 1 ? 'mt-10 lg:mt-24' : ''}`}
              initial={{ clipPath: 'inset(100% 0% 0% 0% round 20px)' }}
              animate={{ clipPath: 'inset(0% 0% 0% 0% round 20px)' }}
              transition={{ duration: 1.3, ease: [0.76, 0, 0.24, 1], delay: 0.45 + i * 0.15 }}
            >
              <div className='aspect-[3/4] w-full overflow-hidden bg-[#1a1712] lg:aspect-[2/3]'>
                <img
                  src={barberPhoto(b)}
                  alt={`${b.name}, ${b.role}`}
                  referrerPolicy='no-referrer'
                  className='size-full object-cover transition-transform duration-[1.2s] ease-[cubic-bezier(.22,1,.36,1)] group-hover:scale-105'
                />
              </div>
              <div className='absolute inset-0 bg-gradient-to-t from-ink/90 via-ink/10 to-transparent' />
              <div className='absolute inset-x-0 bottom-0 p-4 sm:p-5'>
                <p className='text-[10px] font-semibold uppercase tracking-[0.2em] text-gold'>{barberCraft(b)}</p>
                <p className='mt-1 flex items-center justify-between font-serif text-3xl font-light text-ivory sm:text-4xl'>
                  {b.name}
                  <ArrowUpRight className='size-5 text-ivory/70 transition-transform duration-500 group-hover:-translate-y-1 group-hover:translate-x-1' />
                </p>
              </div>
            </motion.button>
          ))}
        </div>
      </div>

      <div className='border-y border-ivory/[0.08] py-6 text-ivory/80'>
        <Marquee items={marquee} />
      </div>
    </section>
  );
}

/* --------------------------------------------------------------- Barbers */

function Barbers({ onSelectBarber, onBook }: { onSelectBarber: (id: string) => void; onBook: (id: string) => void }) {
  const { barbers } = useSiteData();
  return (
    <section className={`${WRAP} py-24 md:py-36`}>
      <SectionHead
        index='01'
        label='The barbers'
        title={'Meet the hands\nbehind the chair.'}
        intro='Each of them owns a craft. Pick the one you came for, see their work, and book straight into their chair.'
      />
      <div className='mt-14 grid gap-14 md:mt-20 md:grid-cols-2 md:gap-8'>
        {barbers.map((b, i) => (
          <article key={b.id} className={i % 2 === 1 ? 'md:mt-32' : ''}>
            <button type='button' onClick={() => onSelectBarber(b.id)} className='group block w-full text-left'>
              <ParallaxImage src={barberPhoto(b)} alt={`${b.name}, ${b.role}`} className='aspect-[4/5] w-full' />
            </button>
            <Reveal className='mt-6'>
              <div className='flex items-baseline justify-between gap-4 border-b border-ivory/[0.1] pb-4'>
                <h3 className='font-serif text-[clamp(2.5rem,5vw,4rem)] font-light leading-none text-ivory'>{b.name}</h3>
                <span className='text-[11px] tracking-[0.2em] text-ivory/40'>0{i + 1}</span>
              </div>
              <p className='mt-4 text-[11px] font-semibold uppercase tracking-[0.2em] text-gold'>{b.role}</p>
              <p className='mt-3 max-w-md text-[15px] leading-relaxed text-ivory/60'>{b.tagline}</p>
              <div className='mt-6 flex flex-wrap gap-3'>
                <PillButton onClick={() => onBook(b.id)}>Book with {b.name}</PillButton>
                <PillButton variant='ghost' onClick={() => onSelectBarber(b.id)}>
                  Profile
                </PillButton>
              </div>
            </Reveal>
          </article>
        ))}
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ Menu */

function Menu({ onBook, onServices }: { onBook: (service: string, barberId?: string) => void; onServices: () => void }) {
  const { services, barbers } = useSiteData();
  const [tab, setTab] = useState<SpecialistKey>('lusca');
  const barber = getBarberForSpecialist(barbers, tab);
  const list = useMemo(() => {
    return services.filter((s) => getServiceSpecialist(s) === tab).slice(0, 7);
  }, [services, tab]);

  return (
    <section className='border-t border-ivory/[0.08] bg-[#100E0B] py-24 md:py-36'>
      <div className={WRAP}>
        <SectionHead
          index='02'
          label='The menu'
          title={'Clear prices.\nNo surprises.'}
          action={
            <div className='inline-flex rounded-full border border-ivory/15 p-1'>
              {(['lusca', 'mika'] as SpecialistKey[]).map((key) => {
                const name = getBarberForSpecialist(barbers, key)?.name ?? SPECIALIST_UNIVERSES[key].name;
                const active = tab === key;
                return (
                  <button
                    key={key}
                    type='button'
                    onClick={() => setTab(key)}
                    className='relative rounded-full px-5 py-2.5 text-[12px] font-semibold uppercase tracking-[0.14em]'
                  >
                    {active && (
                      <motion.span layoutId='menu-tab' className='absolute inset-0 rounded-full bg-ivory' transition={{ duration: 0.5, ease: EASE }} />
                    )}
                    <span className={`relative ${active ? 'text-ink' : 'text-ivory/70'}`}>{name}</span>
                  </button>
                );
              })}
            </div>
          }
        />

        <p className='mt-10 text-sm text-ivory/50'>
          {SPECIALIST_UNIVERSES[tab].universeTitle} · {SPECIALIST_UNIVERSES[tab].universeSubtitle}
        </p>

        <AnimatePresence mode='wait'>
          <motion.ul
            key={tab}
            className='mt-6 border-t border-ivory/[0.1]'
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.5, ease: EASE }}
          >
            {list.map((s, i) => (
              <li key={s.id} className='border-b border-ivory/[0.1]'>
                <button
                  type='button'
                  onClick={() => onBook(s.id, barber?.id)}
                  className='group grid w-full grid-cols-[auto_1fr_auto] items-baseline gap-x-4 py-5 text-left md:grid-cols-[3rem_1fr_8rem_6rem_2rem] md:py-6'
                >
                  <span className='text-[11px] tabular-nums tracking-[0.2em] text-ivory/35'>{String(i + 1).padStart(2, '0')}</span>
                  <span>
                    <span className='block font-serif text-[22px] font-light leading-tight text-ivory transition-colors group-hover:text-gold md:text-[28px]'>
                      {s.name}
                    </span>
                    <span className='mt-1 block text-[13px] text-ivory/45 md:hidden'>{s.duration}</span>
                  </span>
                  <span className='hidden text-sm text-ivory/45 md:block'>{s.duration}</span>
                  <span className='font-serif text-[22px] tabular-nums text-ivory md:text-right md:text-[26px]'>{s.price}</span>
                  <ArrowUpRight className='hidden size-5 text-ivory/30 transition-all duration-500 group-hover:-translate-y-1 group-hover:translate-x-1 group-hover:text-gold md:block' />
                </button>
              </li>
            ))}
            {list.length === 0 && (
              <li className='py-10'>
                <NoMenuYet name={barber?.name ?? SPECIALIST_UNIVERSES[tab].name} />
              </li>
            )}
          </motion.ul>
        </AnimatePresence>

        <Reveal className='mt-10 flex flex-wrap gap-3'>
          <PillButton onClick={onServices}>Full menu</PillButton>
          {barber && (
            <PillButton variant='ghost' onClick={() => onBook('', barber.id)}>
              Book with {barber.name}
            </PillButton>
          )}
        </Reveal>
      </div>
    </section>
  );
}

/* ---------------------------------------------------------- Booking band */

function BookingBand({
  isWaitlistOpen,
  onBook,
  onWaitlist,
  onCheckStatus
}: {
  isWaitlistOpen: boolean;
  onBook: () => void;
  onWaitlist: () => void;
  onCheckStatus: () => void;
}) {
  const { site } = useSiteData();
  const facts = [
    { k: '$0', v: 'Deposit to book online' },
    { k: 'After', v: 'You pay in the shop, after the cut' },
    { k: 'Free', v: site.booking.cancellationPolicy || 'Changes and cancellations before your time' }
  ];
  return (
    <section className={`${WRAP} py-24 md:py-36`}>
      <div className='grain relative overflow-hidden rounded-[28px] bg-gold px-6 py-14 text-ink sm:px-10 md:px-16 md:py-20'>
        <p className='text-[11px] font-semibold uppercase tracking-[0.22em] text-ink/60'>03 · Booking</p>
        <SplitWords
          as='h2'
          text={'Book online.\nPay after the cut.'}
          className='mt-5 font-serif text-[clamp(2.6rem,7vw,6rem)] font-light leading-[0.95] tracking-[-0.03em]'
        />
        <div className='mt-12 grid gap-8 border-t border-ink/15 pt-8 sm:grid-cols-3'>
          {facts.map((f, i) => (
            <Reveal key={f.k} delay={i * 0.08}>
              <p className='font-serif text-5xl font-light'>{f.k}</p>
              <p className='mt-2 max-w-[16rem] text-sm leading-relaxed text-ink/70'>{f.v}</p>
            </Reveal>
          ))}
        </div>
        <div className='mt-12 flex flex-wrap gap-3'>
          <button type='button' onClick={onBook} className='group inline-flex h-12 items-center gap-3 rounded-full bg-ink px-6 text-[12px] font-bold uppercase tracking-[0.08em] text-ivory transition-transform active:scale-[0.98]'>
            Choose a time
            <ArrowUpRight className='size-4 transition-transform duration-500 group-hover:-translate-y-0.5 group-hover:translate-x-0.5' />
          </button>
          {isWaitlistOpen && (
            <button type='button' onClick={onWaitlist} className='inline-flex h-12 items-center gap-2 rounded-full border border-ink/30 px-6 text-[12px] font-bold uppercase tracking-[0.08em] transition-colors hover:bg-ink hover:text-ivory'>
              <span className='size-2 rounded-full bg-emerald-700' />
              Join the walk-in line
            </button>
          )}
          <button type='button' onClick={onCheckStatus} className='inline-flex h-12 items-center rounded-full border border-ink/30 px-6 text-[12px] font-bold uppercase tracking-[0.08em] transition-colors hover:bg-ink hover:text-ivory'>
            Check my booking
          </button>
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ Work */

function Work({ onBook, onGallery }: { onBook: (service?: string, barberId?: string) => void; onGallery: () => void }) {
  const { gallery, barbers } = useSiteData();
  const items = gallery.filter((g) => g.category !== 'The Shop').slice(0, 10);
  const [selected, setSelected] = useState<LightboxImageItem | null>(null);
  const [active, setActive] = useState(0);

  return (
    <section className='overflow-hidden border-t border-ivory/[0.08] py-24 md:py-36'>
      <div className={WRAP}>
        <SectionHead
          index='04'
          label='The work'
          title={'Fresh out\nof the chair.'}
          action={<PillButton variant='ghost' onClick={onGallery}>Full portfolio</PillButton>}
        />
      </div>
      <div
        className='mt-14 flex snap-x snap-mandatory scroll-px-5 gap-4 overflow-x-auto px-5 pb-2 sm:scroll-px-8 sm:px-8 lg:scroll-px-12 lg:px-12'
        data-lenis-prevent-horizontal
        onScroll={(e) => {
          const el = e.currentTarget;
          const card = el.firstElementChild as HTMLElement | null;
          if (!card) return;
          setActive(Math.round(el.scrollLeft / (card.offsetWidth + 16)));
        }}
      >
        {items.map((g, i) => (
          <motion.button
            key={g.id}
            type='button'
            onClick={() =>
              setSelected({ src: g.imageUrl, alt: g.title, title: g.title, category: g.category, barber: g.barber, description: g.description })
            }
            className='group relative w-[78vw] shrink-0 snap-start text-left sm:w-[46vw] lg:w-[30vw] xl:w-[26vw]'
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '0px 0px -10% 0px' }}
            transition={{ duration: 0.9, ease: EASE, delay: Math.min(i, 4) * 0.08 }}
          >
            <div className='aspect-[4/5] overflow-hidden rounded-[18px] bg-[#1a1712]'>
              <img
                src={g.imageUrl}
                alt={g.title}
                loading='lazy'
                referrerPolicy='no-referrer'
                className='size-full object-cover transition-transform duration-[1.2s] ease-[cubic-bezier(.22,1,.36,1)] group-hover:scale-105'
              />
            </div>
            <p className='mt-4 text-[10px] font-semibold uppercase tracking-[0.2em] text-gold'>{g.category}</p>
            <p className='mt-1 font-serif text-xl font-light leading-snug text-ivory'>{g.title}</p>
          </motion.button>
        ))}
      </div>
      <div className='mt-8 flex justify-center gap-2 md:hidden' aria-hidden>
        {items.map((g, i) => (
          <span key={g.id} className={`h-1 rounded-full transition-all duration-500 ${i === active ? 'w-6 bg-gold' : 'w-1.5 bg-ivory/20'}`} />
        ))}
      </div>

      <ImageLightboxModal
        image={selected}
        isOpen={!!selected}
        onClose={() => setSelected(null)}
        onBookStyle={(style, barberName) => {
          setSelected(null);
          const b = barbers.find((x) => barberName && x.name.toLowerCase() === barberName.toLowerCase());
          onBook(style, b?.id);
        }}
      />
    </section>
  );
}

/* --------------------------------------------------------------- Reviews */

function Reviews({ onReviews }: { onReviews: () => void }) {
  const { reviews, site } = useSiteData();
  const list = reviews.slice(0, 6);
  const [i, setI] = useState(0);
  useEffect(() => {
    if (list.length < 2) return;
    const id = window.setInterval(() => setI((v) => (v + 1) % list.length), 7000);
    return () => window.clearInterval(id);
  }, [list.length]);
  if (!list.length) return null;
  const r = list[i];

  return (
    <section className='border-t border-ivory/[0.08] bg-[#100E0B] py-24 md:py-36'>
      <div className={WRAP}>
        <Reveal y={12}>
          <p className='eyebrow flex items-center gap-3'>
            <span className='text-ivory/45'>05</span>
            <span>What clients say</span>
          </p>
        </Reveal>
        <div className='mt-10 min-h-[22rem] md:min-h-[20rem]'>
          <AnimatePresence mode='wait'>
            <motion.figure
              key={r.id}
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -16 }}
              transition={{ duration: 0.7, ease: EASE }}
            >
              <p className='text-gold' aria-label={`${r.rating} out of 5`}>
                {'★★★★★'.slice(0, Math.round(r.rating))}
              </p>
              <blockquote className={`mt-6 max-w-5xl font-serif font-light leading-[1.2] tracking-[-0.015em] text-ivory ${r.text.length > 220 ? 'text-[clamp(1.35rem,2.6vw,2.4rem)]' : 'text-[clamp(1.6rem,3.6vw,3.25rem)]'}`}>
                “{r.text}”
              </blockquote>
              <figcaption className='mt-8 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-ivory/55'>
                <span className='font-semibold text-ivory'>{r.author}</span>
                {r.service && <span>{r.service}</span>}
                {r.barber && <span>with {r.barber}</span>}
              </figcaption>
            </motion.figure>
          </AnimatePresence>
        </div>
        <div className='mt-10 flex flex-wrap items-center justify-between gap-6'>
          <div className='flex gap-2'>
            {list.map((x, k) => (
              <button
                key={x.id}
                type='button'
                onClick={() => setI(k)}
                aria-label={`Review ${k + 1}`}
                className='flex h-8 items-center'
              >
                <span className={`block h-1 rounded-full transition-all duration-500 ${k === i ? 'w-8 bg-gold' : 'w-3 bg-ivory/20'}`} />
              </button>
            ))}
          </div>
          <div className='flex flex-wrap gap-3'>
            <PillButton variant='ghost' onClick={onReviews}>
              All reviews
            </PillButton>
            {site.contact.mapsUrl && (
              <PillButton variant='ghost' href={site.contact.mapsUrl}>
                On Google
              </PillButton>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------- FAQ */

function Faq() {
  const { faqs } = useSiteData();
  const [open, setOpen] = useState<string | null>(faqs[0]?.id ?? null);
  if (!faqs.length) return null;
  return (
    <section className={`${WRAP} grid gap-12 py-24 md:py-36 lg:grid-cols-12`}>
      <div className='lg:col-span-5'>
        <SectionHead index='06' label='Good to know' title={'Questions,\nanswered.'} />
      </div>
      <div className='border-t border-ivory/[0.1] lg:col-span-7'>
        {faqs.map((f) => {
          const isOpen = open === f.id;
          return (
            <div key={f.id} className='border-b border-ivory/[0.1]'>
              <button
                type='button'
                onClick={() => setOpen(isOpen ? null : f.id)}
                aria-expanded={isOpen}
                className='flex w-full items-start justify-between gap-6 py-6 text-left'
              >
                <span className='font-serif text-xl font-light leading-snug text-ivory md:text-2xl'>{f.question}</span>
                <Plus className={`mt-1 size-5 shrink-0 text-gold transition-transform duration-500 ${isOpen ? 'rotate-45' : ''}`} />
              </button>
              <AnimatePresence initial={false}>
                {isOpen && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.5, ease: EASE }}
                    className='overflow-hidden'
                  >
                    <p className='max-w-2xl pb-6 text-[15px] leading-relaxed text-ivory/60'>{f.answer}</p>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          );
        })}
      </div>
    </section>
  );
}

/* ----------------------------------------------------------------- Visit */

function Visit({ onRoute }: { onRoute: () => void }) {
  const { site, gallery } = useSiteData();
  const shop = gallery.find((g) => g.category === 'The Shop');
  const { contact, hours } = site;
  return (
    <section className='border-t border-ivory/[0.08] py-24 md:py-36'>
      <div className={`${WRAP} grid gap-12 lg:grid-cols-12 lg:items-center`}>
        <div className='lg:col-span-6'>
          <SectionHead index='07' label='Visit' title={'Come\nas you are.'} />
          <Reveal delay={0.1}>
            <a
              href={contact.mapsUrl}
              target='_blank'
              rel='noopener noreferrer'
              className='link-line mt-10 inline-block font-serif text-2xl font-light leading-snug text-ivory md:text-3xl'
            >
              {contact.address}
            </a>
            <ul className='mt-8 divide-y divide-ivory/[0.08] border-y border-ivory/[0.08] text-sm'>
              {hours.summary.map((line) => {
                const [day, time] = line.split(/:\s(.+)/);
                return (
                  <li key={line} className='flex justify-between gap-4 py-3'>
                    <span className='text-ivory/55'>{day}</span>
                    <span className='text-ivory'>{time ?? ''}</span>
                  </li>
                );
              })}
            </ul>
            <div className='mt-8 flex flex-wrap gap-3'>
              <PillButton href={contact.mapsUrl}>Directions</PillButton>
              <PillButton variant='ghost' onClick={onRoute}>
                Plan my trip
              </PillButton>
            </div>
          </Reveal>
        </div>
        {shop && (
          <div className='lg:col-span-6'>
            <ParallaxImage src={shop.imageUrl} alt={shop.title} className='aspect-[4/5] w-full sm:aspect-[5/4] lg:aspect-[4/5]' />
          </div>
        )}
      </div>
    </section>
  );
}
