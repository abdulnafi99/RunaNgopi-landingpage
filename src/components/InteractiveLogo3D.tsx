import { PointerEvent as ReactPointerEvent, useCallback, useEffect, useRef, useState } from 'react';
import { RotateCw } from 'lucide-react';
import { CONTACT, LOGO_IMAGE_PATH } from '../data/rumangopi';

const EXTRUSION_LAYERS = [-12, -10, -8, -6, -4, -2];

export function InteractiveLogo3D() {
  const stageRef = useRef<HTMLDivElement>(null);
  const draggingRef = useRef(false);
  const movedDistanceRef = useRef(0);
  const startPointerRef = useRef({ x: 0, y: 0 });
  const startRotRef = useRef({ x: 0, y: 0 });

  const [rot, setRot] = useState({ x: 6, y: -10 });
  const [isFlipped, setIsFlipped] = useState(false);
  const [isInteracting, setIsInteracting] = useState(false);
  const [glare, setGlare] = useState({ x: 35, y: 28, opacity: 0.22 });
  const [logoError, setLogoError] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(mq.matches);
    const handler = (event: MediaQueryListEvent) => setReducedMotion(event.matches);
    mq.addEventListener('change', handler);
    return () => mq.removeEventListener('change', handler);
  }, []);

  const updateGlareFromClient = useCallback((clientX: number, clientY: number) => {
    const el = stageRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const px = Math.min(100, Math.max(0, ((clientX - rect.left) / rect.width) * 100));
    const py = Math.min(100, Math.max(0, ((clientY - rect.top) / rect.height) * 100));
    setGlare({ x: px, y: py, opacity: 0.34 });
  }, []);

  const handlePointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    e.currentTarget.setPointerCapture(e.pointerId);
    draggingRef.current = true;
    movedDistanceRef.current = 0;
    startPointerRef.current = { x: e.clientX, y: e.clientY };
    startRotRef.current = { x: rot.x, y: rot.y };
    setIsInteracting(true);
    updateGlareFromClient(e.clientX, e.clientY);
  };

  const handlePointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    updateGlareFromClient(e.clientX, e.clientY);

    if (draggingRef.current) {
      const dx = e.clientX - startPointerRef.current.x;
      const dy = e.clientY - startPointerRef.current.y;
      movedDistanceRef.current = Math.hypot(dx, dy);
      const nextY = startRotRef.current.y + dx * 0.45;
      const nextX = Math.max(-42, Math.min(42, startRotRef.current.x - dy * 0.35));
      setRot({ x: nextX, y: nextY });
      return;
    }

    if (e.pointerType !== 'mouse') return;
    const el = stageRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    const baseY = isFlipped ? 180 : 0;
    setRot({
      x: -ny * 28,
      y: baseY + nx * 32,
    });
  };

  const handlePointerUp = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (draggingRef.current && e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    const wasTap = movedDistanceRef.current < 8;
    draggingRef.current = false;
    setIsInteracting(false);

    if (wasTap) {
      const nextFlipped = !isFlipped;
      setIsFlipped(nextFlipped);
      setRot({ x: 0, y: nextFlipped ? 180 : 0 });
    } else {
      // Snap cleanly to front or back depending on angle
      const normalized = ((rot.y % 360) + 360) % 360;
      const facingBack = normalized > 90 && normalized < 270;
      setIsFlipped(facingBack);
      setRot({ x: 0, y: facingBack ? 180 : 0 });
    }
    setGlare((prev) => ({ ...prev, opacity: 0.18 }));
  };

  const handlePointerLeave = () => {
    if (draggingRef.current) return;
    setIsInteracting(false);
    setRot({ x: isFlipped ? 0 : 6, y: isFlipped ? 180 : -10 });
    setGlare({ x: 35, y: 28, opacity: 0.18 });
  };

  const handleFlipButton = () => {
    const nextFlipped = !isFlipped;
    setIsFlipped(nextFlipped);
    setRot({ x: 0, y: nextFlipped ? 180 : 0 });
  };

  const handleSpinPulse = () => {
    const targetY = isFlipped ? 180 + 360 : 360;
    setIsInteracting(false);
    setRot({ x: 4, y: targetY });
    window.setTimeout(() => {
      setIsInteracting(true);
      setRot({ x: isFlipped ? 0 : 6, y: isFlipped ? 180 : -10 });
      window.requestAnimationFrame(() => setIsInteracting(false));
    }, 680);
  };

  const shadowX = Math.max(-18, Math.min(18, -Math.sin((rot.y * Math.PI) / 180) * 16));
  const shadowY = 18 + Math.max(-6, Math.min(10, Math.sin((rot.x * Math.PI) / 180) * 10));

  return (
    <div className="relative flex w-full flex-col items-center justify-center py-6 sm:py-8 select-none">
      {/* 3D Perspective Stage */}
      <div
        ref={stageRef}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        onPointerLeave={handlePointerLeave}
        role="button"
        tabIndex={0}
        aria-label="Logo 3D interaktif RumaNgopi. Ketik atau seret untuk memusing."
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            handleFlipButton();
          }
        }}
        className="logo3d-stage relative flex h-[240px] w-[240px] cursor-grab items-center justify-center touch-none active:cursor-grabbing sm:h-[290px] sm:w-[290px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-olive focus-visible:ring-offset-4 focus-visible:rounded-full"
      >
        {/* Dynamic ground shadow reacting to 3D tilt */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute bottom-1 h-8 w-[72%] rounded-full bg-espresso-dark/25 blur-xl"
          style={{
            transform: `translate3d(${shadowX}px, ${shadowY * 0.3}px, 0) scaleX(${
              0.85 + Math.abs(Math.cos((rot.y * Math.PI) / 180)) * 0.2
            })`,
            transition: isInteracting
              ? 'none'
              : 'transform 500ms cubic-bezier(0.16, 1, 0.3, 1)',
          }}
        />

        {/* Subtle idle float wrapper */}
        <div
          className={`relative h-full w-full ${
            !isInteracting && !reducedMotion ? 'logo3d-float' : ''
          }`}
          style={{ transformStyle: 'preserve-3d' }}
        >
          {/* Rotating 3D medallion assembly */}
          <div
            className="relative h-full w-full rounded-full"
            style={{
              transformStyle: 'preserve-3d',
              transform: `rotateX(${rot.x}deg) rotateY(${rot.y}deg)`,
              transition: isInteracting
                ? 'none'
                : 'transform 650ms cubic-bezier(0.16, 1, 0.3, 1)',
            }}
          >
            {/* Outer orbital decorative depth ring */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -inset-3 rounded-full border border-crema/35"
              style={{ transform: 'translateZ(14px)' }}
            />

            {/* Extruded metallic/espresso thickness layers */}
            {EXTRUSION_LAYERS.map((z) => (
              <div
                key={z}
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 rounded-full border border-[#8C6A52]/40 bg-[#432B1F]"
                style={{ transform: `translateZ(${z}px)` }}
              />
            ))}

            {/* FRONT FACE: Exact RumaNgopi logo image cleanly framed in circle */}
            <div
              className="absolute inset-0 overflow-hidden rounded-full border-2 border-[#CBB599]/70 bg-[#5C3E31]"
              style={{
                backfaceVisibility: 'hidden',
                WebkitBackfaceVisibility: 'hidden',
                transform: 'translateZ(1px)',
              }}
            >
              {logoError ? (
                <div className="flex h-full w-full flex-col items-center justify-center p-6 text-center text-white">
                  <p className="font-display text-2xl font-semibold">{CONTACT.brand}</p>
                  <p className="mt-1 text-xs text-white/75">{CONTACT.phoneDisplay}</p>
                </div>
              ) : (
                <img
                  src={LOGO_IMAGE_PATH}
                  alt="Logo rasmi RumaNgopi by MRFYQ4H._"
                  draggable={false}
                  referrerPolicy="no-referrer"
                  onError={() => setLogoError(true)}
                  className="pointer-events-none h-full w-full scale-[1.37] object-cover object-center"
                />
              )}

              {/* Specular dynamic light sheen tracking pointer / touch */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 rounded-full"
                style={{
                  background: `radial-gradient(circle at ${glare.x}% ${glare.y}%, rgba(255,248,236,${glare.opacity}) 0%, rgba(255,248,236,0.06) 38%, rgba(30,20,14,0.18) 100%)`,
                  mixBlendMode: 'soft-light',
                }}
              />
            </div>

            {/* BACK FACE: Quick conversion info revealed on 3D flip */}
            <div
              className="absolute inset-0 flex flex-col items-center justify-center rounded-full border-2 border-[#CBB599]/75 bg-espresso p-6 text-center text-white"
              style={{
                backfaceVisibility: 'hidden',
                WebkitBackfaceVisibility: 'hidden',
                transform: 'rotateY(180deg) translateZ(13px)',
              }}
            >
              <p className="text-[11px] font-semibold tracking-wider text-[#E6D5B8]">
                {CONTACT.socialHandle}
              </p>
              <p className="mt-1 font-display text-2xl font-semibold text-white">
                {CONTACT.brand}
              </p>
              <div className="my-3 h-px w-14 bg-white/20" aria-hidden="true" />
              <p className="text-xs leading-relaxed text-white/85">
                Setup Booth · 2 Barista
                <br />3 Jam Servis Penuh
              </p>
              <p className="mt-2 font-display text-lg font-semibold text-[#E6D5B8] tabular-nums">
                RM143 — RM700
              </p>
              <p className="mt-1 text-xs font-medium text-white/80 tabular-nums">
                {CONTACT.phoneDisplay}
              </p>
              <span className="mt-3 text-[11px] font-semibold text-[#E6D5B8] underline underline-offset-4">
                Ketik lagi untuk kembali
              </span>

              {/* Subtle sheen on back face */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 rounded-full"
                style={{
                  background: `radial-gradient(circle at ${100 - glare.x}% ${glare.y}%, rgba(255,248,236,0.2) 0%, rgba(255,248,236,0) 60%)`,
                }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Quiet interactive controls */}
      <div className="mt-5 flex items-center gap-4 text-xs text-walnut">
        <span>Sentuh, seret atau ketik logo</span>
        <span aria-hidden="true" className="text-rule">
          ·
        </span>
        <button
          type="button"
          onClick={handleSpinPulse}
          className="tap-press inline-flex min-h-[32px] items-center gap-1 font-semibold text-espresso-dark hover:text-olive whitespace-nowrap"
        >
          <RotateCw className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Pusing 360°</span>
        </button>
      </div>
    </div>
  );
}
