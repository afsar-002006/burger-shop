import React, { useState } from 'react';
import { Plus } from 'lucide-react';
import { RANGE_CATEGORIES } from '../data/menuData';
import { FoodVisual } from '../utils/cutout';
import { useOrder } from '../store/OrderContext';
import { soundFX } from '../utils/sound';

const CAT_KEYS = Object.keys(RANGE_CATEGORIES);

export default function RangeSection() {
  const [cat, setCat] = useState('Burgers');
  const [flipping, setFlipping] = useState(false);
  const { addItem } = useOrder();

  const current = RANGE_CATEGORIES[cat];

  const switchCategory = (nextCat) => {
    if (nextCat === cat) return;
    soundFX.playPop();
    setFlipping(true);
    setTimeout(() => {
      setCat(nextCat);
      setFlipping(false);
    }, 180);
  };

  return (
    <section
      id="range"
      style={{
        position: 'relative',
        minHeight: '100vh',
        backgroundColor: current.wallColor,
        transition: 'background-color 480ms ease',
        overflow: 'hidden',
        padding: '84px 36px 40px',
        display: 'flex',
        flexDirection: 'column',
        gap: 20,
      }}
    >
      <div className="leaf-shadows" />
      <div className="wall-vignette" />

      {/* Header tabs */}
      <div
        style={{
          position: 'relative',
          zIndex: 10,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: 16,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 22, flexWrap: 'wrap' }}>
          {CAT_KEYS.map((key) => {
            const active = key === cat;
            return (
              <button
                key={key}
                onClick={() => switchCategory(key)}
                className="font-display"
                style={{
                  background: 'transparent',
                  border: 'none',
                  cursor: 'pointer',
                  fontSize: 'clamp(28px, 4vw, 48px)',
                  color: '#FDE8C8',
                  opacity: active ? 1 : 0.36,
                  transform: active ? 'scale(1.03)' : 'scale(1)',
                  transition: 'all 200ms ease',
                }}
              >
                {key}
              </button>
            );
          })}
        </div>
        <p style={{ color: '#FDF7EC', fontSize: 14, fontWeight: 600 }}>
          Six of each. Tap one and it goes on your order.
        </p>
      </div>

      {/* Bento grid of 6 cards */}
      <div
        style={{
          position: 'relative',
          zIndex: 10,
          flex: 1,
          display: 'grid',
          gridTemplateColumns: 'repeat(3, minmax(220px, 1fr))',
          gridAutoRows: 'minmax(200px, 1fr)',
          gap: 16,
          transform: flipping ? 'rotateX(75deg) scale(0.96)' : 'rotateX(0deg) scale(1)',
          opacity: flipping ? 0.35 : 1,
          transition: 'transform 220ms ease, opacity 220ms ease',
        }}
      >
        {current.items.map((item) => {
          const textColor = item.darkText ? '#2B130C' : '#FDF7EC';
          const gridStyle = item.large
            ? { gridRow: 'span 2' }
            : item.wide
            ? { gridColumn: 'span 1' }
            : {};

          return (
            <div
              key={item.id}
              onClick={() =>
                addItem({
                  id: item.id,
                  name: item.name,
                  weight: item.weight,
                  price: item.price,
                  packType: item.model === 'pizza' ? 'pizza' : 'bag',
                })
              }
              className="btn-tactile"
              style={{
                ...gridStyle,
                background: item.bg,
                color: textColor,
                borderRadius: 18,
                padding: 20,
                cursor: 'pointer',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                boxShadow: '0 14px 30px rgba(0,0,0,0.22)',
                position: 'relative',
                overflow: 'hidden',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', flex: 1 }}>
                <FoodVisual
                  model={item.model === 'combo' ? 'burger' : item.model}
                  alt={item.name}
                  style={{
                    width: item.large ? 220 : 140,
                    height: item.large ? 220 : 140,
                    objectFit: 'contain',
                    filter: 'drop-shadow(0 14px 18px rgba(0,0,0,0.22))',
                  }}
                />
              </div>

              <div>
                <h3 className="font-display" style={{ fontSize: item.large ? 30 : 20, lineHeight: 1.02 }}>
                  {item.name}
                </h3>
                {item.desc && (
                  <p style={{ fontSize: 12.5, opacity: 0.85, marginTop: 4, maxWidth: 260 }}>{item.desc}</p>
                )}

                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    marginTop: 12,
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'baseline', gap: 10 }}>
                    <span className="font-display" style={{ fontSize: item.large ? 26 : 19 }}>
                      ₹{item.price}
                    </span>
                    <span style={{ fontSize: 12, fontWeight: 700, opacity: 0.7 }}>{item.weight} g</span>
                  </div>

                  <span
                    style={{
                      width: 36,
                      height: 36,
                      borderRadius: 99,
                      background: item.darkText ? '#B71E14' : '#FDF7EC',
                      color: item.darkText ? '#FDF7EC' : '#2B130C',
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    <Plus size={18} strokeWidth={3} />
                  </span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
