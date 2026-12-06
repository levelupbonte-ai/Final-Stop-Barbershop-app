import { useSiteData } from '../../lib/site/SiteDataProvider';
import { Reveal } from '../../components/fx';
import { PageIntro, PillButton } from '../../components/kit';

interface ReviewsPageProps {
  onBackToHome: () => void;
  onNavigateToBooking: () => void;
  onNavigateToBarbers: () => void;
}

const WRAP = 'mx-auto w-full max-w-[1440px] px-5 sm:px-8 lg:px-12';

export default function ReviewsPage({ onNavigateToBooking, onNavigateToBarbers }: ReviewsPageProps) {
  const { reviews, site } = useSiteData();
  return (
    <div>
      <PageIntro label='Reviews' title={'In their\nown words.'} intro='What clients say after a visit to Final Stop.'>
        <div className='mt-10 flex flex-wrap gap-3'>
          {site.contact.mapsUrl && <PillButton href={site.contact.mapsUrl}>Leave a review on Google</PillButton>}
          <PillButton variant='ghost' onClick={onNavigateToBooking}>
            Book now
          </PillButton>
        </div>
      </PageIntro>

      <section className={`${WRAP} pb-24 md:pb-36`}>
        <div className='columns-1 gap-5 md:columns-2 lg:columns-3'>
          {reviews.map((r, i) => (
            <Reveal key={r.id} delay={(i % 3) * 0.06} className='card-luxury mb-5 break-inside-avoid p-7'>
              <p className='text-gold' aria-label={`${r.rating} out of 5`}>
                {'★★★★★'.slice(0, Math.round(r.rating))}
              </p>
              <p className='mt-4 font-serif text-lg font-light leading-snug text-ivory md:text-xl'>“{r.text}”</p>
              <div className='mt-6 border-t border-ivory/[0.08] pt-4 text-sm'>
                <p className='font-semibold text-ivory'>{r.author}</p>
                <p className='mt-1 text-ivory/50'>
                  {[r.service, r.barber && `with ${r.barber}`, r.date].filter(Boolean).join(' · ')}
                </p>
              </div>
            </Reveal>
          ))}
        </div>
        <Reveal className='mt-12'>
          <PillButton variant='ghost' onClick={onNavigateToBarbers}>
            Meet the barbers
          </PillButton>
        </Reveal>
      </section>
    </div>
  );
}
