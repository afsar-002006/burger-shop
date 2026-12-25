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

  const getDesktopGridStyle = (item) => {
    if (item.layout === 'tall-left') return { gridRow: 'span 2' };
    if (item.layout === 'tall-right') return { gridColumn: '4', gridRow: '1 / span 2' };
    if (item.layout === 'wide-mid') return { gridColumn: 'span 2', flexDirection: 'row', alignItems: 'center', gap: 16 };
    if (item.layout === 'wide-2') return { gridColumn: 'span 2', flexDirection: 'row', alignItems: 'center', gap: 14 };
    return {};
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
        padding: isMobile ? '72px 14px 28px' : '84px 36px 36px',
        display: 'flex',
        flexDirection: 'column',
        gap: isMobile ? 14 : 18,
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
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: isMobile ? 12 : 20,
            overflowX: 'auto',
            width: isMobile ? '100%' : 'auto',
          }}
        >
          {CAT_KEYS.map((key) => {
            const active = key === cat;
            const iconModel = RANGE_CATEGORIES[key].tabIcon;
            return (
              <button
                key={key}
                onClick={() => switchCategory(key)}
                className="font-display"
                style={{
                  background: 'transparent',
                  border: 'none',
                  cursor: 'pointer',
                  fontSize: isMobile ? 22 : 'clamp(28px, 3.8vw, 46px)',
                  color: '#FDE8C8',
                  opacity: active ? 1 : 0.36,
                  whiteSpace: 'nowrap',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 10,
                  transition: 'all 200ms ease',
                }}
              >
                {active && (
                  <FoodVisual
                    model={iconModel}
                    alt=""
                    style={{ width: isMobile ? 34 : 54, height: isMobile ? 30 : 46, objectFit: 'contain' }}
                  />
                )}
                <span>{key}</span>
              </button>
            );
          })}
        </div>
        {!isMobile && (
          <p style={{ color: '#FDF7EC', fontSize: 13.5, fontWeight: 600, maxWidth: 230 }}>
            Six of each. Tap one and it goes on your order.
          </p>
        )}
      </div>

      {/* Bento grid of 6 cards matching 08/09/10 desktop & 19-phone mobile */}
      <div
        style={{
          position: 'relative',
          zIndex: 10,
          flex: 1,
          display: 'grid',
          gridTemplateColumns: isMobile
            ? 'repeat(2, 1fr)'
            : cat === 'Combos'
            ? 'repeat(4, minmax(170px, 1fr))'
            : '1.32fr 1fr 1fr 1.12fr',
          gridAutoRows: isMobile ? 'auto' : 'minmax(200px, 1fr)',
          gap: isMobile ? 10 : 14,
          transform: flipping ? 'rotateX(75deg) scale(0.96)' : 'rotateX(0deg) scale(1)',
          opacity: flipping ? 0.35 : 1,
          transition: 'transform 220ms ease, opacity 220ms ease',
        }}
      >
        {current.items.map((item, idx) => {
          const textColor = item.darkText ? '#2B130C' : '#FDF7EC';
          const isFullMobile = isMobile && (idx === 0 || idx === current.items.length - 1);
          const isWideRowDesktop = !isMobile && (item.layout === 'wide-mid' || item.layout === 'wide-2');
          const gridStyle = isMobile
            ? isFullMobile
              ? { gridColumn: 'span 2', flexDirection: 'row', alignItems: 'center', gap: 12 }
              : {}
            : getDesktopGridStyle(item);

          return (
            <div
              key={item.id}
              onClick={() =>
                addItem({
                  id: item.id,
                  name: item.name,
                  weight: item.weight,
                  price: item.price,
                  packType: item.model.includes('wheel') ? 'pizza' : 'bag',
                })
              }
              className="btn-tactile"
              style={{
                background: item.bg,
                color: textColor,
                borderRadius: isMobile ? 16 : 18,
                padding: isMobile ? 14 : 18,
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
              {isFullMobile || isWideRowDesktop ? (
                <>
                  <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'space-between', height: '100%' }}>
                    <div>
                      <h3 className="font-display" style={{ fontSize: isMobile ? 22 : 24, lineHeight: 1.02 }}>
                        {item.name}
                      </h3>
                      {item.desc && (
                        <p style={{ fontSize: 12, opacity: 0.85, marginTop: 6, maxWidth: 220 }}>{item.desc}</p>
                      )}
                    </div>
                    <div style={{ display: 'flex', alignItems: 'baseline', gap: 10, marginTop: 14 }}>
                      <span className="font-display" style={{ fontSize: isMobile ? 22 : 22 }}>
                        ₹{item.price.toLocaleString()}
                      </span>
                      <span style={{ fontSize: 11.5, fontWeight: 700, opacity: 0.72 }}>{item.weight.toLocaleString()} g</span>
                    </div>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'flex-end', gap: 8 }}>
                    <FoodVisual
                      model={item.model}
                      alt={item.name}
                      style={{
                        width: isMobile ? 120 : item.layout === 'wide-2' ? 255 : 210,
                        height: isMobile ? 104 : 175,
                        objectFit: 'contain',
                        filter: 'drop-shadow(0 12px 16px rgba(0,0,0,0.22))',
                      }}
                    />
                    <span
                      style={{
                        width: isMobile ? 32 : 36,
                        height: isMobile ? 32 : 36,
                        borderRadius: 99,
                        background: item.darkText ? '#B71E14' : '#FDF7EC',
                        color: item.darkText ? '#FDF7EC' : '#2B130C',
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        flexShrink: 0,
                      }}
                    >
                      <Plus size={17} strokeWidth={3} />
                    </span>
                  </div>
                </>
              ) : (
                <>
                  <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', flex: 1 }}>
                    <FoodVisual
                      model={item.model}
                      alt={item.name}
                      style={{
                        width: isMobile ? 96 : item.layout?.startsWith('tall') ? 250 : 185,
                        height: isMobile ? 96 : item.layout?.startsWith('tall') ? 250 : 135,
                        objectFit: 'contain',
                        filter: 'drop-shadow(0 14px 18px rgba(0,0,0,0.22))',
                      }}
                    />
                  </div>

                  <div>
                    <h3
                      className="font-display"
                      style={{
                        fontSize: isMobile ? 16.5 : item.layout?.startsWith('tall') ? 28 : 19,
                        lineHeight: 1.02,
                      }}
                    >
                      {item.name}
                    </h3>
                    {!isMobile && item.desc && (
                      <p style={{ fontSize: 12, opacity: 0.85, marginTop: 4, maxWidth: 260 }}>{item.desc}</p>
                    )}

                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        marginTop: isMobile ? 8 : 10,
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'baseline', gap: 8 }}>
                        <span
                          className="font-display"
                          style={{ fontSize: isMobile ? 16 : item.layout?.startsWith('tall') ? 26 : 18 }}
                        >
                          ₹{item.price.toLocaleString()}
                        </span>
                        {!isMobile && (
                          <span style={{ fontSize: 11.5, fontWeight: 700, opacity: 0.7 }}>{item.weight.toLocaleString()} g</span>
                        )}
                      </div>

                      <span
                        style={{
                          width: isMobile ? 30 : 34,
                          height: isMobile ? 30 : 34,
                          borderRadius: 99,
                          background: item.darkText ? '#B71E14' : '#FDF7EC',
                          color: item.darkText ? '#FDF7EC' : '#2B130C',
                          display: 'inline-flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                        }}
                      >
                        <Plus size={isMobile ? 15 : 17} strokeWidth={3} />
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
