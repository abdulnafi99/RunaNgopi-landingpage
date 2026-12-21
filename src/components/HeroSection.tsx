import { useState } from 'react';
import { ArrowDownRight, Expand } from 'lucide-react';
import { FLYER_IMAGE_PATH, FREE_TRANSPORT_AREAS } from '../data/rumangopi';
import { InteractiveLogo3D } from './InteractiveLogo3D';
import { Reveal } from './Reveal';

interface HeroSectionProps {
  onOpenPoster: () => void;
}

export function HeroSection({ onOpenPoster }: HeroSectionProps) {
  const [stageView, setStageView] = useState<'logo' | 'poster'>('logo');
  const [imageError, setImageError] = useState(false);

  return (
    <section id="atas" className="scroll-mt-20 border-b border-rule bg-canvas">
      <div className="mx-auto max-w-6xl safe-x pt-8 pb-12 sm:pt-14 sm:pb-16 lg:pt-16 lg:pb-20">
        <div className="grid items-stretch gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Left editorial proposition */}
          <div className="flex flex-col justify-center lg:col-span-7">
            <p className="text-sm font-medium text-olive">
              Servis Coffee Cart · Perak, Penang &amp; Kulim
            </p>

            <h1 className="mt-4 max-w-2xl text-[clamp(2.25rem,4.4vw,3.75rem)] leading-[1.08] font-semibold tracking-tight text-espresso-dark [text-wrap:balance]">
              Hidangkan kopi kafe di majlis anda, tanpa pening kepala.
            </h1>

            <p className="mt-5 max-w-[60ch] text-base leading-relaxed text-walnut sm:text-lg">
              RumaNgopi membawa booth kopi lengkap bersama 2 barista dan 3 jam servis penuh
              terus ke lokasi majlis anda. Tetamu seronok menikmati minuman segar, anda pula
              bebas melayan kenalan dan keluarga.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <a
                href="#tempah"
                className="tap-press inline-flex min-h-[44px] items-center justify-center rounded-md bg-espresso px-6 py-3 text-sm font-semibold text-white hover:bg-olive whitespace-nowrap shrink-0"
              >
                Semak Tarikh &amp; Tempah
              </a>
              <a
                href="#pakej"
                className="tap-press inline-flex min-h-[44px] items-center gap-1.5 px-2 py-3 text-sm font-semibold text-espresso-dark underline decoration-rule decoration-2 underline-offset-4 hover:decoration-espresso-dark whitespace-nowrap shrink-0"
              >
                <span>Lihat Senarai Pakej</span>
                <ArrowDownRight className="h-4 w-4" aria-hidden="true" />
              </a>
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-x-3 gap-y-1 border-t border-rule pt-6 text-xs sm:text-sm text-walnut">
              <span>Setup booth lengkap</span>
              <span aria-hidden="true">·</span>
              <span>2 barista bertugas</span>
              <span aria-hidden="true">·</span>
              <span>3 jam masa servis</span>
              <span aria-hidden="true">·</span>
              <span>
                Pengangkutan percuma untuk {FREE_TRANSPORT_AREAS.slice(0, 3).join(', ')} &amp; 2
                kawasan lain
              </span>
            </div>
          </div>

          {/* Right interactive 3D logo & poster stage */}
          <div className="flex flex-col lg:col-span-5">
            <div className="relative flex h-full flex-col justify-between overflow-hidden rounded-lg border border-rule bg-surface p-4 sm:p-5 transition-shadow duration-200 hover:shadow-md">
              {/* Interactive view switcher */}
              <div className="mb-3 flex items-center justify-between gap-3">
                <div
                  role="tablist"
                  aria-label="Paparan visual RumaNgopi"
                  className="inline-flex items-center rounded-md bg-oat p-1"
                >
                  <button
                    type="button"
                    role="tab"
                    aria-selected={stageView === 'logo'}
                    onClick={() => setStageView('logo')}
                    className={`tap-press min-h-[34px] rounded px-3 py-1 text-xs font-semibold whitespace-nowrap transition-colors ${
                      stageView === 'logo'
                        ? 'bg-surface text-espresso-dark shadow-xs'
                        : 'text-walnut hover:text-espresso-dark'
                    }`}
                  >
                    Logo 3D
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={stageView === 'poster'}
                    onClick={() => setStageView('poster')}
                    className={`tap-press min-h-[34px] rounded px-3 py-1 text-xs font-semibold whitespace-nowrap transition-colors ${
                      stageView === 'poster'
                        ? 'bg-surface text-espresso-dark shadow-xs'
                        : 'text-walnut hover:text-espresso-dark'
                    }`}
                  >
                    Poster Pakej
                  </button>
                </div>

                <button
                  type="button"
                  onClick={onOpenPoster}
                  className="tap-press inline-flex min-h-[34px] items-center gap-1.5 text-xs font-semibold text-espresso-dark hover:text-olive whitespace-nowrap shrink-0"
                >
                  <Expand className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Poster Penuh</span>
                </button>
              </div>

              {stageView === 'logo' ? (
                <div className="flex flex-1 items-center justify-center rounded-md bg-canvas/85 px-4 py-4">
                  <InteractiveLogo3D />
                </div>
              ) : (
                <button
                  type="button"
                  onClick={onOpenPoster}
                  aria-label="Besarkan poster rasmi pakej RumaNgopi"
                  className="group relative block w-full flex-1 overflow-hidden rounded-md bg-oat text-left"
                >
                  {imageError ? (
                    <div className="flex h-full min-h-[360px] flex-col items-center justify-center p-8 text-center">
                      <p className="font-display text-3xl font-semibold text-espresso-dark">
                        RumaNgopi
                      </p>
                      <p className="mt-2 text-sm text-walnut">
                        Basic 50 Pax RM137 · Standard 150 Pax RM431 · Premium 200 Pax RM700
                      </p>
                    </div>
                  ) : (
                    <img
                      src={FLYER_IMAGE_PATH}
                      alt="Poster pakej RumaNgopi: Basic 50 pax RM137, Standard 150 pax RM431, Premium 200 pax RM700"
                      referrerPolicy="no-referrer"
                      onError={() => setImageError(true)}
                      className="h-full max-h-[460px] w-full object-cover object-top transition-transform duration-300 ease-out group-hover:scale-[1.02] lg:max-h-none"
                    />
                  )}
                </button>
              )}

              <div className="mt-3 flex items-center justify-between gap-3 px-0.5 text-xs text-walnut">
                <span>
                  {stageView === 'logo'
                    ? 'Logo rasmi RumaNgopi · BY MRFYQ4H._'
                    : 'Poster rasmi pakej & menu minuman'}
                </span>
                <button
                  type="button"
                  onClick={() => setStageView(stageView === 'logo' ? 'poster' : 'logo')}
                  className="tap-press font-semibold text-olive underline underline-offset-4 hover:text-espresso-dark whitespace-nowrap shrink-0"
                >
                  {stageView === 'logo' ? 'Tengok Poster' : 'Tengok Logo 3D'}
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Full-width key facts strip */}
        <Reveal>
          <div className="mt-12 grid grid-cols-2 gap-y-6 border-t border-rule pt-8 sm:grid-cols-4 sm:gap-x-8">
            <div>
              <p className="font-display text-2xl font-semibold text-espresso-dark tabular-nums sm:text-3xl">
                RM137
              </p>
              <p className="mt-1 text-xs sm:text-sm text-walnut">
                Pakej permulaan untuk 50 pax
              </p>
            </div>
            <div>
              <p className="font-display text-2xl font-semibold text-espresso-dark tabular-nums sm:text-3xl">
                2 Barista
              </p>
              <p className="mt-1 text-xs sm:text-sm text-walnut">
                Layanan pantas sepanjang acara
              </p>
            </div>
            <div>
              <p className="font-display text-2xl font-semibold text-espresso-dark tabular-nums sm:text-3xl">
                3 Jam
              </p>
              <p className="mt-1 text-xs sm:text-sm text-walnut">
                Tempoh servis penuh di booth
              </p>
            </div>
            <div>
              <p className="font-display text-2xl font-semibold text-espresso-dark tabular-nums sm:text-3xl">
                RM0 Caj
              </p>
              <p className="mt-1 text-xs sm:text-sm text-walnut">
                Pengangkutan percuma 5 kawasan*
              </p>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
