// Shared building blocks of the Final Stop design.
import { useEffect, useState, type ReactNode } from 'react';
import { ArrowUpRight } from 'lucide-react';
import type { BarberProfile, SiteConfig } from '../types/content';
import { Reveal, SplitWords } from './fx';

const DAYS = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'];

function shopClock() {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: 'America/Los_Angeles',
    weekday: 'short',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23'
  }).formatToParts(new Date());
  const get = (t: string) => parts.find((p) => p.type === t)?.value ?? '';
  return { day: get('weekday').toLowerCase().slice(0, 3), minutes: Number(get('hour')) * 60 + Number(get('minute')) };
}

const toMinutes = (t: string) => Number(t.slice(0, 2)) * 60 + Number(t.slice(3, 5));

function label12(t: string) {
  const h = Number(t.slice(0, 2));
  const m = t.slice(3, 5);
  const suffix = h >= 12 ? 'PM' : 'AM';
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return m === '00' ? `${h12} ${suffix}` : `${h12}:${m} ${suffix}`;
}

/** Open / closed right now, in San Diego time, from the hours set in the dashboard. */
export function useShopStatus(site: SiteConfig) {
  const compute = () => {
    const weekly = site.hours.weekly;
    if (!weekly || Object.keys(weekly).length === 0) return null;
    const { day, minutes } = shopClock();
    const today = weekly[day];
    if (today && minutes >= toMinutes(today[0]) && minutes < toMinutes(today[1])) {
      return { open: true, text: `Open now · until ${label12(today[1])}` };
    }
    if (today && minutes < toMinutes(today[0])) {
      return { open: false, text: `Closed · opens ${label12(today[0])}` };
    }
    for (let i = 1; i <= 7; i++) {
      const next = DAYS[(DAYS.indexOf(day) + i) % 7];
      const range = weekly[next];
      if (range) {
        const when = i === 1 ? 'tomorrow' : next.charAt(0).toUpperCase() + next.slice(1);
        return { open: false, text: `Closed · opens ${when} ${label12(range[0])}` };
      }
    }
    return { open: false, text: 'Closed' };
  };
  const [status, setStatus] = useState(compute);
  useEffect(() => {
    const id = window.setInterval(() => setStatus(compute()), 60_000);
    return () => window.clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [site]);
  return status;
}

export function StatusPill({ site, className = '' }: { site: SiteConfig; className?: string }) {
  const status = useShopStatus(site);
  if (!status) return null;
  return (
    <span
      className={`inline-flex items-center gap-2 rounded-full border border-ivory/15 bg-ink/40 px-3 py-1.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-ivory/85 backdrop-blur ${className}`}
    >
      <span className='relative flex size-2'>
        {status.open && <span className='absolute inset-0 animate-ping rounded-full bg-emerald-400/70' />}
        <span className={`relative size-2 rounded-full ${status.open ? 'bg-emerald-400' : 'bg-ivory/40'}`} />
      </span>
      {status.text}
    </span>
  );
}

/** Number + label, then a large serif title. */
export function SectionHead({
  index,
  label,
  title,
  intro,
  action,
  className = ''
}: {
  index?: string;
  label: string;
  title: string;
  intro?: string;
  action?: ReactNode;
  className?: string;
}) {
  return (
    <div className={`flex flex-col gap-6 md:flex-row md:items-end md:justify-between ${className}`}>
      <div className='max-w-3xl'>
        <Reveal y={12}>
          <p className='eyebrow mb-5 flex items-center gap-3'>
            {index && <span className='text-ivory/45'>{index}</span>}
            <span>{label}</span>
          </p>
        </Reveal>
        <SplitWords
          as='h2'
          text={title}
          className='font-serif text-[clamp(2.4rem,6vw,4.75rem)] font-light leading-[0.98] tracking-[-0.02em] text-ivory'
        />
        {intro && (
          <Reveal delay={0.15}>
            <p className='mt-5 max-w-xl text-[15px] leading-relaxed text-ivory/60 md:text-base'>{intro}</p>
          </Reveal>
        )}
      </div>
      {action && <Reveal delay={0.2}>{action}</Reveal>}
    </div>
  );
}

/** Pill button with an arrow that slips out on hover. */
export function PillButton({
  children,
  onClick,
  variant = 'gold',
  className = '',
  type = 'button',
  href,
  icon = true
}: {
  children: ReactNode;
  onClick?: () => void;
  variant?: 'gold' | 'ghost';
  className?: string;
  type?: 'button' | 'submit';
  href?: string;
  icon?: boolean;
}) {
  const cls = `${variant === 'gold' ? 'btn-gold' : 'btn-obsidian'} group h-12 px-6 text-[12px] ${className}`;
  const inner = (
    <>
      <span>{children}</span>
      {icon && (
        <span className='relative block size-4 overflow-hidden'>
          <ArrowUpRight className='absolute inset-0 size-4 transition-transform duration-500 ease-[cubic-bezier(.22,1,.36,1)] group-hover:-translate-y-4 group-hover:translate-x-4' />
          <ArrowUpRight className='absolute inset-0 size-4 -translate-x-4 translate-y-4 transition-transform duration-500 ease-[cubic-bezier(.22,1,.36,1)] group-hover:translate-x-0 group-hover:translate-y-0' />
        </span>
      )}
    </>
  );
  if (href) {
    return (
      <a href={href} target='_blank' rel='noopener noreferrer' className={cls}>
        {inner}
      </a>
    );
  }
  return (
    <button type={type} onClick={onClick} className={cls}>
      {inner}
    </button>
  );
}

/** The portrait used for a barber: their first portfolio picture. */
export function barberPhoto(b?: BarberProfile | null) {
  return b?.portfolioCuts[0]?.image ?? '';
}

/** Short craft line for a barber, from the role saved in the dashboard. */
export function barberCraft(b: BarberProfile) {
  return /braid|loc/i.test(`${b.role} ${b.badge}`) ? 'Braids, cornrows & locs' : 'Cuts, fades & beards';
}

export function PageIntro({
  label,
  title,
  intro,
  children
}: {
  label: string;
  title: string;
  intro?: string;
  children?: ReactNode;
}) {
  return (
    <header className='mx-auto w-full max-w-[1440px] px-5 pb-12 pt-32 sm:px-8 md:pb-16 md:pt-44 lg:px-12'>
      <Reveal y={12}>
        <p className='eyebrow mb-6'>{label}</p>
      </Reveal>
      <SplitWords
        as='h1'
        onView={false}
        delay={0.3}
        text={title}
        className='font-serif text-[clamp(3rem,10vw,8.5rem)] font-light leading-[0.92] tracking-[-0.03em] text-ivory'
      />
      {intro && (
        <Reveal delay={0.45}>
          <p className='mt-8 max-w-xl text-[15px] leading-relaxed text-ivory/60 md:text-lg'>{intro}</p>
        </Reveal>
      )}
      {children}
    </header>
  );
}

/** Left-aligned page title used inside pages that keep their own container. */
export function PageTitle({ label, title, intro }: { label: string; title: string; intro?: string }) {
  return (
    <div className='mb-12 max-w-4xl md:mb-16'>
      <Reveal y={12}>
        <p className='eyebrow mb-6'>{label}</p>
      </Reveal>
      <SplitWords
        as='h1'
        onView={false}
        delay={0.3}
        text={title}
        className='font-serif text-[clamp(2.8rem,8vw,6.5rem)] font-light leading-[0.94] tracking-[-0.03em] text-ivory'
      />
      {intro && (
        <Reveal delay={0.45}>
          <p className='mt-6 max-w-xl text-[15px] leading-relaxed text-ivory/60 md:text-lg'>{intro}</p>
        </Reveal>
      )}
    </div>
  );
}

/** Shown when a specialist has no published price list yet. */
export function NoMenuYet({ name }: { name: string }) {
  return (
    <p className='max-w-xl text-[15px] leading-relaxed text-ivory/60'>
      {name}&rsquo;s price list is not online yet. Book with {name} and describe the style you want, or call the shop
      for a quote.
    </p>
  );
}
