import * as THREE from 'three';

/**
 * Generates a high-resolution procedural painted-wood satin roughness map
 * so the white booth panels feel tactile rather than flat plastic.
 */
export function createWoodRoughnessMap(maxAnisotropy: number): THREE.CanvasTexture {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    ctx.fillStyle = '#929292'; // base roughness ~0.57
    ctx.fillRect(0, 0, size, size);

    // Subtle vertical brush/wood grain variation
    for (let i = 0; i < 600; i++) {
      const x = (i * 17.3) % size;
      const w = 1 + ((i * 7) % 3);
      const tone = 138 + ((i * 29) % 28);
      ctx.fillStyle = `rgb(${tone},${tone},${tone})`;
      ctx.globalAlpha = 0.16;
      ctx.fillRect(x, 0, w, size);
    }

    // Soft micro-speckle for matte satin finish
    ctx.globalAlpha = 0.08;
    for (let i = 0; i < 1400; i++) {
      const x = (i * 73.7) % size;
      const y = (i * 131.3) % size;
      const tone = i % 2 === 0 ? 175 : 118;
      ctx.fillStyle = `rgb(${tone},${tone},${tone})`;
      ctx.fillRect(x, y, 2, 2);
    }
    ctx.globalAlpha = 1;
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(1.5, 1.5);
  texture.anisotropy = Math.min(maxAnisotropy, 8);
  texture.needsUpdate = true;
  return texture;
}

/**
 * Generates the soft contact shadow placed directly under the booth feet.
 */
export function createContactShadowTexture(): THREE.CanvasTexture {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    ctx.clearRect(0, 0, size, size);

    // Wide soft ambient ground shadow
    const outer = ctx.createRadialGradient(
      size / 2,
      size / 2,
      size * 0.08,
      size / 2,
      size / 2,
      size * 0.46
    );
    outer.addColorStop(0, 'rgba(30, 20, 14, 0.34)');
    outer.addColorStop(0.5, 'rgba(30, 20, 14, 0.16)');
    outer.addColorStop(1, 'rgba(30, 20, 14, 0)');
    ctx.fillStyle = outer;
    ctx.fillRect(0, 0, size, size);

    // Slightly darker spots under left & right standing side panels
    const drawFootAO = (cx: number, cy: number, rx: number, ry: number) => {
      ctx.save();
      ctx.translate(cx, cy);
      ctx.scale(1, ry / rx);
      const grad = ctx.createRadialGradient(0, 0, 2, 0, 0, rx);
      grad.addColorStop(0, 'rgba(20, 14, 10, 0.45)');
      grad.addColorStop(1, 'rgba(20, 14, 10, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(0, 0, rx, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    };

    drawFootAO(size * 0.25, size * 0.5, size * 0.12, size * 0.26);
    drawFootAO(size * 0.75, size * 0.5, size * 0.12, size * 0.26);
    drawFootAO(size * 0.5, size * 0.62, size * 0.28, size * 0.09);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.needsUpdate = true;
  return texture;
}

/**
 * Generates the exact high-resolution front booth decal inspired by the user's real photo:
 * adorable barista cat pouring latte art + "Ruma ngopi" + curved "by mrfyq4h._" + "SINCE 2026".
 */
export function createFrontDecalTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const width = 1024;
  const height = 1024;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    ctx.clearRect(0, 0, width, height);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    const ink = '#1F1B18';
    const white = '#F7F6F3';

    // === 1. CUTE BARISTA CAT (top-right behind "Ruma") ===
    ctx.save();
    ctx.translate(610, 390);
    ctx.scale(1.06, 1.06);

    // Tail curling up on the right
    ctx.strokeStyle = ink;
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.moveTo(85, 165);
    ctx.bezierCurveTo(155, 145, 175, 70, 145, 42);
    ctx.bezierCurveTo(126, 25, 108, 45, 122, 66);
    ctx.bezierCurveTo(136, 86, 118, 122, 74, 134);
    ctx.stroke();

    // Cat head & ears filled slightly warmer off-white so it stands cleanly
    ctx.fillStyle = white;
    ctx.strokeStyle = ink;
    ctx.lineWidth = 10.5;
    ctx.beginPath();
    // Start left cheek -> left ear -> top -> right ear -> right cheek
    ctx.moveTo(-110, 26);
    ctx.bezierCurveTo(-115, -35, -108, -90, -102, -112);
    ctx.bezierCurveTo(-96, -135, -72, -134, -46, -102);
    ctx.quadraticCurveTo(0, -120, 48, -104);
    ctx.bezierCurveTo(72, -136, 98, -134, 104, -106);
    ctx.bezierCurveTo(114, -72, 118, -25, 110, 28);
    ctx.bezierCurveTo(96, 86, -94, 88, -110, 26);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Inner ear ticks
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(-84, -92);
    ctx.quadraticCurveTo(-76, -104, -66, -88);
    ctx.moveTo(64, -90);
    ctx.quadraticCurveTo(74, -106, 84, -90);
    ctx.stroke();

    // Barista eyes & tiny muzzle
    ctx.fillStyle = ink;
    ctx.beginPath();
    ctx.arc(-42, -18, 9, 0, Math.PI * 2);
    ctx.arc(38, -20, 9, 0, Math.PI * 2);
    ctx.fill();

    // Whiskers
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(-88, -6);
    ctx.lineTo(-124, -10);
    ctx.moveTo(-86, 8);
    ctx.lineTo(-122, 12);
    ctx.moveTo(86, -8);
    ctx.lineTo(122, -12);
    ctx.moveTo(84, 6);
    ctx.lineTo(120, 10);
    ctx.stroke();

    // Tiny cute 'w' mouth / nose
    ctx.lineWidth = 6.5;
    ctx.beginPath();
    ctx.moveTo(-14, -2);
    ctx.lineTo(-2, -10);
    ctx.lineTo(10, -2);
    ctx.moveTo(-2, -10);
    ctx.lineTo(-2, 4);
    ctx.moveTo(-22, 12);
    ctx.quadraticCurveTo(-11, 20, -2, 6);
    ctx.quadraticCurveTo(7, 20, 18, 12);
    ctx.stroke();

    // Cat torso / barista apron
    ctx.fillStyle = white;
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.moveTo(-78, 70);
    ctx.lineTo(-92, 185);
    ctx.lineTo(88, 185);
    ctx.lineTo(76, 70);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Apron pocket & neck tie
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.moveTo(-36, 76);
    ctx.lineTo(-36, 128);
    ctx.lineTo(36, 128);
    ctx.lineTo(36, 76);
    ctx.stroke();
    // Apron pocket line
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.roundRect(-22, 92, 44, 24, 6);
    ctx.stroke();

    // Left arm holding milk pitcher pouring into cup
    ctx.fillStyle = white;
    ctx.lineWidth = 9.5;
    ctx.beginPath();
    ctx.moveTo(-74, 88);
    ctx.bezierCurveTo(-132, 92, -158, 70, -142, 42);
    ctx.stroke();

    // Milk pitcher tilted
    ctx.save();
    ctx.translate(-140, 26);
    ctx.rotate(0.45);
    ctx.fillStyle = white;
    ctx.lineWidth = 9;
    ctx.beginPath();
    ctx.moveTo(-26, -34);
    ctx.lineTo(24, -34);
    ctx.lineTo(34, 34);
    ctx.lineTo(-22, 34);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Pitcher handle
    ctx.beginPath();
    ctx.arc(-28, 2, 18, Math.PI * 0.5, Math.PI * 1.5);
    ctx.stroke();
    ctx.restore();

    // Milk pour stream curving into latte cup
    ctx.strokeStyle = ink;
    ctx.lineWidth = 7.5;
    ctx.beginPath();
    ctx.moveTo(-114, 48);
    ctx.quadraticCurveTo(-88, 92, -62, 148);
    ctx.stroke();

    // Right paw holding side of cup
    ctx.fillStyle = white;
    ctx.lineWidth = 9;
    ctx.beginPath();
    ctx.ellipse(54, 152, 24, 16, -0.25, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Big latte mug & saucer at cat's front
    ctx.fillStyle = white;
    ctx.lineWidth = 9.5;
    ctx.beginPath();
    ctx.ellipse(-28, 198, 92, 26, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Cup interior rim & latte heart
    ctx.beginPath();
    ctx.ellipse(-28, 160, 66, 26, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Cup handle
    ctx.beginPath();
    ctx.arc(-96, 170, 18, Math.PI * 0.55, Math.PI * 1.45);
    ctx.stroke();

    // Cute heart inside cup foam
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(-28, 172);
    ctx.bezierCurveTo(-48, 158, -42, 144, -28, 154);
    ctx.bezierCurveTo(-14, 144, -8, 158, -28, 172);
    ctx.stroke();

    ctx.restore();

    // === 2. BOLD HAND-LETTERED "Ruma" / "ngopi" WORDMARK ===
    ctx.fillStyle = ink;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';

    // Friendly rounded font stack matching the playful booth lettering
    ctx.font = '700 164px "Plus Jakarta Sans", "Trebuchet MS", "Arial Rounded MT Bold", sans-serif';

    ctx.save();
    ctx.translate(222, 646);
    ctx.rotate(-0.025);
    ctx.fillText('Ruma', 0, 0);
    ctx.restore();

    ctx.save();
    ctx.translate(328, 796);
    ctx.rotate(-0.015);
    ctx.fillText('ngopi', 0, 0);
    ctx.restore();

    // === 3. CURVED SMALL "by mrfyq4h._" hugging left below "Ruma" ===
    ctx.save();
    const curveText = 'by mrfyq4h._';
    ctx.font = '600 32px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillStyle = ink;
    const cx = 305;
    const cy = 640;
    const radius = 152;
    const startAngle = Math.PI * 0.89;
    const step = -0.145;
    for (let i = 0; i < curveText.length; i++) {
      const char = curveText[i];
      const angle = startAngle + i * step;
      ctx.save();
      ctx.translate(cx + Math.cos(angle) * radius, cy + Math.sin(angle) * radius);
      ctx.rotate(angle - Math.PI / 2);
      ctx.textAlign = 'center';
      ctx.fillText(char, 0, 0);
      ctx.restore();
    }
    ctx.restore();

    // === 4. "SINCE 2026" bottom-right ===
    ctx.font = '700 30px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillStyle = ink;
    ctx.textAlign = 'right';
    ctx.fillText('SINCE 2026', 845, 792);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = Math.min(maxAnisotropy, 8);
  texture.needsUpdate = true;
  return texture;
}
