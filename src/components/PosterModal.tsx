import { useEffect, useState } from 'react';
import { X, ZoomIn, ZoomOut } from 'lucide-react';
import { CONTACT, FLYER_IMAGE_PATH } from '../data/rumangopi';

interface PosterModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function PosterModal({ isOpen, onClose }: PosterModalProps) {
  const [zoomed, setZoomed] = useState(false);

  useEffect(() => {
    if (!isOpen) {
      setZoomed(false);
      return;
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-espresso-dark/80 backdrop-blur-xs"
      style={{
        paddingTop: 'max(1rem, env(safe-area-inset-top))',
        paddingRight: 'max(1rem, env(safe-area-inset-right))',
        paddingBottom: 'max(1rem, env(safe-area-inset-bottom))',
        paddingLeft: 'max(1rem, env(safe-area-inset-left))',
      }}
      role="dialog"
      aria-modal="true"
      aria-label="Poster rasmi pakej RumaNgopi"
      onClick={onClose}
    >
      <div
        className="relative max-h-[90dvh] w-full max-w-2xl overflow-auto rounded-lg bg-canvas p-3 sm:p-4"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sticky top-0 z-10 mb-3 flex items-center justify-between gap-3 rounded-md bg-canvas/95 px-1 py-1 backdrop-blur-sm">
          <span className="truncate text-sm font-semibold text-espresso-dark">
            Poster Rasmi Pakej {CONTACT.brand}
          </span>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setZoomed((prev) => !prev)}
              aria-label={zoomed ? 'Kecilkan poster' : 'Zum poster'}
              className="tap-press inline-flex h-10 w-10 items-center justify-center rounded-md border border-rule bg-surface text-espresso-dark hover:bg-oat"
            >
              {zoomed ? <ZoomOut className="h-4 w-4" /> : <ZoomIn className="h-4 w-4" />}
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Tutup paparan poster"
              className="tap-press inline-flex h-10 w-10 items-center justify-center rounded-md border border-rule bg-surface text-espresso-dark hover:bg-oat"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="overflow-auto rounded-md">
          <img
            src={FLYER_IMAGE_PATH}
            alt="Poster rasmi pakej RumaNgopi memaparkan pakej Basic RM137, Standard RM431 dan Premium RM700"
            referrerPolicy="no-referrer"
            onClick={() => setZoomed((prev) => !prev)}
            className={`h-auto cursor-zoom-in rounded-md object-contain transition-transform duration-200 ease-out origin-top-left ${
              zoomed ? 'w-[150%] max-w-none cursor-zoom-out' : 'w-full'
            }`}
          />
        </div>
      </div>
    </div>
  );
}
