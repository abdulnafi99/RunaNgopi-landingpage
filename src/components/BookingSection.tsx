import { FormEvent, useMemo, useState } from 'react';
import { Check, Copy, ExternalLink, MessageCircle } from 'lucide-react';
import {
  CONTACT,
  CoffeePackage,
  EVENT_TYPES,
  FREE_TRANSPORT_AREAS,
  PACKAGES,
  buildWhatsAppUrl,
} from '../data/rumangopi';
import { Reveal } from './Reveal';

interface BookingSectionProps {
  selectedPackageId: CoffeePackage['id'];
  onSelectPackageId: (id: CoffeePackage['id']) => void;
  location: string;
  onLocationChange: (value: string) => void;
}

interface FormErrors {
  name?: string;
  phone?: string;
  eventDate?: string;
  location?: string;
}

export function BookingSection({
  selectedPackageId,
  onSelectPackageId,
  location,
  onLocationChange,
}: BookingSectionProps) {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [eventDate, setEventDate] = useState('');
  const [eventType, setEventType] = useState(EVENT_TYPES[0]);
  const [notes, setNotes] = useState('');
  const [errors, setErrors] = useState<FormErrors>({});
  const [submittedMessage, setSubmittedMessage] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const selectedPackage = useMemo(
    () => PACKAGES.find((pkg) => pkg.id === selectedPackageId) ?? PACKAGES[1],
    [selectedPackageId]
  );

  const isFreeTransportLocation = useMemo(() => {
    const clean = location.trim().toLowerCase();
    if (!clean) return false;
    const freeKeywords = [
      ...FREE_TRANSPORT_AREAS.map((a) => a.toLowerCase()),
      'parit buntar',
      'bagan serai',
      'kuala kurau',
      'simpang',
      'changkat jering',
    ];
    return freeKeywords.some((keyword) => clean.includes(keyword));
  }, [location]);

  const draftMessage = useMemo(() => {
    const lines = [
      `Salam RumaNgopi, saya berminat untuk membuat tempahan booth kopi.`,
      ``,
      `Pakej Pilihan: ${selectedPackage.label} (${selectedPackage.pax} Pax — RM${selectedPackage.price})`,
      `Menu: ${selectedPackage.drinks.map((d) => d.name).join(', ')}`,
      `Nama: ${name.trim() || '-'}`,
      `No. Telefon: ${phone.trim() || '-'}`,
      `Jenis Majlis: ${eventType}`,
      `Tarikh Majlis: ${eventDate || '-'}`,
      `Lokasi: ${location.trim() || '-'}${
        location.trim() && isFreeTransportLocation ? ' (Kawasan Pengangkutan Percuma)' : ''
      }`,
    ];
    if (notes.trim()) {
      lines.push(`Nota Tambahan: ${notes.trim()}`);
    }
    lines.push(``, `Boleh bantu semak kekosongan tarikh ini? Terima kasih.`);
    return lines.join('\n');
  }, [selectedPackage, name, phone, eventType, eventDate, location, isFreeTransportLocation, notes]);

  const validate = (): FormErrors => {
    const nextErrors: FormErrors = {};
    if (!name.trim()) {
      nextErrors.name = 'Sila masukkan nama anda.';
    }
    const digitsOnly = phone.replace(/\D/g, '');
    if (!digitsOnly || digitsOnly.length < 9) {
      nextErrors.phone = 'Sila masukkan nombor telefon yang sah.';
    }
    if (!eventDate) {
      nextErrors.eventDate = 'Sila pilih tarikh majlis.';
    }
    if (!location.trim()) {
      nextErrors.location = 'Sila nyatakan lokasi atau kawasan majlis.';
    }
    return nextErrors;
  };

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    const validationErrors = validate();
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0) {
      return;
    }
    setSubmittedMessage(draftMessage);
    setCopied(false);
  };

  const handleCopy = async () => {
    if (!submittedMessage) return;
    try {
      await navigator.clipboard.writeText(submittedMessage);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2500);
    } catch {
      setCopied(false);
    }
  };

  const whatsappUrl = buildWhatsAppUrl(submittedMessage ?? draftMessage);

  return (
    <section id="tempah" className="scroll-mt-20 bg-espresso text-white">
      <div className="mx-auto max-w-6xl safe-x py-14 sm:py-20">
        <div className="grid gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Left summary column */}
          <Reveal className="flex flex-col justify-between lg:col-span-5">
            <div>
              <p className="text-sm font-medium text-[#E6D5B8]">
                Tempahan Pantas ke WhatsApp
              </p>
              <h2 className="mt-3 text-3xl font-semibold tracking-tight text-white [text-wrap:balance] sm:text-4xl">
                Kunci tarikh majlis anda sebelum slot penuh.
              </h2>
              <p className="mt-4 max-w-[46ch] text-sm leading-relaxed text-white/80 sm:text-base">
                Lengkapkan butiran ringkas ini dan sistem akan sediakan mesej tempahan kemas
                untuk terus dihantar ke WhatsApp rasmi RumaNgopi.
              </p>

              {/* Selected package summary */}
              <div className="mt-8 border-t border-white/15 pt-6">
                <p className="text-xs font-semibold text-[#E6D5B8]">
                  Ringkasan pilihan semasa
                </p>
                <div className="mt-3 flex items-baseline justify-between gap-4">
                  <span className="font-display text-2xl font-semibold text-white">
                    {selectedPackage.label}
                  </span>
                  <span className="font-display text-2xl font-semibold text-[#E6D5B8] tabular-nums">
                    RM{selectedPackage.price}
                  </span>
                </div>
                <p className="mt-1 text-sm text-white/80 tabular-nums">
                  {selectedPackage.pax} Pax · RM{selectedPackage.perCup} / cawan · 2 Barista ·
                  3 Jam Servis
                </p>
                <p className="mt-3 text-sm text-white/85">
                  Menu: {selectedPackage.drinks.map((d) => d.name).join(', ')}
                </p>
                <p className="mt-2 text-xs text-white/70">
                  Harga pakej adalah berdasarkan menu minuman yang dipilih.
                </p>
              </div>
            </div>

            <div className="mt-10 border-t border-white/15 pt-6 text-sm text-white/85">
              <p className="font-semibold text-white">Hubungi terus</p>
              <div className="mt-2 space-y-1.5">
                <a
                  href={`https://wa.me/${CONTACT.phoneRaw}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block w-fit underline decoration-white/30 underline-offset-4 transition-colors hover:text-[#E6D5B8]"
                >
                  WhatsApp / Telefon: {CONTACT.phoneDisplay}
                </a>
                <a
                  href={CONTACT.instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block w-fit underline decoration-white/30 underline-offset-4 transition-colors hover:text-[#E6D5B8]"
                >
                  Instagram / Threads: {CONTACT.socialHandle}
                </a>
              </div>
            </div>
          </Reveal>

          {/* Right booking form */}
          <Reveal delayMs={80} className="lg:col-span-7">
            <div className="rounded-lg bg-surface p-6 text-espresso-dark sm:p-8">
              {submittedMessage ? (
                <div>
                  <div className="flex items-center gap-2 text-olive">
                    <Check className="h-5 w-5" aria-hidden="true" />
                    <span className="text-sm font-semibold">
                      Mesej tempahan sedia untuk dihantar
                    </span>
                  </div>
                  <h3 className="mt-2 font-display text-2xl font-semibold text-espresso-dark">
                    Langkah terakhir: hantar ke WhatsApp {CONTACT.brand}
                  </h3>
                  <p className="mt-2 text-sm text-walnut">
                    Klik butang di bawah untuk membuka WhatsApp dengan semua maklumat pakej
                    anda telah diisi siap.
                  </p>

                  <pre className="mt-5 overflow-x-auto whitespace-pre-wrap rounded-md border border-rule bg-canvas p-4 font-sans text-sm leading-relaxed text-espresso-dark">
                    {submittedMessage}
                  </pre>

                  <div className="mt-6 flex flex-wrap gap-3">
                    <a
                      href={whatsappUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="tap-press inline-flex min-h-[48px] flex-1 items-center justify-center gap-2 rounded-md bg-olive px-5 py-3 text-sm font-semibold text-white hover:bg-espresso whitespace-nowrap"
                    >
                      <MessageCircle className="h-4 w-4" aria-hidden="true" />
                      <span>Buka WhatsApp Sekarang</span>
                      <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                    </a>
                    <button
                      type="button"
                      onClick={handleCopy}
                      className="tap-press inline-flex min-h-[48px] items-center justify-center gap-2 rounded-md border border-rule bg-canvas px-4 py-3 text-sm font-semibold text-espresso-dark hover:bg-oat whitespace-nowrap"
                    >
                      {copied ? (
                        <>
                          <Check className="h-4 w-4 text-olive" aria-hidden="true" />
                          <span>Disalin</span>
                        </>
                      ) : (
                        <>
                          <Copy className="h-4 w-4" aria-hidden="true" />
                          <span>Salin Mesej</span>
                        </>
                      )}
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => setSubmittedMessage(null)}
                    className="tap-press mt-5 text-sm font-medium text-walnut underline underline-offset-4 hover:text-espresso-dark"
                  >
                    Ubah butiran tempahan
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} noValidate className="space-y-5">
                  <div>
                    <label
                      htmlFor="pkg-select"
                      className="block text-sm font-semibold text-espresso-dark"
                    >
                      Pilihan Pakej
                    </label>
                    <select
                      id="pkg-select"
                      value={selectedPackageId}
                      onChange={(e) =>
                        onSelectPackageId(e.target.value as CoffeePackage['id'])
                      }
                      className="mt-1.5 min-h-[44px] w-full rounded-md border border-rule bg-canvas px-3.5 py-2.5 text-base sm:text-sm font-medium text-espresso-dark transition-colors focus:border-olive focus:outline-none"
                    >
                      {PACKAGES.map((pkg) => (
                        <option key={pkg.id} value={pkg.id}>
                          {pkg.label} — {pkg.pax} Pax · RM{pkg.price}
                          {pkg.isBestSeller ? ' (Best Seller)' : ''}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="grid gap-5 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="booking-name"
                        className="block text-sm font-semibold text-espresso-dark"
                      >
                        Nama Anda
                      </label>
                      <input
                        id="booking-name"
                        type="text"
                        autoComplete="name"
                        value={name}
                        onChange={(e) => {
                          setName(e.target.value);
                          if (errors.name) setErrors((prev) => ({ ...prev, name: undefined }));
                        }}
                        placeholder="Contoh: Syafiqah"
                        className="mt-1.5 min-h-[44px] w-full rounded-md border border-rule bg-canvas px-3.5 py-2.5 text-base sm:text-sm text-espresso-dark placeholder:text-walnut/70 transition-colors focus:border-olive focus:outline-none"
                      />
                      {errors.name && (
                        <p className="mt-1 text-xs font-medium text-red-700">{errors.name}</p>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="booking-phone"
                        className="block text-sm font-semibold text-espresso-dark"
                      >
                        No. Telefon / WhatsApp
                      </label>
                      <input
                        id="booking-phone"
                        type="tel"
                        inputMode="tel"
                        autoComplete="tel"
                        value={phone}
                        onChange={(e) => {
                          setPhone(e.target.value);
                          if (errors.phone)
                            setErrors((prev) => ({ ...prev, phone: undefined }));
                        }}
                        placeholder="Contoh: 0123456789"
                        className="mt-1.5 min-h-[44px] w-full rounded-md border border-rule bg-canvas px-3.5 py-2.5 text-base sm:text-sm text-espresso-dark placeholder:text-walnut/70 transition-colors focus:border-olive focus:outline-none tabular-nums"
                      />
                      {errors.phone && (
                        <p className="mt-1 text-xs font-medium text-red-700">{errors.phone}</p>
                      )}
                    </div>
                  </div>

                  <div className="grid gap-5 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="booking-date"
                        className="block text-sm font-semibold text-espresso-dark"
                      >
                        Tarikh Majlis
                      </label>
                      <input
                        id="booking-date"
                        type="date"
                        value={eventDate}
                        onChange={(e) => {
                          setEventDate(e.target.value);
                          if (errors.eventDate)
                            setErrors((prev) => ({ ...prev, eventDate: undefined }));
                        }}
                        className="mt-1.5 min-h-[44px] w-full rounded-md border border-rule bg-canvas px-3.5 py-2.5 text-base sm:text-sm text-espresso-dark transition-colors focus:border-olive focus:outline-none tabular-nums"
                      />
                      {errors.eventDate && (
                        <p className="mt-1 text-xs font-medium text-red-700">
                          {errors.eventDate}
                        </p>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="booking-type"
                        className="block text-sm font-semibold text-espresso-dark"
                      >
                        Jenis Majlis
                      </label>
                      <select
                        id="booking-type"
                        value={eventType}
                        onChange={(e) => setEventType(e.target.value)}
                        className="mt-1.5 min-h-[44px] w-full rounded-md border border-rule bg-canvas px-3.5 py-2.5 text-base sm:text-sm text-espresso-dark transition-colors focus:border-olive focus:outline-none"
                      >
                        {EVENT_TYPES.map((type) => (
                          <option key={type} value={type}>
                            {type}
                          </option>
                        ))}
                        <option value="Lain-lain">Lain-lain</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="booking-location"
                      className="block text-sm font-semibold text-espresso-dark"
                    >
                      Lokasi / Kawasan Majlis
                    </label>
                    <input
                      id="booking-location"
                      type="text"
                      value={location}
                      onChange={(e) => {
                        onLocationChange(e.target.value);
                        if (errors.location)
                          setErrors((prev) => ({ ...prev, location: undefined }));
                      }}
                      placeholder="Contoh: Taiping, Kamunting, Kulim, Butterworth..."
                      className="mt-1.5 min-h-[44px] w-full rounded-md border border-rule bg-canvas px-3.5 py-2.5 text-base sm:text-sm text-espresso-dark placeholder:text-walnut/70 transition-colors focus:border-olive focus:outline-none"
                    />
                    {errors.location && (
                      <p className="mt-1 text-xs font-medium text-red-700">
                        {errors.location}
                      </p>
                    )}
                    {!errors.location && location.trim() && (
                      <p
                        className={`mt-1.5 text-xs font-medium ${
                          isFreeTransportLocation ? 'text-olive' : 'text-walnut'
                        }`}
                      >
                        {isFreeTransportLocation
                          ? 'Kawasan ini layak caj pengangkutan percuma (RM0).'
                          : 'Caj pengangkutan bagi lokasi ini akan disahkan melalui WhatsApp.'}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="booking-notes"
                      className="block text-sm font-semibold text-espresso-dark"
                    >
                      Nota Tambahan (Pilihan)
                    </label>
                    <textarea
                      id="booking-notes"
                      rows={2}
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      placeholder="Contoh: waktu mula servis atau cadangan menu lain..."
                      className="mt-1.5 w-full rounded-md border border-rule bg-canvas px-3.5 py-2.5 text-base sm:text-sm text-espresso-dark placeholder:text-walnut/70 transition-colors focus:border-olive focus:outline-none"
                    />
                  </div>

                  <button
                    type="submit"
                    className="tap-press inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-md bg-espresso px-6 py-3 text-sm font-semibold text-white hover:bg-olive"
                  >
                    <MessageCircle className="h-4 w-4" aria-hidden="true" />
                    <span>Sediakan Mesej Tempahan WhatsApp</span>
                  </button>
                </form>
              )}
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
