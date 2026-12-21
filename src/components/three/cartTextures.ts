import * as THREE from 'three';

export const CART_FRONT_PHOTO_PATH = '/assets/aistudio/e5320e40-3477-4139-a4fb-1dd1fd577748_f26e3d89.jpeg';
export const CART_BACK_PHOTO_PATH = '/assets/aistudio/IMG-20261221-WA0020_2065aaf4.jpg';

/**
 * Generates a subtle procedural satin painted-wood roughness map
 * so the white booth panels feel tactile rather than flat plastic.
 */
export function createWoodRoughnessMap(maxAnisotropy: number): THREE.CanvasTexture {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    ctx.fillStyle = '#929292';
    ctx.fillRect(0, 0, size, size);

    for (let i = 0; i < 600; i++) {
      const x = (i * 17.3) % size;
      const w = 1 + ((i * 7) % 3);
      const tone = 138 + ((i * 29) % 28);
      ctx.fillStyle = `rgb(${tone},${tone},${tone})`;
      ctx.globalAlpha = 0.16;
      ctx.fillRect(x, 0, w, size);
    }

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
 * Generates a soft contact shadow placed directly under the booth feet.
 */
export function createContactShadowTexture(): THREE.CanvasTexture {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    ctx.clearRect(0, 0, size, size);

    const outer = ctx.createRadialGradient(
      size / 2,
      size / 2,
      size * 0.08,
      size / 2,
      size / 2,
      size * 0.46
    );
    outer.addColorStop(0, 'rgba(30, 20, 14, 0.28)');
    outer.addColorStop(0.52, 'rgba(30, 20, 14, 0.12)');
    outer.addColorStop(1, 'rgba(30, 20, 14, 0)');
    ctx.fillStyle = outer;
    ctx.fillRect(0, 0, size, size);

    const drawFootAO = (cx: number, cy: number, rx: number, ry: number) => {
      ctx.save();
      ctx.translate(cx, cy);
      ctx.scale(1, ry / rx);
      const grad = ctx.createRadialGradient(0, 0, 2, 0, 0, rx);
      grad.addColorStop(0, 'rgba(22, 16, 12, 0.4)');
      grad.addColorStop(1, 'rgba(22, 16, 12, 0)');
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
 * Extracts the exact printed "Ruma ngopi" + barista cat artwork from the user's
 * new straight-on cart photo into a razor-sharp transparent ink CanvasTexture.
 * Updates automatically via onLoaded callback so there is zero flash or seam.
 */
export function createFrontDecalTexture(
  maxAnisotropy: number,
  onLoaded?: () => void
): THREE.CanvasTexture {
  const size = 1024;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  // Keep canvas transparent while decoding exact photo artwork
  if (ctx) {
    ctx.clearRect(0, 0, size, size);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = Math.min(maxAnisotropy, 8);
  texture.needsUpdate = true;

  const img = new Image();
  img.crossOrigin = 'anonymous';
  img.referrerPolicy = 'no-referrer';
  img.onload = () => {
    if (!ctx) return;

    // Crop strictly inside the clean white front panel graphic zone of the new photo
    const sx = img.naturalWidth * 0.275;
    const sy = img.naturalHeight * 0.355;
    const sw = img.naturalWidth * 0.425;
    const sh = img.naturalHeight * 0.445;

    const workCanvas = document.createElement('canvas');
    workCanvas.width = size;
    workCanvas.height = size;
    const workCtx = workCanvas.getContext('2d');
    if (!workCtx) return;

    workCtx.clearRect(0, 0, size, size);
    const scale = Math.min((size * 0.92) / sw, (size * 0.92) / sh);
    const dw = sw * scale;
    const dh = sh * scale;
    const dx = (size - dw) / 2;
    const dy = (size - dh) / 2;

    workCtx.drawImage(img, sx, sy, sw, sh, dx, dy, dw, dh);

    // Estimate the white wood panel background luminance from top-left blank corner of the crop
    const sample = workCtx.getImageData(
      Math.round(dx + 12),
      Math.round(dy + 12),
      Math.max(12, Math.round(dw * 0.14)),
      Math.max(12, Math.round(dh * 0.14))
    ).data;

    let sumLum = 0;
    let count = 0;
    for (let i = 0; i < sample.length; i += 4) {
      sumLum += sample[i] * 0.299 + sample[i + 1] * 0.587 + sample[i + 2] * 0.114;
      count++;
    }
    const bgLum = count > 0 ? sumLum / count : 230;

    // Convert dark ink artwork onto crisp transparent background with smooth anti-aliased edges
    const imgData = workCtx.getImageData(0, 0, size, size);
    const data = imgData.data;
    const lowThreshold = Math.max(70, bgLum * 0.48); // fully opaque ink below this
    const highThreshold = Math.max(140, bgLum * 0.84); // fully transparent panel above this

    for (let i = 0; i < data.length; i += 4) {
      if (data[i + 3] === 0) continue;
      const lum = data[i] * 0.299 + data[i + 1] * 0.587 + data[i + 2] * 0.114;

      if (lum >= highThreshold) {
        data[i + 3] = 0;
      } else {
        const t = Math.max(
          0,
          Math.min(1, (highThreshold - lum) / (highThreshold - lowThreshold))
        );
        // Smoothstep curve sharpens anti-aliased ink without jagged edges
        const alpha = t * t * (3 - 2 * t);
        // Crisp rich espresso-black ink matching the real vinyl print
        data[i] = 28;
        data[i + 1] = 24;
        data[i + 2] = 21;
        data[i + 3] = Math.round(alpha * 255);
      }
    }

    ctx.clearRect(0, 0, size, size);
    ctx.putImageData(imgData, 0, 0);
    texture.needsUpdate = true;
    onLoaded?.();
  };

  img.src = CART_FRONT_PHOTO_PATH;
  return texture;
}
