import { useState } from 'react';
import { AreaAndFaq } from './components/AreaAndFaq';
import { BookingSection } from './components/BookingSection';
import { HeroSection } from './components/HeroSection';
import { Navbar } from './components/Navbar';
import { PosterModal } from './components/PosterModal';
import { ValueAndPackages } from './components/ValueAndPackages';
import {
  CONTACT,
  COVER_AREAS,
  CoffeePackage,
  LOGO_IMAGE_PATH,
  PACKAGES,
} from './data/rumangopi';

export default function App() {
  const [selectedPackageId, setSelectedPackageId] =
    useState<CoffeePackage['id']>('standard');
  const [location, setLocation] = useState('');
  const [posterOpen, setPosterOpen] = useState(false);

  const selectedPackage =
    PACKAGES.find((pkg) => pkg.id === selectedPackageId) ?? PACKAGES[1];

  const scrollToBooking = () => {
    const target = document.getElementById('tempah');
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleSelectPackage = (pkgId: CoffeePackage['id']) => {
    setSelectedPackageId(pkgId);
    scrollToBooking();
  };

  const handlePickLocation = (locationName: string) => {
    setLocation(locationName);
    scrollToBooking();
  };

  return (
    <div className="min-h-dvh bg-canvas text-espresso-dark safe-root-pb">
      <Navbar selectedPackageName={selectedPackage.label} />

      <main>
        <HeroSection onOpenPoster={() => setPosterOpen(true)} />
        <ValueAndPackages
          selectedPackageId={selectedPackageId}
          onSelectPackage={handleSelectPackage}
        />
        <AreaAndFaq onPickLocation={handlePickLocation} />
        <BookingSection
          selectedPackageId={selectedPackageId}
          onSelectPackageId={setSelectedPackageId}
          location={location}
          onLocationChange={setLocation}
        />
      </main>

      {/* Quiet Footer */}
      <footer className="border-t border-white/10 bg-espresso-dark text-white/75">
        <div className="mx-auto flex max-w-6xl flex-col gap-6 safe-x pt-10 safe-bottom-footer sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3.5">
            <span className="h-11 w-11 overflow-hidden rounded-full border border-white/20 bg-[#5C3E31] shrink-0">
              <img
                src={LOGO_IMAGE_PATH}
                alt={`Logo ${CONTACT.brand}`}
                referrerPolicy="no-referrer"
                className="h-full w-full scale-[1.37] object-cover object-center"
              />
            </span>
            <div>
              <p className="font-display text-lg font-semibold text-white">
                {CONTACT.brand}
              </p>
              <p className="mt-0.5 text-xs text-white/65">
                Kawasan Liputan: {COVER_AREAS.join(', ')} · {CONTACT.phoneDisplay} ·{' '}
                {CONTACT.socialHandle}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-xs">
            <a href="#kelebihan" className="hover:text-white transition-colors">
              Kelebihan
            </a>
            <a href="#pakej" className="hover:text-white transition-colors">
              Pakej
            </a>
            <a href="#kawasan" className="hover:text-white transition-colors">
              Kawasan
            </a>
            <a href="#tempah" className="hover:text-white transition-colors">
              Tempah
            </a>
            <span className="text-white/50">© {new Date().getFullYear()} {CONTACT.brand}</span>
          </div>
        </div>
      </footer>

      {/* Mobile compact sticky conversion bar (<15% viewport height) with safe area bottom inset */}
      <div className="fixed right-0 bottom-0 left-0 z-30 border-t border-rule bg-surface/98 safe-x pt-2.5 safe-bottom-bar backdrop-blur-sm md:hidden">
        <div className="mx-auto flex max-w-lg items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="truncate text-xs font-semibold text-espresso-dark">
              {selectedPackage.label} · {selectedPackage.pax} Pax
            </p>
            <p className="text-sm font-bold text-olive tabular-nums">
              RM{selectedPackage.price}
            </p>
          </div>
          <a
            href="#tempah"
            className="tap-press inline-flex min-h-[42px] items-center justify-center rounded-md bg-espresso px-4 py-2 text-xs font-semibold text-white hover:bg-olive whitespace-nowrap shrink-0"
          >
            Tempah Sekarang
          </a>
        </div>
      </div>

      <PosterModal isOpen={posterOpen} onClose={() => setPosterOpen(false)} />
    </div>
  );
}
