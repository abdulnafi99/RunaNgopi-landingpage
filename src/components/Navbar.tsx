import { useEffect, useState } from 'react';
import { CONTACT, LOGO_IMAGE_PATH, buildWhatsAppUrl } from '../data/rumangopi';

interface NavbarProps {
  selectedPackageName: string;
}

const NAV_ITEMS = [
  { id: 'kelebihan', label: 'Kelebihan' },
  { id: 'pakej', label: 'Pakej' },
  { id: 'kawasan', label: 'Kawasan' },
  { id: 'soalan-lazim', label: 'Soalan Lazim' },
];

export function Navbar({ selectedPackageName }: NavbarProps) {
  const [scrollProgress, setScrollProgress] = useState(0);
  const [activeSection, setActiveSection] = useState('');

  const quickWaUrl = buildWhatsAppUrl(
    `Salam RumaNgopi, saya nak tanya kekosongan tarikh dan maklumat lanjut untuk ${selectedPackageName}.`
  );

  useEffect(() => {
    let rafId = 0;

    const updateProgress = () => {
      rafId = 0;
      const scrollTop = window.scrollY;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const ratio = docHeight > 0 ? Math.min(1, Math.max(0, scrollTop / docHeight)) : 0;
      setScrollProgress(ratio);
    };

    const handleScroll = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(updateProgress);
      }
    };

    updateProgress();
    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('resize', handleScroll, { passive: true });
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', handleScroll);
    };
  }, []);

  useEffect(() => {
    const sections = NAV_ITEMS.map((item) => document.getElementById(item.id)).filter(
      (el): el is HTMLElement => Boolean(el)
    );
    if (sections.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible[0]?.target.id) {
          setActiveSection(visible[0].target.id);
        }
      },
      { rootMargin: '-25% 0px -55% 0px', threshold: [0.1, 0.35, 0.6] }
    );

    sections.forEach((sec) => observer.observe(sec));
    return () => observer.disconnect();
  }, []);

  return (
    <header className="sticky top-0 z-40 border-b border-rule/80 bg-canvas/95 safe-top backdrop-blur-sm">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-8 safe-x">
        <a
          href="#atas"
          className="inline-flex items-center gap-2.5 font-display text-xl font-semibold tracking-tight text-espresso-dark whitespace-nowrap shrink-0"
        >
          <span className="h-8 w-8 overflow-hidden rounded-full border border-rule bg-[#5C3E31] shrink-0">
            <img
              src={LOGO_IMAGE_PATH}
              alt=""
              referrerPolicy="no-referrer"
              className="h-full w-full scale-[1.37] object-cover object-center"
            />
          </span>
          <span>{CONTACT.brand}</span>
        </a>

        <nav
          aria-label="Navigasi utama"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-walnut"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = activeSection === item.id;
            return (
              <a
                key={item.id}
                href={`#${item.id}`}
                className={`transition-colors duration-150 hover:text-espresso-dark hover:underline underline-offset-4 whitespace-nowrap shrink-0 ${
                  isActive ? 'text-espresso-dark underline decoration-olive decoration-2' : ''
                }`}
              >
                {item.label}
              </a>
            );
          })}
        </nav>

        <div className="flex items-center shrink-0">
          <a
            href={quickWaUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="tap-press inline-flex min-h-[40px] items-center justify-center rounded-md bg-espresso px-4 py-2 text-xs sm:text-sm font-semibold text-white hover:bg-olive whitespace-nowrap shrink-0"
          >
            WhatsApp Kami
          </a>
        </div>
      </div>

      {/* Subtle scroll progress hairline */}
      <div
        aria-hidden="true"
        className="pointer-events-none h-[2px] w-full origin-left bg-olive/80 transition-transform duration-75"
        style={{ transform: `scaleX(${scrollProgress})` }}
      />
    </header>
  );
}
