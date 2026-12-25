import React, { useEffect, useState } from 'react';

const cutoutCache = new Map();
const pendingCache = new Map();

/**
 * Strips connected solid white background from studio food photos via border BFS flood-fill.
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

        if (variant === 'white-pizza') {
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

const DIRECT_PNG_MAP = {
  'burger-tower': '/assets/items/burger-tower.png',
  'burger-double-clean': '/assets/items/burger-double-clean.png',
  'burger-smoke': '/assets/items/burger-smoke.png',
  'burger-crunch': '/assets/items/burger-crunch.png',
  'burger-rye': '/assets/items/burger-rye.png',
  'burger-garden': '/assets/items/burger-garden.png',
  'burger-single': '/assets/items/burger-single.png',
  fries: '/assets/items/fries-boat.png',
  'fries-boat': '/assets/items/fries-boat.png',
  'fries-cone': '/assets/items/fries-cone.png',
  'fries-smoky': '/assets/items/fries-smoky.png',
  'fries-herb': '/assets/items/fries-herb.png',
  'fries-wedges': '/assets/items/fries-wedges.png',
  'fries-sweet': '/assets/items/fries-sweet.png',
  'combo-twos': '/assets/items/combo-twos.png',
  'combo-double': '/assets/items/combo-double.png',
  'combo-lot': '/assets/items/combo-lot.png',
  'combo-wheel': '/assets/items/combo-wheel.png',
  'combo-crunch': '/assets/items/combo-crunch.png',
  'combo-justme': '/assets/items/combo-justme.png',
  bucket: '/assets/items/chicken-bucket.png',
  wings: '/assets/items/wings.png',
  nuggets: '/assets/items/nuggets.png',
  dips: '/assets/items/dips.png',
  slice: '/assets/items/slice.png',
  lime: '/assets/items/lime-can.png',
};

const PHOTO_MAP = {
  burger: { src: '/assets/burger-double.jpg', variant: 'default' },
  cola: { src: '/assets/cola-can.jpg', variant: 'default' },
  pizza: { src: '/assets/pizza-hot.jpg', variant: 'default' },
  'white-pizza': { src: '/assets/pizza-hot.jpg', variant: 'white-pizza' },
  'burnt-pizza': { src: '/assets/pizza-hot.jpg', variant: 'burnt-pizza' },
  donut: { src: '/assets/choc-donuts.jpg', variant: 'default' },
};

export function FoodVisual({ model, alt = '', style, className = '', ...rest }) {
  const directUrl = DIRECT_PNG_MAP[model];
  const photoSpec = PHOTO_MAP[model];

  const [url, setUrl] = useState(() => {
    if (directUrl) return directUrl;
    if (photoSpec) {
      return cutoutCache.get(`${photoSpec.src}::${photoSpec.variant}`) || '';
    }
    return '/assets/items/burger-double-clean.png';
  });

  useEffect(() => {
    if (directUrl) {
      setUrl(directUrl);
      return;
    }
    if (!photoSpec) {
      setUrl('/assets/items/burger-double-clean.png');
      return;
    }
    let active = true;
    getTransparentCutout(photoSpec.src, photoSpec.variant).then((res) => {
      if (active) setUrl(res);
    });
    return () => {
      active = false;
    };
  }, [model, directUrl]);

  if (!url) {
    return <div style={{ ...style, opacity: 0 }} className={className} />;
  }

  return <img src={url} alt={alt} style={style} className={className} draggable={false} {...rest} />;
}
