import React, { useState } from 'react';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { MENU_SPREADS } from '../data/menuData';
import { FoodVisual } from '../utils/cutout';
import { useOrder } from '../store/OrderContext';
import { soundFX } from '../utils/sound';
import { useIsMobile } from '../utils/useIsMobile';

export default function MenuBookSection() {
  const [spreadIdx, setSpreadIdx] = useState(1);
  const [stampedIds, setStampedIds] = useState({});
  const [flipping, setFlipping] = useState(false);
  const { addItem } = useOrder();
  const isMobile = useIsMobile(860);
  const spread = MENU_SPREADS[spreadIdx];

  const changeSpread = (next) => {
    const wrapped = (next + MENU_SPREADS.length) % MENU_SPREADS.length;
    soundFX.playPop();
    setFlipping(true);
    setTimeout(() => {
      setSpreadIdx(wrapped);
      setFlipping(false);
    }, 150);
  };

  const handleTapDish = (dish) => {
    soundFX.playStamp();
    setStampedIds((prev) => ({ ...prev, [dish.id]: (prev[dish.id] || 0) + 1 }));
    addItem({
      id: dish.id,
      name: dish.name,
      weight: dish.weight,
      price: dish.price,
      packType: dish.packType,
    });
  };

  const heroModel = spread.heroModel === 'combo' ? 'burger' : spread.heroModel;

  return (
    <section
      id="menu-book"
      className="wood-table"
      style={{
        position: 'relative',
        minHeight: '100svh',
        overflow: 'hidden',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        padding: isMobile ? '72px 14px 24px' : '86px 24px 30px',
      }}
    >
      <div className="leaf-shadows" />

      {/* Decorative flanking table props on desktop only */}
      {!isMobile && (
        <>
          <FoodVisual
            model="fries"
            alt=""
            style={{
              position: 'absolute',
              left: -35,
              bottom: 40,
              width: 220,
              pointerEvents: 'none',
              filter: 'drop-shadow(0 18px 24px rgba(0,0,0,0.45))',
            }}
          />
          <FoodVisual
            model="pizza"
            alt=""
            style={{
              position: 'absolute',
              right: -60,
              top: 85,
              width: 260,
              pointerEvents: 'none',
              filter: 'drop-shadow(0 18px 24px rgba(0,0,0,0.45))',
            }}
          />
          <FoodVisual
            model="cola"
            alt=""
            style={{
              position: 'absolute',
              right: 16,
              bottom: 18,
              width: 140,
              pointerEvents: 'none',
              transform: 'rotate(-14deg)',
              filter: 'drop-shadow(0 16px 20px rgba(0,0,0,0.45))',
            }}
          />
        </>
      )}

      {/* Open printed menu book (1 page on phone, 2-page spread on desktop) */}
      <div
        style={{
          position: 'relative',
          zIndex: 10,
          margin: 'auto',
          width: isMobile ? '100%' : 'min(980px, 94vw)',
          minHeight: isMobile ? 'auto' : 530,
          display: 'grid',
          gridTemplateColumns: isMobile ? '1fr' : '1fr 1fr',
          borderRadius: 12,
          boxShadow: '0 24px 50px rgba(0,0,0,0.52), 0 0 0 5px #3B1F0D',
          transform: flipping ? 'scaleX(0.96) rotateY(8deg)' : 'scaleX(1) rotateY(0deg)',
          transition: 'transform 200ms ease',
          overflow: 'hidden',
        }}
      >
        {/* Left page (compact banner header on mobile, full page on desktop) */}
        <div
          style={{
            position: 'relative',
            backgroundColor: spread.accent,
            padding: isMobile ? '16px 18px' : '32px 28px 24px',
            display: 'flex',
            flexDirection: isMobile ? 'row' : 'column',
            alignItems: isMobile ? 'center' : 'stretch',
            justifyContent: 'space-between',
            gap: isMobile ? 12 : 0,
            boxShadow: isMobile ? 'inset 0 -10px 20px rgba(0,0,0,0.14)' : 'inset -18px 0 28px rgba(0,0,0,0.16)',
            minHeight: isMobile ? 110 : 480,
          }}
        >
          <div>
            <h2
              className="font-display"
              style={{
                fontSize: isMobile ? 30 : 'clamp(42px, 5vw, 62px)',
                lineHeight: 0.92,
                color: '#8E160E',
                textShadow: '0 2px 0 rgba(255,255,255,0.2)',
              }}
            >
              {spread.label}
            </h2>
            {isMobile && (
              <p style={{ fontSize: 12.5, fontWeight: 700, color: '#2B130C', marginTop: 4 }}>{spread.blurb}</p>
            )}
          </div>

          <div
            style={{
              position: 'relative',
              flex: isMobile ? '0 0 auto' : 1,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              padding: isMobile ? 0 : 12,
            }}
          >
            {!isMobile && (
              <div
                style={{
                  position: 'absolute',
                  width: 280,
                  height: 280,
                  background: 'radial-gradient(circle, rgba(253,247,236,0.52) 0%, transparent 66%)',
                  pointerEvents: 'none',
                }}
              />
            )}
            <FoodVisual
              model={heroModel}
              alt={spread.label}
              style={{
                position: 'relative',
                width: isMobile ? 84 : 'min(265px, 68%)',
                height: 'auto',
                objectFit: 'contain',
                filter: 'drop-shadow(0 16px 18px rgba(0,0,0,0.35))',
              }}
            />
          </div>

          {!isMobile && <p style={{ fontSize: 15, fontWeight: 700, color: '#2B130C' }}>{spread.blurb}</p>}
        </div>

        {/* Right page */}
        <div
          style={{
            position: 'relative',
            backgroundColor: '#FDF7EC',
            padding: isMobile ? '18px 14px' : '28px 30px',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            boxShadow: 'inset 16px 0 26px rgba(0,0,0,0.08)',
          }}
        >
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: 12,
              fontSize: 12.5,
              fontWeight: 700,
              color: '#7B6155',
            }}
          >
            <span>Tap a dish to add it</span>
            <span className="font-display" style={{ color: '#CF1E14', fontSize: 16 }}>
              {spread.pageNum}
            </span>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 10, flex: 1, justifyContent: 'center' }}>
            {spread.dishes.map((dish) => {
              const stampedCount = stampedIds[dish.id] || 0;
              const thumbModel =
                spread.id === 'burgers'
                  ? 'burger'
                  : spread.id === 'pizzas'
                  ? dish.id.includes('white')
                    ? 'white-pizza'
                    : dish.id.includes('burnt')
                    ? 'burnt-pizza'
                    : dish.id.includes('slice')
                    ? 'slice'
                    : 'pizza'
                  : spread.id === 'chicken'
                  ? dish.id.includes('fries')
                    ? 'fries'
                    : dish.id.includes('wings')
                    ? 'wings'
                    : dish.id.includes('nuggets')
                    ? 'nuggets'
                    : 'bucket'
                  : spread.id === 'sweet'
                  ? dish.id.includes('donut')
                    ? 'donut'
                    : dish.id.includes('dips')
                    ? 'dips'
                    : dish.id.includes('lime')
                    ? 'lime'
                    : 'cola'
                  : dish.id.includes('wheel')
                  ? 'pizza'
                  : dish.id.includes('crunch')
                  ? 'bucket'
                  : 'burger';

              return (
                <button
                  key={dish.id}
                  onClick={() => handleTapDish(dish)}
                  className="btn-tactile"
                  style={{
                    position: 'relative',
                    display: 'grid',
                    gridTemplateColumns: isMobile ? '50px 1fr auto' : '68px 1fr auto',
                    alignItems: 'center',
                    gap: isMobile ? 10 : 14,
                    padding: isMobile ? '8px 10px' : '10px 12px',
                    borderRadius: 12,
                    border: '1px solid rgba(43,19,12,0.09)',
                    background: stampedCount > 0 ? '#FFF2E0' : '#FFFFFF',
                    cursor: 'pointer',
                    textAlign: 'left',
                  }}
                >
                  <FoodVisual
                    model={thumbModel}
                    alt={dish.name}
                    style={{ width: isMobile ? 48 : 64, height: isMobile ? 48 : 64, objectFit: 'contain' }}
                  />
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                      <span
                        style={{
                          width: 11,
                          height: 11,
                          border: `1.5px solid ${dish.veg ? '#0A7E3A' : '#CF1F14'}`,
                          display: 'inline-flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          borderRadius: 2,
                          flexShrink: 0,
                        }}
                      >
                        <span
                          style={{
                            width: 5,
                            height: 5,
                            borderRadius: 99,
                            background: dish.veg ? '#0A7E3A' : '#CF1F14',
                          }}
                        />
                      </span>
                      <span style={{ fontWeight: 800, fontSize: isMobile ? 14.5 : 16, color: '#2B130C' }}>
                        {dish.name}
                      </span>
                    </div>
                    <p style={{ fontSize: 12, color: '#6F5447', marginTop: 2, lineHeight: 1.3 }}>{dish.desc}</p>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <div className="font-display" style={{ fontSize: isMobile ? 16 : 18, color: '#2B130C' }}>
                      ₹{dish.price}
                    </div>
                    <div style={{ fontSize: 11, fontWeight: 700, color: '#7B6155' }}>{dish.weight} g</div>
                  </div>

                  {stampedCount > 0 && (
                    <span
                      className="animate-stamp font-display"
                      style={{
                        position: 'absolute',
                        right: isMobile ? 56 : 78,
                        top: 8,
                        border: '2px solid #CF1F14',
                        color: '#CF1F14',
                        padding: '2px 7px',
                        borderRadius: 6,
                        fontSize: 10,
                        letterSpacing: '0.06em',
                        background: 'rgba(253,247,236,0.92)',
                      }}
                    >
                      ADDED ×{stampedCount}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Bottom spread navigation */}
      <div
        style={{
          position: 'relative',
          zIndex: 10,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: isMobile ? 10 : 16,
          marginTop: 16,
          flexWrap: 'wrap',
        }}
      >
        <button
          onClick={() => changeSpread(spreadIdx - 1)}
          aria-label="Previous menu page"
          className="btn-tactile"
          style={{
            background: 'rgba(0,0,0,0.35)',
            color: '#FDF7EC',
            border: 'none',
            width: 34,
            height: 34,
            borderRadius: 99,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
          }}
        >
          <ArrowLeft size={16} />
        </button>

        {MENU_SPREADS.map((s, i) => (
          <button
            key={s.id}
            onClick={() => changeSpread(i)}
            style={{
              background: 'transparent',
              border: 'none',
              borderBottom: i === spreadIdx ? '3px solid #FDF7EC' : '3px solid transparent',
              color: '#FDF7EC',
              opacity: i === spreadIdx ? 1 : 0.65,
              fontWeight: 800,
              fontSize: isMobile ? 12.5 : 14,
              padding: '4px 2px',
              cursor: 'pointer',
            }}
          >
            {s.label}
          </button>
        ))}

        <button
          onClick={() => changeSpread(spreadIdx + 1)}
          aria-label="Next menu page"
          className="btn-tactile"
          style={{
            background: 'rgba(0,0,0,0.35)',
            color: '#FDF7EC',
            border: 'none',
            width: 34,
            height: 34,
            borderRadius: 99,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
          }}
        >
          <ArrowRight size={16} />
        </button>
      </div>
    </section>
  );
}
