import React, { useState } from 'react';
import { Plus } from 'lucide-react';
import { RANGE_CATEGORIES } from '../data/menuData';
import { FoodVisual } from '../utils/cutout';
import { useOrder } from '../store/OrderContext';
import { soundFX } from '../utils/sound';
import { useIsMobile } from '../utils/useIsMobile';

const CAT_KEYS = Object.keys(RANGE_CATEGORIES);

export default function RangeSection() {
  const [cat, setCat] = useState('Burgers');
  const [flipping, setFlipping] = useState(false);
  const { addItem } = useOrder();
  const isMobile = useIsMobile(860);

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
        minHeight: '100svh',
        backgroundColor: current.wallColor,
        transition: 'background-color 480ms ease',
        overflow: 'hidden',
        padding: isMobile ? '72px 14px 28px' : '84px 36px 40px',
        display: 'flex',
        flexDirection: 'column',
        gap: isMobile ? 14 : 20,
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
          gap: 10,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: isMobile ? 14 : 22, overflowX: 'auto', width: isMobile ? '100%' : 'auto' }}>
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
                  fontSize: isMobile ? 22 : 'clamp(28px, 4vw, 48px)',
                  color: '#FDE8C8',
                  opacity: active ? 1 : 0.36,
                  whiteSpace: 'nowrap',
                  transition: 'all 200ms ease',
                }}
              >
                {key}
              </button>
            );
          })}
        </div>
        {!isMobile && (
          <p style={{ color: '#FDF7EC', fontSize: 14, fontWeight: 600 }}>
            Six of each. Tap one and it goes on your order.
          </p>
        )}
      </div>

      {/* Bento grid of 6 cards (matches 19-phone.jpg on mobile!) */}
      <div
        style={{
          position: 'relative',
          zIndex: 10,
          flex: 1,
          display: 'grid',
          gridTemplateColumns: isMobile ? 'repeat(2, 1fr)' : 'repeat(3, minmax(220px, 1fr))',
          gridAutoRows: isMobile ? 'auto' : 'minmax(200px, 1fr)',
          gap: isMobile ? 10 : 16,
          transform: flipping ? 'rotateX(75deg) scale(0.96)' : 'rotateX(0deg) scale(1)',
          opacity: flipping ? 0.35 : 1,
          transition: 'transform 220ms ease, opacity 220ms ease',
        }}
      >
        {current.items.map((item, idx) => {
          const textColor = item.darkText ? '#2B130C' : '#FDF7EC';
          const isFullMobile = isMobile && (idx === 0 || idx === current.items.length - 1);
          const gridStyle = isMobile
            ? isFullMobile
              ? { gridColumn: 'span 2', flexDirection: 'row', alignItems: 'center', gap: 12 }
              : {}
            : item.large
            ? { gridRow: 'span 2' }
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
                background: item.bg,
                color: textColor,
                borderRadius: isMobile ? 16 : 18,
                padding: isMobile ? 14 : 20,
                cursor: 'pointer',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                boxShadow: '0 14px 30px rgba(0,0,0,0.22)',
                position: 'relative',
                overflow: 'hidden',
                ...gridStyle,
              }}
            >
              {isFullMobile ? (
                <>
                  <div style={{ flex: 1 }}>
                    <h3 className="font-display" style={{ fontSize: 22, lineHeight: 1.02 }}>
                      {item.name}
                    </h3>
                    {item.desc && <p style={{ fontSize: 12, opacity: 0.85, marginTop: 4 }}>{item.desc}</p>}
                    <div style={{ display: 'flex', alignItems: 'baseline', gap: 8, marginTop: 12 }}>
                      <span className="font-display" style={{ fontSize: 22 }}>
                        ₹{item.price}
                      </span>
                      <span style={{ fontSize: 11, fontWeight: 700, opacity: 0.7 }}>{item.weight} g</span>
                    </div>
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 6 }}>
                    <FoodVisual
                      model={item.model === 'combo' ? 'burger' : item.model}
                      alt={item.name}
                      style={{
                        width: 118,
                        height: 108,
                        objectFit: 'contain',
                        filter: 'drop-shadow(0 12px 14px rgba(0,0,0,0.22))',
                      }}
                    />
                    <span
                      style={{
                        width: 32,
                        height: 32,
                        borderRadius: 99,
                        background: item.darkText ? '#B71E14' : '#FDF7EC',
                        color: item.darkText ? '#FDF7EC' : '#2B130C',
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                    >
                      <Plus size={16} strokeWidth={3} />
                    </span>
                  </div>
                </>
              ) : (
                <>
                  <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', flex: 1 }}>
                    <FoodVisual
                      model={item.model === 'combo' ? 'burger' : item.model}
                      alt={item.name}
                      style={{
                        width: isMobile ? 96 : item.large ? 220 : 140,
                        height: isMobile ? 96 : item.large ? 220 : 140,
                        objectFit: 'contain',
                        filter: 'drop-shadow(0 14px 18px rgba(0,0,0,0.22))',
                      }}
                    />
                  </div>

                  <div>
                    <h3
                      className="font-display"
                      style={{ fontSize: isMobile ? 16.5 : item.large ? 30 : 20, lineHeight: 1.02 }}
                    >
                      {item.name}
                    </h3>
                    {!isMobile && item.desc && (
                      <p style={{ fontSize: 12.5, opacity: 0.85, marginTop: 4, maxWidth: 260 }}>{item.desc}</p>
                    )}

                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        marginTop: isMobile ? 8 : 12,
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'baseline', gap: 8 }}>
                        <span className="font-display" style={{ fontSize: isMobile ? 16 : item.large ? 26 : 19 }}>
                          ₹{item.price}
                        </span>
                        {!isMobile && (
                          <span style={{ fontSize: 12, fontWeight: 700, opacity: 0.7 }}>{item.weight} g</span>
                        )}
                      </div>

                      <span
                        style={{
                          width: isMobile ? 30 : 36,
                          height: isMobile ? 30 : 36,
                          borderRadius: 99,
                          background: item.darkText ? '#B71E14' : '#FDF7EC',
                          color: item.darkText ? '#FDF7EC' : '#2B130C',
                          display: 'inline-flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                        }}
                      >
                        <Plus size={isMobile ? 15 : 18} strokeWidth={3} />
                      </span>
                    </div>
                  </div>
                </>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}
