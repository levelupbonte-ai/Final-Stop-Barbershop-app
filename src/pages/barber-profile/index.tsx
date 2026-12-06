import { useMemo, useState } from 'react';
import { ArrowUpRight, Phone } from 'lucide-react';
import { useSiteData } from '../../lib/site/SiteDataProvider';
import ImageLightboxModal, { LightboxImageItem } from '../../components/ImageLightboxModal';
import { ParallaxImage, Reveal, SplitWords } from '../../components/fx';
import { PillButton, SectionHead, barberCraft, barberPhoto } from '../../components/kit';
import { getServiceSpecialist, resolveSpecialistKey } from '../../lib/site/specialist';

interface BarberProfilePageProps {
  barberId: string;
  onBack?: () => void;
  onBackToHome?: () => void;
  onNavigateToBooking: (barberId?: string, service?: string) => void;
  onOpenWaitlist: (barberId?: string) => void;
  onSelectBarber?: (barberId: string) => void;
  onSwitchBarber?: (barberId: string) => void;
}

const WRAP = 'mx-auto w-full max-w-[1440px] px-5 sm:px-8 lg:px-12';

export default function BarberProfilePage({
  barberId,
  onBack,
  onBackToHome,
  onNavigateToBooking,
  onOpenWaitlist,
  onSelectBarber,
  onSwitchBarber
}: BarberProfilePageProps) {
  const [selectedImage, setSelectedImage] = useState<LightboxImageItem | null>(null);
  const { barbers, services, site } = useSiteData();
  const barber = barbers.find((b) => b.id === barberId) || barbers[0];
  const handleBack = onBackToHome || onBack || (() => {});
  const handleSelectBarber = onSwitchBarber || onSelectBarber || (() => {});
  const others = barbers.filter((b) => b.id !== barber?.id);
  const waitlistOpen = site.features.includes('waitlist') && site.waitlist.open;

  const ownServices = useMemo(() => {
    if (!barber) return [];
    const key = resolveSpecialistKey(barber.id || barber.name);
    return services.filter((s) => getServiceSpecialist(s) === key).slice(0, 8);
  }, [barber, services]);

  if (!barber) {
    return (
      <div className='flex flex-col items-center justify-center gap-6 px-6 pb-24 pt-40 text-center'>
        <p className='text-ivory/60'>This profile is not available.</p>
        <PillButton onClick={handleBack}>Back to home</PillButton>
      </div>
    );
  }

  const facts = [
    { k: 'Craft', v: barberCraft(barber) },
    barber.experience ? { k: 'Experience', v: barber.experience } : null,
    barber.specialty ? { k: 'Specialty', v: barber.specialty } : null,
    { k: 'Direct line', v: barber.phone, href: `tel:${barber.phoneRaw}` },
    { k: 'Shop', v: site.contact.address, href: site.contact.mapsUrl },
    { k: 'Hours', v: site.hours.summary.join(' · ') }
  ].filter(Boolean) as { k: string; v: string; href?: string }[];

  return (
    <div>
      {/* Header: name + portrait */}
      <section className={`${WRAP} grid gap-10 pb-20 pt-32 md:pt-44 lg:grid-cols-12 lg:gap-14`}>
        <div className='lg:col-span-7'>
          <Reveal y={12}>
            <button type='button' onClick={handleBack} className='eyebrow link-line'>
              ← Final Stop · The barbers
            </button>
          </Reveal>
          <SplitWords
            as='h1'
            onView={false}
            delay={0.3}
            text={barber.name}
            className='mt-8 font-serif text-[clamp(4.5rem,16vw,12rem)] font-light leading-[0.85] tracking-[-0.04em] text-ivory'
          />
          <Reveal delay={0.4}>
            <p className='mt-6 text-[11px] font-semibold uppercase tracking-[0.22em] text-gold'>{barber.role}</p>
            <p className='mt-5 max-w-xl font-serif text-2xl font-light leading-snug text-ivory/85 md:text-3xl'>{barber.tagline}</p>
          </Reveal>

          <div className='mt-10 lg:hidden'>
            <ParallaxImage src={barberPhoto(barber)} alt={`${barber.name}, ${barber.role}`} eager className='aspect-[4/5] w-full' />
          </div>

          <Reveal delay={0.5} className='mt-10 flex flex-wrap gap-3'>
            <PillButton onClick={() => onNavigateToBooking(barber.id)}>Book with {barber.name}</PillButton>
            <a href={`tel:${barber.phoneRaw}`} className='btn-obsidian h-12 px-6 text-[12px]'>
              <Phone className='size-4' />
              Call
            </a>
            {waitlistOpen && (
              <PillButton variant='ghost' onClick={() => onOpenWaitlist(barber.id)}>
                Walk-in line
              </PillButton>
            )}
          </Reveal>

          {barber.bio && (
            <Reveal className='mt-14'>
              <p className='max-w-2xl text-[15px] leading-relaxed text-ivory/65 md:text-base'>{barber.bio}</p>
            </Reveal>
          )}

          <dl className='mt-12 border-t border-ivory/[0.1]'>
            {facts.map((f, i) => (
              <Reveal key={f.k} delay={i * 0.04}>
                <div className='grid grid-cols-[7.5rem_1fr] gap-4 border-b border-ivory/[0.1] py-4 text-sm md:grid-cols-[10rem_1fr]'>
                  <dt className='text-ivory/45'>{f.k}</dt>
                  <dd className='text-ivory'>
                    {f.href ? (
                      <a href={f.href} target={f.href.startsWith('http') ? '_blank' : undefined} rel='noopener noreferrer' className='link-line'>
                        {f.v}
                      </a>
                    ) : (
                      f.v
                    )}
                  </dd>
                </div>
              </Reveal>
            ))}
          </dl>
        </div>

        <div className='hidden lg:col-span-5 lg:block'>
          <div className='sticky top-28'>
            <ParallaxImage src={barberPhoto(barber)} alt={`${barber.name}, ${barber.role}`} eager className='aspect-[3/4] w-full' />
            {barber.highlights.length > 0 && (
              <ul className='mt-6 flex flex-wrap gap-2'>
                {barber.highlights.slice(0, 4).map((h) => (
                  <li key={h} className='rounded-full border border-ivory/15 px-3 py-1.5 text-xs text-ivory/70'>
                    {h}
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </section>

      {/* Signature techniques */}
      {barber.signatureTechniques.length > 0 && (
        <section className='border-t border-ivory/[0.08] bg-[#100E0B] py-24 md:py-32'>
          <div className={WRAP}>
            <SectionHead index='01' label='Signature work' title={`How ${barber.name}\nworks.`} />
            <div className='mt-14 grid gap-px overflow-hidden rounded-[20px] border border-ivory/[0.08] bg-ivory/[0.08] md:grid-cols-2 lg:grid-cols-3'>
              {barber.signatureTechniques.map((t, i) => (
                <Reveal key={t.title} delay={(i % 3) * 0.08} className='bg-[#100E0B] p-7 md:p-9'>
                  <p className='text-[11px] tracking-[0.2em] text-gold'>{String(i + 1).padStart(2, '0')}</p>
                  <h3 className='mt-6 font-serif text-2xl font-light text-ivory'>{t.title}</h3>
                  <p className='mt-3 text-sm leading-relaxed text-ivory/55'>{t.description}</p>
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Portfolio */}
      {barber.portfolioCuts.length > 0 && (
        <section className={`${WRAP} py-24 md:py-32`}>
          <SectionHead index='02' label='Portfolio' title={'From the chair.'} />
          <div className='mt-14 grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-5'>
            {barber.portfolioCuts.map((cut, i) => (
              <Reveal key={cut.title} delay={(i % 3) * 0.08} className={i % 3 === 1 ? 'md:mt-16' : ''}>
                <button
                  type='button'
                  onClick={() =>
                    setSelectedImage({ src: cut.image, alt: cut.title, title: cut.title, category: cut.tag, barber: barber.name, description: cut.description })
                  }
                  className='group block w-full text-left'
                >
                  <div className='aspect-[4/5] overflow-hidden rounded-[16px] bg-[#1a1712]'>
                    <img
                      src={cut.image}
                      alt={cut.title}
                      loading='lazy'
                      referrerPolicy='no-referrer'
                      className='size-full object-cover transition-transform duration-[1.2s] ease-[cubic-bezier(.22,1,.36,1)] group-hover:scale-105'
                    />
                  </div>
                  <p className='mt-3 text-[10px] font-semibold uppercase tracking-[0.2em] text-gold'>{cut.tag}</p>
                  <p className='mt-1 font-serif text-lg font-light leading-snug text-ivory md:text-xl'>{cut.title}</p>
                </button>
              </Reveal>
            ))}
          </div>
        </section>
      )}

      {/* Services */}
      {ownServices.length > 0 && (
        <section className='border-t border-ivory/[0.08] py-24 md:py-32'>
          <div className={WRAP}>
            <SectionHead index='03' label='Services & prices' title={`Book ${barber.name}\nfor…`} />
            <ul className='mt-12 border-t border-ivory/[0.1]'>
              {ownServices.map((s) => (
                <li key={s.id} className='border-b border-ivory/[0.1]'>
                  <button
                    type='button'
                    onClick={() => onNavigateToBooking(barber.id, s.id)}
                    className='group grid w-full grid-cols-[1fr_auto] items-baseline gap-x-4 py-5 text-left md:grid-cols-[1fr_8rem_6rem_2rem]'
                  >
                    <span>
                      <span className='block font-serif text-[22px] font-light text-ivory transition-colors group-hover:text-gold md:text-[26px]'>{s.name}</span>
                      <span className='mt-1 block text-[13px] text-ivory/45 md:hidden'>{s.duration}</span>
                    </span>
                    <span className='hidden text-sm text-ivory/45 md:block'>{s.duration}</span>
                    <span className='font-serif text-[22px] tabular-nums text-ivory md:text-right'>{s.price}</span>
                    <ArrowUpRight className='hidden size-5 text-ivory/30 transition-all duration-500 group-hover:-translate-y-1 group-hover:translate-x-1 group-hover:text-gold md:block' />
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      {/* Reviews */}
      {barber.clientReviews.length > 0 && (
        <section className='border-t border-ivory/[0.08] bg-[#100E0B] py-24 md:py-32'>
          <div className={WRAP}>
            <SectionHead index='04' label='Clients' title={'In their words.'} />
            <div className='mt-14 grid gap-5 md:grid-cols-2 lg:grid-cols-3'>
              {barber.clientReviews.slice(0, 6).map((r, i) => (
                <Reveal key={`${r.author}-${i}`} delay={(i % 3) * 0.08} className='card-luxury flex h-full flex-col p-7'>
                  <p className='text-gold' aria-label={`${r.rating} out of 5`}>
                    {'★★★★★'.slice(0, Math.round(r.rating))}
                  </p>
                  <p className='mt-4 flex-1 font-serif text-lg font-light leading-snug text-ivory'>“{r.comment}”</p>
                  <p className='mt-6 text-sm text-ivory/55'>
                    <span className='font-semibold text-ivory'>{r.author}</span>
                    {r.date && <span> · {r.date}</span>}
                  </p>
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Other barbers */}
      {others.length > 0 && (
        <section className={`${WRAP} py-24 md:py-32`}>
          <p className='eyebrow mb-8'>Also at Final Stop</p>
          <div className='grid gap-4 md:grid-cols-2'>
            {others.map((o) => (
              <button
                key={o.id}
                type='button'
                onClick={() => handleSelectBarber(o.id)}
                className='group flex items-center gap-5 rounded-[20px] border border-ivory/[0.1] p-3 pr-6 text-left transition-colors hover:border-gold/50'
              >
                <span className='size-24 shrink-0 overflow-hidden rounded-[14px] bg-[#1a1712] md:size-28'>
                  <img src={barberPhoto(o)} alt='' referrerPolicy='no-referrer' className='size-full object-cover' />
                </span>
                <span className='flex-1'>
                  <span className='block text-[10px] font-semibold uppercase tracking-[0.2em] text-gold'>{barberCraft(o)}</span>
                  <span className='mt-1 block font-serif text-4xl font-light text-ivory'>{o.name}</span>
                </span>
                <ArrowUpRight className='size-6 text-ivory/50 transition-transform duration-500 group-hover:-translate-y-1 group-hover:translate-x-1' />
              </button>
            ))}
          </div>
        </section>
      )}

      <ImageLightboxModal
        image={selectedImage}
        isOpen={!!selectedImage}
        onClose={() => setSelectedImage(null)}
        onBookStyle={(style) => {
          setSelectedImage(null);
          onNavigateToBooking(barber.id, style);
        }}
      />
    </div>
  );
}
