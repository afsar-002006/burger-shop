import React, { useState } from 'react';
import { PHOTO_BITES } from '../data/menuData';
import { useOrder } from '../store/OrderContext';
import { soundFX } from '../utils/sound';

const COLS = 6;
const ROWS = 4;

export default function PhotoBlocksSection() {
  const [biteIdx, setBiteIdx] = useState(1); // Start on pizza bite photo
  const [origin, setOrigin] = useState({ r: 1, c: 2 });
  const [flipGen, setFlipGen] = useState(0);
  const { addItem } = useOrder();

  const current = PHOTO_BITES[biteIdx];

  const triggerFlip = (nextIdx, r = 1, c = 2) => {
    soundFX.playPop();
    setOrigin({ r, c });
    setBiteIdx(nextIdx);
    setFlipGen((g) => g + 1);
  };

  return (
    <section
      id="bites"
      style={{
        position: 'relative',
        minHeight: '100vh',
        backgroundColor: '#14549D',
        overflow: 'hidden',
        padding: '88px 36px 40px',
        display: 'grid',
        gridTemplateColumns: 'minmax(270px, 380px) 1fr',
        alignItems: 'center',
        gap: 32,
      }}
    >
      <div className="leaf-shadows" />
      <div className="wall-vignette" />

      {/* Left copy & photo preview strip */}
      <div
        style={{
          position: 'relative',
          zIndex: 10,
          color: '#FDF7EC',
          display: 'flex',
          flexDirection: 'column',
          gap: 20,
        }}
      >
        <div>
          <h2 className="font-display" style={{ fontSize: 'clamp(42px, 5vw, 66px)', lineHeight: 0.94 }}>
            {current.headline}
          </h2>
          <p style={{ marginTop: 14, fontSize: 16, lineHeight: 1.4 }}>
            <strong>{current.dish}:</strong> {current.desc}
          </p>
        </div>

        {/* 6 mini photo previews */}
        <div>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            {PHOTO_BITES.map((b, i) => {
              const active = i === biteIdx;
              return (
                <button
                  key={b.id}
                  onClick={() => triggerFlip(i, 1, 2)}
                  className="btn-tactile"
                  style={{
                    width: 52,
                    height: 52,
                    borderRadius: 10,
                    border: active ? '3px solid #FDF7EC' : '1.5px solid rgba(255,255,255,0.35)',
                    backgroundImage: `url(${b.photo})`,
                    backgroundSize: 'cover',
                    backgroundPosition: 'center',
                    cursor: 'pointer',
                    transform: active ? 'scale(1.12)' : 'scale(1)',
                  }}
                  title={b.dish}
                />
              );
            })}
          </div>
          <p style={{ marginTop: 10, fontSize: 12.5, opacity: 0.85, fontWeight: 600 }}>
            Tap a block and the whole wall turns.
          </p>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 18, marginTop: 12 }}>
          <span className="font-display" style={{ fontSize: 'clamp(34px, 4vw, 48px)' }}>
            ₹{current.price}
          </span>
          <button
            onClick={() =>
              addItem({
                id: current.id,
                name: current.dish,
                weight: current.weight,
                price: current.price,
                packType: current.dish.includes('Wheel') || current.dish.includes('Edge') ? 'pizza' : 'bag',
              })
            }
            className="btn-tactile"
            style={{
              background: '#F8DFC0',
              color: '#2B130C',
              border: 'none',
              borderRadius: 14,
              padding: '15px 24px',
              fontSize: 15,
              fontWeight: 800,
              cursor: 'pointer',
              boxShadow: '0 8px 20px rgba(0,0,0,0.22)',
            }}
          >
            Add to order
          </button>
        </div>
      </div>

      {/* Right: 6x4 Photorealistic Flipping Block Wall */}
      <div
        style={{
          position: 'relative',
          zIndex: 10,
          display: 'grid',
          gridTemplateColumns: `repeat(${COLS}, 1fr)`,
          gap: 5,
          aspectRatio: '6 / 4',
          width: '100%',
          maxWidth: 780,
          marginLeft: 'auto',
          perspective: '1000px',
        }}
      >
        {Array.from({ length: ROWS * COLS }).map((_, idx) => {
          const r = Math.floor(idx / COLS);
          const c = idx % COLS;
          const dist = Math.abs(r - origin.r) + Math.abs(c - origin.c);
          const delayMs = dist * 40;

          const bgPosX = (c / (COLS - 1)) * 100;
          const bgPosY = (r / (ROWS - 1)) * 100;

          return (
            <button
              key={`${idx}-${flipGen}`}
              onClick={() => triggerFlip((biteIdx + 1) % PHOTO_BITES.length, r, c)}
              aria-label={`Turn block ${r + 1},${c + 1}`}
              style={{
                border: '1px solid rgba(255,255,255,0.22)',
                borderRadius: 6,
                cursor: 'pointer',
                backgroundColor: current.palette[0],
                backgroundImage: `url(${current.photo})`,
                backgroundSize: `${COLS * 100}% ${ROWS * 100}%`,
                backgroundPosition: `${bgPosX}% ${bgPosY}%`,
                boxShadow: '0 6px 14px rgba(0,0,0,0.25)',
                animation: flipGen > 0 ? `blockTurn 380ms ${delayMs}ms cubic-bezier(0.22, 1.2, 0.36, 1) both` : 'none',
              }}
            />
          );
        })}
      </div>

      <style>{`
        @keyframes blockTurn {
          0% { transform: rotateY(-170deg) scale(0.86); filter: brightness(1.25); }
          100% { transform: rotateY(0deg) scale(1); filter: brightness(1); }
        }
      `}</style>
    </section>
  );
}
