import React, { useEffect, useState } from 'react';
import { getFoodThumbnail } from '../three/thumbnailRenderer';

const cutoutCache = new Map();
const pendingCache = new Map();

/**
 * Strips connected solid white background from studio food photos via border BFS flood-fill,
 * optionally applying color shifts (e.g. lime soda can) or slice wedge crops.
 */
export function getTransparentCutout(src, variant = 'default') {
  if (!src) return Promise.resolve('');
  const cacheKey = `${src}::${variant}`;
  if (cutoutCache.has(cacheKey)) return Promise.resolve(cutoutCache.get(cacheKey));
  if (pendingCache.has(cacheKey)) return pendingCache.get(cacheKey);

  const promise = new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      try {
        const maxDim = 560;
        const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
        const w = Math.max(1, Math.round(img.width * scale));
        const h = Math.max(1, Math.round(img.height * scale));

        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d', { willReadFrequently: true });

        if (variant === 'lime') {
          ctx.filter = 'hue-rotate(112deg) saturate(1.15) brightness(0.98)';
        } else if (variant === 'white-pizza') {
          ctx.filter = 'saturate(0.35) brightness(1.12) contrast(0.95)';
        } else if (variant === 'burnt-pizza') {
          ctx.filter = 'contrast(1.18) brightness(0.9) saturate(1.1)';
        }
        ctx.drawImage(img, 0, 0, w, h);
        ctx.filter = 'none';

        const imgData = ctx.getImageData(0, 0, w, h);
        const data = imgData.data;
        const visited = new Uint8Array(w * h);

        const isBackground = (idx) => {
          const p = idx * 4;
          const r = data[p];
          const g = data[p + 1];
          const b = data[p + 2];
          const minC = Math.min(r, g, b);
          const maxC = Math.max(r, g, b);
          return minC > 218 && maxC - minC < 24;
        };

        const queue = new Int32Array(w * h);
        let head = 0;
        let tail = 0;
        const enqueue = (idx) => {
          if (visited[idx] || !isBackground(idx)) return;
          visited[idx] = 1;
          queue[tail++] = idx;
        };

        for (let x = 0; x < w; x++) {
          enqueue(x);
          enqueue((h - 1) * w + x);
        }
        for (let y = 0; y < h; y++) {
          enqueue(y * w);
          enqueue(y * w + (w - 1));
        }

        while (head < tail) {
          const idx = queue[head++];
          data[idx * 4 + 3] = 0;
          const x = idx % w;
          const y = (idx / w) | 0;
          if (x > 0) enqueue(idx - 1);
          if (x < w - 1) enqueue(idx + 1);
          if (y > 0) enqueue(idx - w);
          if (y < h - 1) enqueue(idx + w);
        }

        // Smooth 1px edge anti-aliasing
        for (let y = 1; y < h - 1; y++) {
          for (let x = 1; x < w - 1; x++) {
            const idx = y * w + x;
            if (visited[idx]) continue;
            const p = idx * 4;
            const lum = (data[p] + data[p + 1] + data[p + 2]) / 3;
            if (
              lum > 195 &&
              (visited[idx - 1] || visited[idx + 1] || visited[idx - w] || visited[idx + w])
            ) {
              data[p + 3] = Math.round(data[p + 3] * 0.4);
            }
          }
        }

        ctx.putImageData(imgData, 0, 0);

        if (variant === 'slice') {
          const sliceCanvas = document.createElement('canvas');
          sliceCanvas.width = w;
          sliceCanvas.height = h;
          const sctx = sliceCanvas.getContext('2d');
          sctx.beginPath();
          sctx.moveTo(w * 0.5, h * 0.5);
          sctx.lineTo(w * 0.96, h * 0.25);
          sctx.lineTo(w * 0.96, h * 0.78);
          sctx.closePath();
          sctx.clip();
          sctx.drawImage(canvas, 0, 0);
          const sliceUrl = sliceCanvas.toDataURL('image/png');
          cutoutCache.set(cacheKey, sliceUrl);
          resolve(sliceUrl);
          return;
        }

        const outUrl = canvas.toDataURL('image/png');
        cutoutCache.set(cacheKey, outUrl);
        resolve(outUrl);
      } catch {
        cutoutCache.set(cacheKey, src);
        resolve(src);
      }
    };
    img.onerror = () => resolve(src);
    img.src = src;
  });

  pendingCache.set(cacheKey, promise);
  return promise;
}

const PHOTO_MAP = {
  burger: { src: '/assets/burger-double.jpg', variant: 'default' },
  cola: { src: '/assets/cola-can.jpg', variant: 'default' },
  lime: { src: '/assets/cola-can.jpg', variant: 'lime' },
  pizza: { src: '/assets/pizza-hot.jpg', variant: 'default' },
  'white-pizza': { src: '/assets/pizza-hot.jpg', variant: 'white-pizza' },
  'burnt-pizza': { src: '/assets/pizza-hot.jpg', variant: 'burnt-pizza' },
  slice: { src: '/assets/pizza-hot.jpg', variant: 'slice' },
  donut: { src: '/assets/choc-donuts.jpg', variant: 'default' },
};

export function FoodVisual({ model, alt = '', style, className = '', ...rest }) {
  const photoSpec = PHOTO_MAP[model];
  const [url, setUrl] = useState(() => {
    if (photoSpec) {
      return cutoutCache.get(`${photoSpec.src}::${photoSpec.variant}`) || '';
    }
    return '';
  });

  useEffect(() => {
    let active = true;
    if (photoSpec) {
      getTransparentCutout(photoSpec.src, photoSpec.variant).then((res) => {
        if (active) setUrl(res);
      });
    } else {
      // Render 3D thumbnail lazily off the critical frame
      const id = setTimeout(() => {
        if (!active) return;
        const thumb = getFoodThumbnail(model);
        if (active) setUrl(thumb);
      }, 0);
      return () => {
        active = false;
        clearTimeout(id);
      };
    }
    return () => {
      active = false;
    };
  }, [model]);

  if (!url) {
    return <div style={{ ...style, opacity: 0 }} className={className} />;
  }

  return <img src={url} alt={alt} style={style} className={className} draggable={false} {...rest} />;
}
