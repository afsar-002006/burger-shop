import React, { useState, useEffect, useRef } from 'react';
import { BURGER_LAYERS } from '../data/menuData';
import { FoodVisual } from '../utils/cutout';
import { useOrder } from '../store/OrderContext';
import { soundFX } from '../utils/sound';
import { useIsMobile } from '../utils/useIsMobile';

// Exact top-down clip boundaries (%) matching public/assets/burger-double.jpg
const LAYER_CLIPS = [
  77.2, // 1. Toasted heel
  66.8, // 2. Flame-grilled lamb
  62.2, // 3. Melted cheddar
  54.8, // 4. More lamb
  50.2, // 5. More cheddar
  46.2, // 6. Pickles
  43.2, // 7. White onion
  37.8, // 8. Tomato
  36.4, // 9. Ketchup
  32.0, // 10. Lettuce and mayo
  0.0,  // 11. Sesame crown
];

export default function BurgerLayersSection() {
  const [count, setCount] = useState(6); // Starts at 6 layers (330 g) with Pickles active
  const [dropGen, setDropGen] = useState(0);
  const { addItem } = useOrder();
  const isMobile = useIsMobile(860);
  const sectionRef = useRef(null);

  const activeLayer = BURGER_LAYERS[Math.max(0, count - 1)];
  const currentWeight = BURGER_LAYERS.slice(0, count).reduce((acc, l) => acc + l.weight, 0);

  const selectLayerCount = (nextCount) => {
    setCount((prev) => {
      if (nextCount !== prev) {
        soundFX.playLand();
        setDropGen((g) => g + 1);
      }
      return nextCount;
    });
  };

  useEffect(() => {
    if (isMobile) return;
    const onScroll = () => {
      const el = sectionRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const scrollable = el.offsetHeight - window.innerHeight;
      if (scrollable <= 0) return;
      if (rect.top <= window.innerHeight * 0.2 && rect.bottom >= window.innerHeight * 0.65) {
        const progress = Math.max(0, Math.min(1, -rect.top / scrollable));
        const nextCount = Math.max(1, Math.min(BURGER_LAYERS.length, Math.round(progress * 10) + 1));
        setCount((prev) => {
          if (nextCount !== prev) {
            if (nextCount > prev) soundFX.playLand();
            setDropGen((g) => g + 1);
          }
          return nextCount;
        });
      }
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [isMobile]);

  const topClip = LAYER_CLIPS[count - 1];
  const prevTopClip = count > 1 ? LAYER_CLIPS[count - 2] : 100;
  const burgerSize = isMobile ? 'min(290px, 76vw)' : 'min(440px, 42vw)';

  return (
    <section
      id="burger-layers"
      ref={sectionRef}
      style={{
        position: 'relative',
        height: isMobile ? 'auto' : '220vh',
        minHeight: isMobile ? '100svh' : undefined,
        backgroundColor: '#DF9B84',
      }}
    >
      <div
        style={{
          position: isMobile ? 'relative' : 'sticky',
          top: 0,
          height: isMobile ? 'auto' : '100vh',
          minHeight: isMobile ? '100svh' : undefined,
          overflow: 'hidden',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          padding: isMobile ? '72px 16px 24px' : '74px 36px 28px',
          gap: isMobile ? 12 : 0,
          background:
            'radial-gradient(ellipse 75% 60% at 38% 36%, rgba(255,212,192,0.55) 0%, transparent 65%), linear-gradient(115deg, rgba(160,72,50,0.22) 0%, transparent 32%, rgba(120,45,28,0.28) 54%, transparent 72%, rgba(255,215,195,0.35) 100%)',
        }}
      >
        {/* Tabletop horizon light */}
        <div
          style={{
            position: 'absolute',
            left: 0,
            right: 0,
            bottom: 0,
            height: '32%',
            background: 'linear-gradient(to bottom, rgba(255,220,200,0.25), rgba(226,158,132,0.55))',
            pointerEvents: 'none',
          }}
        />
        <div className="leaf-shadows" />

        {/* Giant background weight */}
        <div
          className="font-display"
          style={{
            position: 'absolute',
            top: isMobile ? 64 : 46,
            left: 0,
            right: 0,
            textAlign: 'center',
            pointerEvents: 'none',
            userSelect: 'none',
            fontSize: isMobile ? 'clamp(64px, 20vw, 110px)' : 'clamp(110px, 19vw, 270px)',
            lineHeight: 0.88,
            color: '#CF1E14',
            letterSpacing: '-0.03em',
          }}
        >
          {currentWeight} g
        </div>

        {/* Main stage: Center photorealistic layered burger + Right layer table */}
        <div
          style={{
            position: 'relative',
            flex: 1,
            display: 'grid',
            gridTemplateColumns: isMobile ? '1fr' : '1fr minmax(250px, 310px)',
            alignItems: 'center',
            gap: isMobile ? 12 : 24,
            zIndex: 5,
            minHeight: 0,
          }}
        >
          {/* Photorealistic 11-layer burger stack */}
          <div
            style={{
              position: 'relative',
              display: 'flex',
              alignItems: 'flex-end',
              justifyContent: 'center',
              height: isMobile ? 255 : '100%',
              paddingBottom: isMobile ? 6 : 18,
            }}
          >
            <div
              style={{
                position: 'relative',
                width: burgerSize,
                aspectRatio: '1 / 1',
              }}
            >
              {/* Soft floor shadow anchored under bottom bun */}
              <div
                style={{
                  position: 'absolute',
                  left: '16%',
                  right: '16%',
                  bottom: '8.5%',
                  height: '7%',
                  borderRadius: '50%',
                  background: 'radial-gradient(ellipse at center, rgba(45,10,4,0.58) 0%, transparent 72%)',
                  pointerEvents: 'none',
                }}
              />

              {/* Already landed base layers */}
              {count > 1 && (
                <div
                  style={{
                    position: 'absolute',
                    inset: 0,
                    clipPath: `inset(${prevTopClip}% 0 0 0)`,
                  }}
                >
                  <FoodVisual
                    model="burger"
                    alt="Uniq Double burger layers"
                    style={{
                      width: '100%',
                      height: '100%',
                      objectFit: 'contain',
                      filter: 'drop-shadow(0 10px 14px rgba(35,8,2,0.22))',
                    }}
                  />
                </div>
              )}

              {/* Active top layer dropping into place */}
              <div
                key={`${count}-${dropGen}`}
                style={{
                  position: 'absolute',
                  inset: 0,
                  clipPath: `inset(${topClip}% 0 ${count > 1 ? 100 - prevTopClip : 0}% 0)`,
                  animation: 'layerLand 320ms cubic-bezier(0.22, 1.35, 0.36, 1) both',
                }}
              >
                <FoodVisual
                  model="burger"
                  alt={activeLayer.name}
                  style={{
                    width: '100%',
                    height: '100%',
                    objectFit: 'contain',
                    filter: 'drop-shadow(0 6px 10px rgba(35,8,2,0.22))',
                  }}
                />
              </div>
            </div>
          </div>

          {/* Right/Bottom 11-layer selector */}
          <div
            style={{
              display: isMobile ? 'grid' : 'flex',
              gridTemplateColumns: isMobile ? '1fr 1fr' : undefined,
              flexDirection: isMobile ? undefined : 'column',
              gap: isMobile ? 5 : 2,
              alignSelf: isMobile ? 'stretch' : 'end',
              paddingBottom: isMobile ? 0 : 12,
            }}
          >
            {[...BURGER_LAYERS]
              .map((l, origIdx) => ({ ...l, origIdx }))
              .reverse()
              .map((layer) => {
                const isLanded = layer.origIdx < count;
                const isCurrent = layer.origIdx === count - 1;
                return (
                  <button
                    key={layer.key}
                    onClick={() => selectLayerCount(layer.origIdx + 1)}
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      padding: isMobile ? '6px 9px' : '5px 12px',
                      borderRadius: 5,
                      border: 'none',
                      cursor: 'pointer',
                      textAlign: 'left',
                      background: isCurrent ? '#9A1910' : isMobile ? 'rgba(253,247,236,0.35)' : 'transparent',
                      color: isCurrent ? '#FDF7EC' : isLanded ? '#2B130C' : 'rgba(43, 19, 12, 0.38)',
                      fontWeight: isCurrent ? 800 : 600,
                      fontSize: isMobile ? 11.5 : 13,
                      borderBottom: isCurrent || isMobile ? 'none' : '1px solid rgba(43,19,12,0.12)',
                      transition: 'all 160ms ease',
                    }}
                  >
                    <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', marginRight: 6 }}>
                      {layer.name}
                    </span>
                    <span style={{ flexShrink: 0 }}>{layer.weight} g</span>
                  </button>
                );
              })}

            <div
              style={{
                display: 'flex',
                gap: 8,
                marginTop: 8,
                gridColumn: isMobile ? 'span 2' : undefined,
              }}
            >
              <button
                onClick={() => selectLayerCount(count >= BURGER_LAYERS.length ? 1 : count + 1)}
                className="btn-tactile"
                style={{
                  flex: 1,
                  padding: '8px 10px',
                  borderRadius: 9,
                  border: 'none',
                  background: '#2B130C',
                  color: '#FDF7EC',
                  fontWeight: 700,
                  fontSize: 12,
                  cursor: 'pointer',
                }}
              >
                {count >= BURGER_LAYERS.length ? 'Restart stack' : 'Drop next layer'}
              </button>
              <button
                onClick={() => selectLayerCount(BURGER_LAYERS.length)}
                className="btn-tactile"
                style={{
                  padding: '8px 12px',
                  borderRadius: 9,
                  border: '1.5px solid #2B130C',
                  background: 'transparent',
                  color: '#2B130C',
                  fontWeight: 700,
                  fontSize: 12,
                  cursor: 'pointer',
                }}
              >
                Stack all
              </button>
            </div>
          </div>
        </div>

        {/* Bottom Left headline & Bottom Right Add CTA */}
        <div
          style={{
            position: 'relative',
            zIndex: 10,
            display: 'flex',
            alignItems: 'flex-end',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: 12,
          }}
        >
          <div>
            <h2
              className="font-display"
              style={{
                fontSize: isMobile ? 28 : 'clamp(30px, 3.6vw, 46px)',
                lineHeight: 0.92,
                color: '#8A150D',
              }}
            >
              {isMobile ? 'Eleven layers. One of a kind.' : (
                <>
                  Eleven
                  <br />
                  layers.
                  <br />
                  One of
                  <br />a kind.
                </>
              )}
            </h2>
            <p style={{ marginTop: 8, fontSize: 13.5, fontWeight: 600, color: '#2B130C' }}>
              <strong>{activeLayer.name}.</strong> {activeLayer.note}
            </p>
          </div>

          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 14,
              width: isMobile ? '100%' : 'auto',
              justifyContent: isMobile ? 'space-between' : 'flex-end',
            }}
          >
            <span className="font-display" style={{ fontSize: isMobile ? 30 : 34, color: '#8A150D' }}>
              ₹349
            </span>
            <button
              onClick={() =>
                addItem({
                  id: 'burger-double',
                  name: 'Uniq Double',
                  weight: 486,
                  price: 349,
                  packType: 'bag',
                })
              }
              className="btn-tactile"
              style={{
                background: '#A71E12',
                color: '#FDF7EC',
                border: 'none',
                borderRadius: 12,
                padding: '13px 22px',
                fontSize: 14.5,
                fontWeight: 800,
                cursor: 'pointer',
                boxShadow: '0 8px 20px rgba(0,0,0,0.2)',
              }}
            >
              Add the Uniq Double
            </button>
          </div>
        </div>
      </div>

      <style>{`
        @keyframes layerLand {
          0% { transform: translateY(-48px); opacity: 0.25; }
          100% { transform: translateY(0); opacity: 1; }
        }
      `}</style>
    </section>
  );
}
