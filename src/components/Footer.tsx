import { Instagram } from 'lucide-react';
import { NavView } from './Navbar';
import { useSiteData } from '../lib/site/SiteDataProvider';
import PoweredByLevelUp from './PoweredByLevelUp';
import { Reveal, SplitWords } from './fx';
import { PillButton } from './kit';

function TikTokIcon({ className = 'w-4 h-4' }: { className?: string }) {
  return (
    <svg viewBox='0 0 24 24' fill='currentColor' className={className} aria-hidden='true'>
      <path d='M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64c.298-.002.595.042.88.13V9.4a6.33 6.33 0 0 0-1-.08A6.34 6.34 0 0 0 3 15.66a6.34 6.34 0 0 0 10.86 4.43v-7a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-2.92-1.02 4.86 4.86 0 0 1-1.12-3.5z' />
    </svg>
  );
}

interface FooterProps {
  onNavigateToBooking?: (barberId?: string) => void;
  onNavigateToView?: (view: NavView) => void;
  onSelectBarber?: (barberId: string) => void;
  onOpenPolicies?: () => void;
}

export default function Footer({ onNavigateToBooking, onNavigateToView, onSelectBarber, onOpenPolicies }: FooterProps) {
  const { site, barbers } = useSiteData();
  const { contact, hours } = site;
  const social: Record<string, string | undefined> = site.social;
  const year = new Date().getFullYear();

  const pages: { name: string; view: NavView }[] = [
    { name: 'Barbers', view: 'barbers' },
    { name: 'Services', view: 'services' },
    { name: 'Portfolio', view: 'gallery' },
    { name: 'Reviews', view: 'reviews' },
    { name: 'Directions', view: 'route' }
  ];

  return (
    <footer className='relative overflow-hidden border-t border-ivory/[0.08] bg-ink pb-28 pt-20 text-ivory/60 md:pb-10 md:pt-28'>
      <div className='mx-auto w-full max-w-[1440px] px-5 sm:px-8 lg:px-12'>
        <div className='flex flex-col gap-10 md:flex-row md:items-end md:justify-between'>
          <div>
            <Reveal y={12}>
              <p className='eyebrow mb-6'>Your last stop</p>
            </Reveal>
            <SplitWords
              as='h2'
              text={'Sit down.\nWe’ll take it from here.'}
              className='font-serif text-[clamp(2.6rem,7vw,6rem)] font-light leading-[0.95] tracking-[-0.03em] text-ivory'
            />
          </div>
          <Reveal delay={0.2} className='flex flex-wrap gap-3'>
            <PillButton onClick={() => onNavigateToBooking?.()}>Book a chair</PillButton>
            <PillButton variant='ghost' href={contact.mapsUrl}>
              Get directions
            </PillButton>
          </Reveal>
        </div>

        <div className='mt-20 grid grid-cols-2 gap-x-6 gap-y-12 border-t border-ivory/[0.08] pt-12 md:grid-cols-4'>
          <div className='col-span-2 md:col-span-1'>
            <p className='eyebrow mb-4 text-ivory/40'>Visit</p>
            <a
              href={contact.mapsUrl}
              target='_blank'
              rel='noopener noreferrer'
              className='link-line font-serif text-xl leading-snug text-ivory'
            >
              {contact.address}
            </a>
            <ul className='mt-4 space-y-1 text-sm'>
              {hours.summary.map((line) => (
                <li key={line}>{line}</li>
              ))}
            </ul>
          </div>

          <div>
            <p className='eyebrow mb-4 text-ivory/40'>Barbers</p>
            <ul className='space-y-2 text-sm'>
              {barbers.map((b) => (
                <li key={b.id}>
                  <button type='button' onClick={() => onSelectBarber?.(b.id)} className='link-line text-ivory/80 hover:text-ivory'>
                    {b.name}
                  </button>
                </li>
              ))}
              {contact.phones.map((p) => (
                <li key={p.tel}>
                  <a href={`tel:${p.tel}`} className='link-line tabular-nums'>
                    {p.display}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <p className='eyebrow mb-4 text-ivory/40'>Site</p>
            <ul className='space-y-2 text-sm'>
              {pages.map((p) => (
                <li key={p.view}>
                  <button type='button' onClick={() => onNavigateToView?.(p.view)} className='link-line text-ivory/80 hover:text-ivory'>
                    {p.name}
                  </button>
                </li>
              ))}
              <li>
                <button type='button' onClick={() => onOpenPolicies?.()} className='link-line text-ivory/80 hover:text-ivory'>
                  Policies
                </button>
              </li>
            </ul>
          </div>

          <div className='col-span-2 md:col-span-1'>
            <p className='eyebrow mb-4 text-ivory/40'>Follow</p>
            <div className='flex gap-2'>
              {social.instagram && (
                <a
                  href={social.instagram}
                  target='_blank'
                  rel='noopener noreferrer'
                  aria-label='Instagram'
                  className='flex size-11 items-center justify-center rounded-full border border-ivory/15 text-ivory transition-colors hover:border-gold hover:text-gold'
                >
                  <Instagram className='size-4' />
                </a>
              )}
              {social.tiktok && (
                <a
                  href={social.tiktok}
                  target='_blank'
                  rel='noopener noreferrer'
                  aria-label='TikTok'
                  className='flex size-11 items-center justify-center rounded-full border border-ivory/15 text-ivory transition-colors hover:border-gold hover:text-gold'
                >
                  <TikTokIcon className='size-4' />
                </a>
              )}
            </div>
            {contact.emails[0] && (
              <a href={`mailto:${contact.emails[0]}`} className='link-line mt-4 inline-block text-sm'>
                {contact.emails[0]}
              </a>
            )}
          </div>
        </div>

        <p
          aria-hidden
          className='mt-16 select-none text-center font-serif text-[clamp(4rem,19vw,17rem)] font-light italic leading-[0.8] tracking-[-0.04em] text-ivory/[0.06]'
        >
          Final Stop
        </p>

        <div className='mt-8 flex flex-col gap-4 border-t border-ivory/[0.08] pt-6 text-xs sm:flex-row sm:items-center sm:justify-between'>
          <p>
            © {year} {site.name}. All rights reserved.
          </p>
          {site.showPoweredBy && <PoweredByLevelUp domain={site.domain} />}
        </div>
      </div>
    </footer>
  );
}
