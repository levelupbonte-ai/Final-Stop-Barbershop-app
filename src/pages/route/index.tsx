import { useState, useEffect } from 'react';
import {
  MapPin,
  Navigation,
  ExternalLink,
  Clock,
} from 'lucide-react';
import { useSiteData } from '../../lib/site/SiteDataProvider';
import { PageTitle } from '../../components/kit';

interface RoutePlannerPageProps {
  onBackToHome: () => void;
}

const QUICK_ORIGINS = [
  { label: 'Shop Pin (University Ave)', query: '' },
  { label: 'From Downtown SD', query: 'Downtown San Diego, CA' },
  { label: 'From SDSU Campus', query: 'San Diego State University, CA' },
  { label: 'From SAN Airport', query: 'San Diego International Airport, CA' },
  { label: 'From La Jolla', query: 'La Jolla, San Diego, CA' },
];

export default function RoutePlannerPage(_props: RoutePlannerPageProps) {
  const { site } = useSiteData();
  const [selectedOrigin, setSelectedOrigin] = useState<string>('');

  const address = site.contact.address || '4748 University Ave, San Diego, CA 92105';
  const mapsDirectUrl =
    site.contact.mapsUrl ||
    `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${site.name} ${address}`)}`;

  const googleMapsDirectionsUrl = selectedOrigin
    ? `https://www.google.com/maps/dir/?api=1&origin=${encodeURIComponent(selectedOrigin)}&destination=${encodeURIComponent(address)}`
    : `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(address)}`;

  const embedUrl = selectedOrigin
    ? `https://maps.google.com/maps?saddr=${encodeURIComponent(selectedOrigin)}&daddr=${encodeURIComponent(address)}&t=m&z=13&ie=UTF8&output=embed`
    : `https://maps.google.com/maps?q=${encodeURIComponent(`${site.name}, ${address}`)}&t=m&z=16&ie=UTF8&iwloc=&output=embed`;

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, []);

  return (
    <div className="pt-32 md:pt-44 pb-20 px-5 sm:px-8 lg:px-12 w-full max-w-[1440px] mx-auto relative">
      <PageTitle label='Directions' title={'Find us on\nUniversity Ave.'} intro={address} />

      {/* Route starting points */}
      <div className="mb-5 flex gap-6 overflow-x-auto border-b border-ivory/[0.1]" data-lenis-prevent-horizontal>
        {QUICK_ORIGINS.map((item) => {
          const isActive = selectedOrigin === item.query;
          return (
            <button
              key={item.label}
              type="button"
              onClick={() => setSelectedOrigin(item.query)}
              className={`-mb-px shrink-0 border-b py-3 text-[13px] transition-colors ${
                isActive ? 'border-gold text-ivory' : 'border-transparent text-ivory/50 hover:text-ivory'
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </div>

      {/* Map */}
      <div className="h-[420px] w-full overflow-hidden rounded-[16px] bg-[#13110E] sm:h-[540px]">
        <iframe
          key={embedUrl}
          title="Final Stop Barber Shop & Salon Google Map"
          src={embedUrl}
          className="h-full w-full border-0"
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
          allowFullScreen
        />
      </div>

      {/* Address, hours, actions */}
      <div className="mt-8 flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
        <div>
          <a
            href={mapsDirectUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="link-line inline-flex items-center gap-2 font-serif text-2xl font-light text-ivory md:text-3xl"
          >
            <MapPin className="size-5 shrink-0 text-gold" />
            <span>{address}</span>
          </a>
          <p className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-ivory/55">
            <span className="inline-flex items-center gap-1.5">
              <Clock className="size-4 text-gold/80" />
              <span>{site.hours.summary.join(' · ')}</span>
            </span>
            <span>Street parking on University Ave</span>
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <a href={googleMapsDirectionsUrl} target="_blank" rel="noopener noreferrer" className="btn-gold h-12 px-6 text-[12px]">
            <Navigation className="size-4" />
            Start directions
          </a>
          <a href={mapsDirectUrl} target="_blank" rel="noopener noreferrer" className="btn-obsidian h-12 px-6 text-[12px]">
            Open in Google Maps
            <ExternalLink className="size-4" />
          </a>
        </div>
      </div>
    </div>
  );
}
