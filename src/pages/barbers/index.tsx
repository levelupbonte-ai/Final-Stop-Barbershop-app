import { ArrowUpRight } from 'lucide-react';
import { useSiteData } from '../../lib/site/SiteDataProvider';
import { ParallaxImage, Reveal } from '../../components/fx';
import { PageIntro, PillButton, barberCraft, barberPhoto } from '../../components/kit';

interface BarbersPageProps {
  onBackToHome: () => void;
  onSelectBarber: (barberId: string) => void;
  onNavigateToBooking: (barberId: string) => void;
  onOpenWaitlist: (barberId?: string) => void;
}

const WRAP = 'mx-auto w-full max-w-[1440px] px-5 sm:px-8 lg:px-12';

export default function BarbersPage({ onSelectBarber, onNavigateToBooking, onOpenWaitlist }: BarbersPageProps) {
  const { barbers, site } = useSiteData();
  const waitlistOpen = site.features.includes('waitlist') && site.waitlist.open;

  return (
    <div>
      <PageIntro
        label={`The barbers · ${barbers.length} chairs`}
        title={'Pick your\nspecialist.'}
        intro='Every chair at Final Stop belongs to a specialist. Choose the craft you came for, and book straight with the person who does it.'
      />

      <section className={`${WRAP} grid gap-20 pb-24 md:pb-36`}>
        {barbers.map((b, i) => (
          <article key={b.id} className='grid items-center gap-8 md:grid-cols-12 md:gap-12'>
            <button
              type='button'
              onClick={() => onSelectBarber(b.id)}
              className={`block md:col-span-6 ${i % 2 === 1 ? 'md:order-2' : ''}`}
              aria-label={`${b.name}'s profile`}
            >
              <ParallaxImage src={barberPhoto(b)} alt={`${b.name}, ${b.role}`} eager={i === 0} className='aspect-[4/5] w-full' />
            </button>
            <Reveal className={`md:col-span-6 ${i % 2 === 1 ? 'md:order-1' : ''}`}>
              <p className='text-[11px] tracking-[0.2em] text-ivory/40'>0{i + 1}</p>
              <h2 className='mt-3 font-serif text-[clamp(3.5rem,9vw,7rem)] font-light leading-[0.9] tracking-[-0.03em] text-ivory'>{b.name}</h2>
              <p className='mt-5 text-[11px] font-semibold uppercase tracking-[0.22em] text-gold'>{b.role}</p>
              <p className='mt-4 max-w-md text-[15px] leading-relaxed text-ivory/60 md:text-base'>{b.tagline}</p>
              <ul className='mt-6 flex flex-wrap gap-2'>
                {[barberCraft(b), ...b.tags.slice(0, 3)].map((t) => (
                  <li key={t} className='rounded-full border border-ivory/15 px-3 py-1.5 text-xs text-ivory/70'>
                    {t}
                  </li>
                ))}
              </ul>
              <div className='mt-8 flex flex-wrap gap-3'>
                <PillButton onClick={() => onNavigateToBooking(b.id)}>Book with {b.name}</PillButton>
                <PillButton variant='ghost' onClick={() => onSelectBarber(b.id)}>
                  See profile
                </PillButton>
              </div>
            </Reveal>
          </article>
        ))}
      </section>

      <section className='border-t border-ivory/[0.08] bg-[#100E0B] py-20 md:py-28'>
        <div className={`${WRAP} flex flex-col gap-8 md:flex-row md:items-end md:justify-between`}>
          <div>
            <p className='eyebrow'>No appointment?</p>
            <h2 className='mt-5 font-serif text-[clamp(2.4rem,6vw,4.5rem)] font-light leading-[0.98] tracking-[-0.02em] text-ivory'>
              Walk-ins welcome.
            </h2>
            <p className='mt-4 max-w-lg text-[15px] leading-relaxed text-ivory/60'>
              {waitlistOpen
                ? 'Join the live walk-in line from your phone and come in when your turn is close.'
                : 'The online walk-in line is closed right now. Book a time, or call the shop.'}
            </p>
          </div>
          {waitlistOpen ? (
            <PillButton onClick={() => onOpenWaitlist()}>Join the line</PillButton>
          ) : (
            <button
              type='button'
              onClick={() => window.dispatchEvent(new Event('open-call-modal'))}
              className='btn-obsidian group h-12 px-6 text-[12px]'
            >
              Call the shop
              <ArrowUpRight className='size-4' />
            </button>
          )}
        </div>
      </section>
    </div>
  );
}
