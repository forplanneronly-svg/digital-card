export interface TrimmedSprite {
  canvas: HTMLCanvasElement;
  width: number;
  height: number;
}

const spriteCache = new Map<string, Promise<TrimmedSprite>>();

/**
 * Loads a chroma-key (#00FF00) sprite image, removes the green background
 * with smooth edge feathering and despill (zero green halo), and tightly
 * crops transparent padding so the character's feet sit flush at y = height.
 */
export function loadChromaSprite(src: string): Promise<TrimmedSprite> {
  const cached = spriteCache.get(src);
  if (cached) return cached;

  const promise = new Promise<TrimmedSprite>((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      const w = img.naturalWidth || img.width;
      const h = img.naturalHeight || img.height;
      const work = document.createElement('canvas');
      work.width = w;
      work.height = h;
      const ctx = work.getContext('2d');
      if (!ctx) {
        reject(new Error('Could not create 2D context'));
        return;
      }
      ctx.drawImage(img, 0, 0, w, h);
      const imageData = ctx.getImageData(0, 0, w, h);
      const data = imageData.data;

      // Sample dominant corner background color as fallback reference
      let minX = w;
      let minY = h;
      let maxX = 0;
      let maxY = 0;

      for (let y = 0; y < h; y++) {
        for (let x = 0; x < w; x++) {
          const i = (y * w + x) * 4;
          const r = data[i];
          const g = data[i + 1];
          const b = data[i + 2];

          const maxRB = Math.max(r, b);
          const greenExcess = g - maxRB;

          if (greenExcess > 62 && g > 105) {
            // Pure chroma-key green background
            data[i + 3] = 0;
          } else if (greenExcess > 16 && g > 70) {
            // Anti-aliased border feather + despill so curls/sneakers stay crisp
            const alpha = Math.max(0, Math.min(1, 1 - (greenExcess - 16) / 46));
            data[i + 3] = Math.round(alpha * 255);
            // Suppress reflected green fringe on edge pixels
            data[i + 1] = Math.min(g, maxRB + 6);
          }

          if (data[i + 3] > 28) {
            if (x < minX) minX = x;
            if (y < minY) minY = y;
            if (x > maxX) maxX = x;
            if (y > maxY) maxY = y;
          }
        }
      }

      ctx.putImageData(imageData, 0, 0);

      // Slight safety margin so ink outlines never clip
      if (maxX <= minX || maxY <= minY) {
        resolve({ canvas: work, width: w, height: h });
        return;
      }

      const pad = 4;
      const cx = Math.max(0, minX - pad);
      const cy = Math.max(0, minY - pad);
      const cw = Math.min(w - cx, maxX - minX + 1 + pad * 2);
      const ch = Math.min(h - cy, maxY - minY + 1 + pad * 2);

      const trimmed = document.createElement('canvas');
      trimmed.width = cw;
      trimmed.height = ch;
      const tCtx = trimmed.getContext('2d');
      if (tCtx) {
        tCtx.drawImage(work, cx, cy, cw, ch, 0, 0, cw, ch);
      }

      resolve({ canvas: trimmed, width: cw, height: ch });
    };
    img.onerror = (err) => {
      spriteCache.delete(src);
      reject(err);
    };
    img.src = src;
  });

  spriteCache.set(src, promise);
  return promise;
}
