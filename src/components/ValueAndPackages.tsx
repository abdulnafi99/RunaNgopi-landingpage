import { Check } from 'lucide-react';
import {
  CoffeePackage,
  EVENT_TYPES,
  INCLUDED_ITEMS,
  PACKAGES,
  VALUE_POINTS,
} from '../data/rumangopi';
import { CoffeeCart3D } from './CoffeeCart3D';
import { Reveal } from './Reveal';

interface ValueAndPackagesProps {
  selectedPackageId: CoffeePackage['id'];
  onSelectPackage: (pkgId: CoffeePackage['id']) => void;
}

export function ValueAndPackages({
  selectedPackageId,
  onSelectPackage,
}: ValueAndPackagesProps) {
  return (
    <>
      {/* Value Proposition — numbered editorial layout */}
      <section id="kelebihan" className="scroll-mt-20 border-b border-rule bg-surface">
        <div className="mx-auto max-w-6xl safe-x py-14 sm:py-20">
          <div className="grid gap-10 lg:grid-cols-12 lg:gap-12">
            <Reveal className="lg:col-span-5">
              <p className="text-sm font-medium text-olive">Kenapa Tuan Rumah Pilih Kami</p>
              <h2 className="mt-3 text-3xl font-semibold tracking-tight text-espresso-dark [text-wrap:balance] sm:text-4xl">
                Majlis terasa lebih tersusun bila sudut minuman diuruskan pakar.
              </h2>
              <p className="mt-4 max-w-[50ch] text-base leading-relaxed text-walnut">
                Ramai tetamu mengingati suasana santai dan secawan kopi yang sedap. RumaNgopi
                bantu anda hadiahkan pengalaman kafe sebenar di majlis anda — ringkas, kemas
                dan berbaloi.
              </p>

              <div className="mt-8 border-t border-rule pt-6">
                <p className="text-xs font-semibold text-espresso-dark">
                  Sesuai untuk pelbagai jenis majlis
                </p>
                <p className="mt-2 text-sm leading-relaxed text-walnut">
                  {EVENT_TYPES.join(' · ')}
                </p>
              </div>
            </Reveal>

            <div className="divide-y divide-rule lg:col-span-7">
              {VALUE_POINTS.map((item, idx) => (
                <Reveal key={item.number} delayMs={idx * 60}>
                  <div className="grid gap-2 py-6 first:pt-0 last:pb-0 sm:grid-cols-[3.5rem_1fr] sm:gap-6">
                    <span className="font-display text-lg font-semibold text-crema tabular-nums">
                      {item.number}
                    </span>
                    <div>
                      <h3 className="font-display text-xl font-semibold text-espresso-dark">
                        {item.title}
                      </h3>
                      <p className="mt-2 max-w-[60ch] text-sm leading-relaxed text-walnut sm:text-[15px]">
                        {item.description}
                      </p>
                    </div>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Packages Showcase */}
      <section id="pakej" className="scroll-mt-20 border-b border-rule bg-canvas">
        <div className="mx-auto max-w-6xl safe-x py-14 sm:py-20">
          <Reveal className="max-w-2xl">
            <p className="text-sm font-medium text-olive">Pilih Pakej Anda</p>
            <h2 className="mt-3 text-3xl font-semibold tracking-tight text-espresso-dark [text-wrap:balance] sm:text-4xl">
              Tiga pakej siap sedia mengikut jumlah tetamu anda.
            </h2>
            <p className="mt-3 text-base leading-relaxed text-walnut">
              Harga pakej adalah berdasarkan menu minuman yang dipilih. Klik mana-mana pakej
              untuk terus mengisi borang tempahan WhatsApp.
            </p>
          </Reveal>

          <div className="mt-10 grid items-stretch gap-6 lg:grid-cols-3">
            {PACKAGES.map((pkg, idx) => {
              const isBestSeller = Boolean(pkg.isBestSeller);
              const isSelected = selectedPackageId === pkg.id;

              return (
                <Reveal key={pkg.id} delayMs={idx * 80} className="flex">
                  <article
                    className={`flex w-full flex-col overflow-hidden rounded-lg border transition-[transform,border-color,box-shadow] duration-200 ease-out hover:-translate-y-1 hover:shadow-md ${
                      isBestSeller
                        ? 'border-espresso bg-espresso text-white'
                        : isSelected
                        ? 'border-olive bg-surface text-espresso-dark'
                        : 'border-rule bg-surface text-espresso-dark'
                    }`}
                  >
                    {/* Editorial top ribbon for Best Seller only */}
                    <div
                      className={`flex items-center justify-between border-b px-6 py-3 text-xs font-semibold ${
                        isBestSeller
                          ? 'border-white/15 bg-espresso-dark text-[#E6D5B8]'
                          : 'border-rule bg-oat/70 text-walnut'
                      }`}
                    >
                      <span>{pkg.name}</span>
                      {isBestSeller ? (
                        <span>Paling Laris (Best Seller)</span>
                      ) : (
                        <span className="tabular-nums">{pkg.pax} Pax</span>
                      )}
                    </div>

                    <div className="flex flex-1 flex-col p-6">
                      <div className="flex items-baseline justify-between gap-4">
                        <span
                          className={`text-sm font-medium tabular-nums ${
                            isBestSeller ? 'text-white/80' : 'text-walnut'
                          }`}
                        >
                          {pkg.pax} Pax
                        </span>
                        <span
                          className={`text-xs tabular-nums ${
                            isBestSeller ? 'text-white/75' : 'text-walnut'
                          }`}
                        >
                          RM{pkg.perCup} / cawan
                        </span>
                      </div>

                      <p
                        className={`mt-2 font-display text-4xl font-semibold tracking-tight tabular-nums ${
                          isBestSeller ? 'text-white' : 'text-espresso-dark'
                        }`}
                      >
                        RM{pkg.price}
                      </p>

                      <p
                        className={`mt-3 text-sm leading-relaxed ${
                          isBestSeller ? 'text-white/85' : 'text-walnut'
                        }`}
                      >
                        {pkg.summary}
                      </p>

                      <div
                        className={`my-6 border-t pt-5 ${
                          isBestSeller ? 'border-white/15' : 'border-rule'
                        }`}
                      >
                        <p
                          className={`text-xs font-semibold ${
                            isBestSeller ? 'text-[#E6D5B8]' : 'text-espresso-dark'
                          }`}
                        >
                          Pilihan menu minuman ({pkg.drinks.length} jenis)
                        </p>
                        <ul className="mt-3 space-y-2.5">
                          {pkg.drinks.map((drink) => (
                            <li
                              key={drink.name}
                              className="flex items-baseline justify-between gap-3 text-sm"
                            >
                              <span
                                className={`flex items-center gap-2 font-medium ${
                                  isBestSeller ? 'text-white' : 'text-espresso-dark'
                                }`}
                              >
                                <Check
                                  className={`h-4 w-4 shrink-0 ${
                                    isBestSeller ? 'text-[#E6D5B8]' : 'text-olive'
                                  }`}
                                  aria-hidden="true"
                                />
                                <span>{drink.name}</span>
                              </span>
                              <span
                                className={`text-xs whitespace-nowrap shrink-0 ${
                                  isBestSeller ? 'text-white/70' : 'text-walnut'
                                }`}
                              >
                                {drink.category}
                              </span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      <p
                        className={`mb-6 text-xs leading-relaxed ${
                          isBestSeller ? 'text-white/75' : 'text-walnut'
                        }`}
                      >
                        Sesuai untuk: {pkg.idealFor}.
                      </p>

                      <div className="mt-auto">
                        <button
                          type="button"
                          onClick={() => onSelectPackage(pkg.id)}
                          className={`tap-press min-h-[44px] w-full rounded-md px-4 py-3 text-sm font-semibold ${
                            isBestSeller
                              ? 'bg-surface text-espresso-dark hover:bg-oat'
                              : isSelected
                              ? 'bg-olive text-white hover:bg-espresso'
                              : 'bg-espresso text-white hover:bg-olive'
                          }`}
                        >
                          {isSelected ? `Dipilih · Tempah ${pkg.label}` : `Pilih ${pkg.label}`}
                        </button>
                      </div>
                    </div>
                  </article>
                </Reveal>
              );
            })}
          </div>

          {/* Note, Included Perks & Interactive 3D Booth Showcase */}
          <Reveal delayMs={120}>
            <div className="mt-10 rounded-lg border border-rule bg-surface p-6 sm:p-8">
              <div className="grid gap-8 lg:grid-cols-12 lg:items-stretch">
                <div className="flex flex-col justify-between lg:col-span-5">
                  <div>
                    <p className="font-display text-2xl font-semibold text-espresso-dark">
                      Setiap Pakej Termasuk
                    </p>
                    <p className="mt-2 text-sm leading-relaxed text-walnut">
                      Harga pakej adalah berdasarkan menu minuman yang dipilih. Tiada caj
                      tambahan untuk tiga kemudahan utama ini.
                    </p>
                  </div>

                  <div className="mt-6 divide-y divide-rule border-t border-rule">
                    {INCLUDED_ITEMS.map((item) => (
                      <div key={item.title} className="py-4 first:pt-4 last:pb-0">
                        <h3 className="text-sm font-semibold text-espresso-dark">
                          {item.title}
                        </h3>
                        <p className="mt-1 text-sm leading-relaxed text-walnut">
                          {item.detail}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="flex flex-col lg:col-span-7">
                  <CoffeeCart3D />
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </section>
    </>
  );
}
