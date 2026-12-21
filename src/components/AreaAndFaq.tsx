import { useMemo, useState } from 'react';
import { ChevronDown, MapPin, Search } from 'lucide-react';
import {
  COVER_AREAS,
  FAQS,
  FREE_TRANSPORT_AREAS,
  KNOWN_LOCATIONS,
} from '../data/rumangopi';
import { Reveal } from './Reveal';

interface AreaAndFaqProps {
  onPickLocation: (locationName: string) => void;
}

export function AreaAndFaq({ onPickLocation }: AreaAndFaqProps) {
  const [query, setQuery] = useState('');
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);

  const normalizedQuery = query.trim().toLowerCase();

  const matchingLocations = useMemo(() => {
    if (!normalizedQuery) return [];
    return KNOWN_LOCATIONS.filter(
      (loc) =>
        loc.name.toLowerCase().includes(normalizedQuery) ||
        loc.region.toLowerCase().includes(normalizedQuery)
    );
  }, [normalizedQuery]);

  const directFreeMatch = matchingLocations.some((l) => l.isFree);

  return (
    <>
      {/* Coverage & Free Transport Checker */}
      <section id="kawasan" className="scroll-mt-20 border-b border-rule bg-surface">
        <div className="mx-auto max-w-6xl safe-x py-14 sm:py-20">
          <div className="grid gap-10 lg:grid-cols-12 lg:gap-12">
            <Reveal className="lg:col-span-5">
              <p className="text-sm font-medium text-olive">Liputan &amp; Pengangkutan</p>
              <h2 className="mt-3 text-3xl font-semibold tracking-tight text-espresso-dark [text-wrap:balance] sm:text-4xl">
                Semak jika lokasi majlis anda layak penghantaran percuma.
              </h2>
              <p className="mt-4 text-base leading-relaxed text-walnut">
                Caj pengangkutan percuma disediakan khas untuk 5 kawasan utama sekitar Perak
                Utara. Untuk lokasi lain di Perak, Penang dan Kulim, kami tetap boleh hadir
                ke majlis anda.
              </p>

              {/* Interactive Location Search */}
              <div className="mt-7">
                <label
                  htmlFor="location-search"
                  className="block text-sm font-semibold text-espresso-dark"
                >
                  Cari atau taip lokasi majlis anda
                </label>
                <div className="relative mt-2">
                  <Search
                    className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-walnut"
                    aria-hidden="true"
                  />
                  <input
                    id="location-search"
                    type="text"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Contoh: Taiping, Kulim, Butterworth..."
                    className="min-h-[44px] w-full rounded-md border border-rule bg-canvas py-2.5 pr-4 pl-10 text-base sm:text-sm text-espresso-dark placeholder:text-walnut/70 transition-colors focus:border-olive focus:outline-none"
                  />
                </div>

                {normalizedQuery && (
                  <div className="mt-3 rounded-md border border-rule bg-canvas p-4 text-sm transition-opacity duration-200">
                    {matchingLocations.length > 0 ? (
                      <div>
                        <p
                          className={`font-semibold ${
                            directFreeMatch ? 'text-olive' : 'text-espresso-dark'
                          }`}
                        >
                          {directFreeMatch
                            ? 'Layak Caj Pengangkutan Percuma (RM0)'
                            : 'Dalam Kawasan Liputan Kami'}
                        </p>
                        <div className="mt-2.5 space-y-2">
                          {matchingLocations.slice(0, 4).map((loc) => (
                            <div
                              key={loc.name}
                              className="flex items-center justify-between gap-3 border-t border-rule/70 pt-2 first:border-t-0 first:pt-0"
                            >
                              <div>
                                <span className="font-medium text-espresso-dark">
                                  {loc.name}
                                </span>
                                <span className="ml-2 text-xs text-walnut">
                                  {loc.region} · {loc.isFree ? 'Percuma' : 'Caj disahkan WA'}
                                </span>
                              </div>
                              <button
                                type="button"
                                onClick={() => onPickLocation(loc.name)}
                                className="tap-press min-h-[36px] text-xs font-semibold text-olive underline underline-offset-4 hover:text-espresso-dark whitespace-nowrap shrink-0"
                              >
                                Guna Lokasi
                              </button>
                            </div>
                          ))}
                        </div>
                      </div>
                    ) : (
                      <div className="flex items-center justify-between gap-3">
                        <p className="text-walnut">
                          Lokasi <span className="font-semibold text-espresso-dark">{query}</span>{' '}
                          belum tersenarai. Hubungi kami untuk semak liputan &amp; caj.
                        </p>
                        <button
                          type="button"
                          onClick={() => onPickLocation(query.trim())}
                          className="tap-press min-h-[36px] text-xs font-semibold text-olive underline underline-offset-4 hover:text-espresso-dark whitespace-nowrap shrink-0"
                        >
                          Isi di Borang
                        </button>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </Reveal>

            <Reveal delayMs={80} className="flex flex-col justify-center lg:col-span-7">
              <div className="divide-y divide-rule rounded-lg border border-rule bg-canvas">
                {/* Free transport row */}
                <div className="p-6 sm:p-8">
                  <div className="flex items-center justify-between gap-4">
                    <h3 className="font-display text-xl font-semibold text-espresso-dark">
                      Free Transportation Fee
                    </h3>
                    <span className="text-sm font-semibold text-olive tabular-nums">
                      RM0 Caj
                    </span>
                  </div>
                  <p className="mt-2 text-sm text-walnut">
                    Klik mana-mana kawasan di bawah untuk terus masukkan ke borang tempahan:
                  </p>
                  <div className="mt-5 flex flex-wrap gap-2.5">
                    {FREE_TRANSPORT_AREAS.map((area) => (
                      <button
                        key={area}
                        type="button"
                        onClick={() => {
                          setQuery(area);
                          onPickLocation(area);
                        }}
                        className="tap-press inline-flex min-h-[44px] items-center gap-1.5 rounded-md border border-olive/35 bg-olive-soft px-4 py-2 text-sm font-medium text-olive hover:bg-olive hover:text-white"
                      >
                        <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>{area}</span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Cover area row */}
                <div className="p-6 sm:p-8">
                  <div className="flex items-center justify-between gap-4">
                    <h3 className="font-display text-xl font-semibold text-espresso-dark">
                      Cover Area
                    </h3>
                    <span className="text-sm font-medium text-walnut">
                      Caj ikut jarak
                    </span>
                  </div>
                  <p className="mt-2 text-sm text-walnut">
                    Selain kawasan percuma di atas, kami menerima tempahan majlis di seluruh
                    kawasan utama berikut:
                  </p>
                  <div className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-2 text-lg font-display font-semibold text-espresso-dark">
                    {COVER_AREAS.map((area, idx) => (
                      <span key={area} className="inline-flex items-center gap-6">
                        <button
                          type="button"
                          onClick={() => {
                            setQuery(area);
                            onPickLocation(area);
                          }}
                          className="tap-press min-h-[40px] underline decoration-rule decoration-2 underline-offset-4 hover:text-olive hover:decoration-olive"
                        >
                          {area}
                        </button>
                        {idx < COVER_AREAS.length - 1 && (
                          <span aria-hidden="true" className="text-rule">
                            ·
                          </span>
                        )}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section id="soalan-lazim" className="scroll-mt-20 border-b border-rule bg-canvas">
        <div className="mx-auto max-w-4xl safe-x py-14 sm:py-20">
          <Reveal className="max-w-xl">
            <p className="text-sm font-medium text-olive">Soalan Lazim</p>
            <h2 className="mt-3 text-3xl font-semibold tracking-tight text-espresso-dark [text-wrap:balance] sm:text-4xl">
              Perkara penting sebelum anda kunci tarikh majlis.
            </h2>
          </Reveal>

          <Reveal delayMs={60}>
            <div className="mt-10 divide-y divide-rule border-y border-rule">
              {FAQS.map((faq, index) => {
                const isOpen = openFaqIndex === index;
                return (
                  <div key={faq.question}>
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      onClick={() => setOpenFaqIndex(isOpen ? null : index)}
                      className="flex min-h-[56px] w-full items-center justify-between gap-4 py-4 text-left transition-colors hover:text-olive"
                    >
                      <span className="text-base font-semibold text-espresso-dark">
                        {faq.question}
                      </span>
                      <ChevronDown
                        className={`h-4 w-4 shrink-0 text-walnut transition-transform duration-250 ease-out ${
                          isOpen ? 'rotate-180 text-olive' : ''
                        }`}
                        aria-hidden="true"
                      />
                    </button>
                    <div className="accordion-panel" data-open={isOpen}>
                      <div className="accordion-inner">
                        <div className="pb-5 pr-8 text-sm leading-relaxed text-walnut sm:text-[15px]">
                          {faq.answer}
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </Reveal>
        </div>
      </section>
    </>
  );
}
