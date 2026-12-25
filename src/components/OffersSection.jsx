import React, { useState, useEffect, useRef } from 'react';
import { OFFERS } from '../data/menuData';
import { FoodVisual } from '../utils/cutout';
import { useOrder } from '../store/OrderContext';
import { soundFX } from '../utils/sound';
import { useIsMobile } from '../utils/useIsMobile';

function PosterContent({ offer, isMobile }) {
  return (
    <div
      className="offer-rays"
      style={{
        position: 'absolute',
        inset: 0,
        backgroundColor: offer.wall,
        padding: isMobile ? '72px 18px 130px' : '84px 36px 36px',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        overflow: 'hidden',
      }}
    >
      <div className="wall-vignette" />

      {/* Top row: Circled price on desktop */}
      {!isMobile && (
        <div style={{ position: 'relative', zIndex: 5, display: 'flex', justifyContent: 'flex-end', paddingRight: 36 }}>
          <div
            style={{
              border: `3px solid ${offer.accent}`,
              borderRadius: '50%',
              padding: '14px 34px',
              textAlign: 'center',
              color: offer.accent,
              transform: 'rotate(-4deg)',
              boxShadow: `0 0 0 2px ${offer.wall}, 0 0 0 4px ${offer.accent}`,
            }}
          >
            <div style={{ fontSize: 16, fontWeight: 800, textDecoration: 'line-through', opacity: 0.85 }}>
              ₹{offer.oldPrice.toLocaleString()}
            </div>
            <div className="font-display" style={{ fontSize: 'clamp(34px, 4vw, 52px)', lineHeight: 0.95 }}>
              ₹{offer.price}
            </div>
          </div>
        </div>
      )}

      {/* Center giant headline + food spread */}
      <div
        style={{
          position: 'relative',
          zIndex: 5,
          flex: 1,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <h2
          className="font-display"
          style={{
            fontSize: isMobile ? 'clamp(44px, 14vw, 76px)' : 'clamp(58px, 11vw, 155px)',
            lineHeight: 0.88,
            color: offer.accent,
            textAlign: 'center',
            maxWidth: '900px',
            transform: 'rotate(-2deg)',
            textShadow: '0 8px 24px rgba(0,0,0,0.2)',
          }}
        >
          {offer.title}
        </h2>

        {isMobile && (
          <div
            style={{
              marginTop: 8,
              border: `2.5px solid ${offer.accent}`,
              borderRadius: '50%',
              padding: '8px 24px',
              textAlign: 'center',
              color: offer.accent,
              transform: 'rotate(-3deg)',
              alignSelf: 'flex-end',
            }}
          >
            <div style={{ fontSize: 12, fontWeight: 800, textDecoration: 'line-through', opacity: 0.85 }}>
              ₹{offer.oldPrice.toLocaleString()}
            </div>
            <div className="font-display" style={{ fontSize: 28, lineHeight: 0.95 }}>
              ₹{offer.price}
            </div>
          </div>
        )}

        <div
          style={{
            display: 'flex',
            alignItems: 'flex-end',
            justifyContent: 'center',
            gap: isMobile ? 4 : 'clamp(8px, 2vw, 24px)',
            marginTop: isMobile ? 10 : -24,
            flexWrap: 'nowrap',
          }}
        >
          {offer.models.map((m, idx) => (
            <FoodVisual
              key={idx}
              model={m}
              alt=""
              style={{
                width: isMobile
                  ? idx === 0 || idx === offer.models.length - 1
                    ? 105
                    : 72
                  : idx === 0 || idx === offer.models.length - 1
                  ? 195
                  : 145,
                height: isMobile
                  ? idx === 0 || idx === offer.models.length - 1
                    ? 105
                    : 72
                  : idx === 0 || idx === offer.models.length - 1
                  ? 195
                  : 145,
                objectFit: 'contain',
                filter: 'drop-shadow(0 18px 22px rgba(0,0,0,0.35))',
                transform: `translateY(${idx % 2 === 0 ? 0 : -8}px)`,
              }}
            />
          ))}
        </div>
      </div>

      {!isMobile && <div style={{ height: 72 }} />}
    </div>
  );
}

export default function OffersSection() {
  const [idx, setIdx] = useState(0);
  const [tearing, setTearing] = useState(false);
  const { addItem } = useOrder();
  const isMobile = useIsMobile(860);
  const touchStartX = useRef(null);

  const offer = OFFERS[idx];
  const nextOffer = OFFERS[(idx + 1) % OFFERS.length];

  const triggerTear = (targetIdx = (idx + 1) % OFFERS.length) => {
    if (tearing || targetIdx === idx) return;
    soundFX.playTear();
    setTearing(true);
    setTimeout(() => {
      setIdx(targetIdx);
      setTearing(false);
    }, 520);
  };

  useEffect(() => {
    const timer = setInterval(() => {
      triggerTear((idx + 1) % OFFERS.length);
    }, 9000);
    return () => clearInterval(timer);
  }, [idx, tearing]);

  return (
    <section
      id="offers"
      onTouchStart={(e) => (touchStartX.current = e.touches[0].clientX)}
      onTouchEnd={(e) => {
        if (touchStartX.current === null) return;
        const dx = e.changedTouches[0].clientX - touchStartX.current;
        if (Math.abs(dx) > 45) {
          triggerTear((idx + 1) % OFFERS.length);
        }
        touchStartX.current = null;
      }}
      style={{
        position: 'relative',
        minHeight: '100svh',
        overflow: 'hidden',
      }}
    >
      <PosterContent offer={nextOffer} isMobile={isMobile} />

      <div
        style={{
          position: 'absolute',
          inset: 0,
          clipPath: 'polygon(0 0, 52% 0, 48% 28%, 53% 55%, 47% 80%, 51% 100%, 0 100%)',
          transform: tearing ? 'translateX(-58%) rotate(-6deg)' : 'translateX(0) rotate(0deg)',
          opacity: tearing ? 0 : 1,
          transition: tearing ? 'transform 500ms cubic-bezier(0.3, 0, 0.2, 1), opacity 480ms ease' : 'none',
          zIndex: 4,
        }}
      >
        <PosterContent offer={offer} isMobile={isMobile} />
      </div>
      <div
        style={{
          position: 'absolute',
          inset: 0,
          clipPath: 'polygon(52% 0, 100% 0, 100% 100%, 51% 100%, 47% 80%, 53% 55%, 48% 28%)',
          transform: tearing ? 'translateX(58%) rotate(6deg)' : 'translateX(0) rotate(0deg)',
          opacity: tearing ? 0 : 1,
          transition: tearing ? 'transform 500ms cubic-bezier(0.3, 0, 0.2, 1), opacity 480ms ease' : 'none',
          zIndex: 4,
        }}
      >
        <PosterContent offer={offer} isMobile={isMobile} />
      </div>

      {/* Right vertical Tear it off tab */}
      <button
        onClick={() => triggerTear((idx + 1) % OFFERS.length)}
        className="btn-tactile"
        style={{
          position: 'absolute',
          right: 0,
          top: isMobile ? '42%' : '50%',
          transform: 'translateY(-50%)',
          zIndex: 20,
          background: '#FDF7EC',
          color: '#2B130C',
          border: 'none',
          borderRadius: '10px 0 0 10px',
          padding: isMobile ? '12px 7px' : '18px 10px',
          writingMode: 'vertical-rl',
          fontWeight: 800,
          fontSize: isMobile ? 11.5 : 13,
          cursor: 'pointer',
          boxShadow: '-6px 8px 20px rgba(0,0,0,0.28)',
        }}
      >
        Tear it off
      </button>

      {/* Bottom HUD */}
      {isMobile ? (
        <div
          style={{
            position: 'absolute',
            left: 16,
            right: 16,
            bottom: 20,
            zIndex: 20,
            display: 'flex',
            flexDirection: 'column',
            gap: 12,
          }}
        >
          <div style={{ color: '#FDF7EC' }}>
            <h3 className="font-display" style={{ fontSize: 21 }}>
              {offer.name}
            </h3>
            <p style={{ fontSize: 13, fontWeight: 600, marginTop: 2 }}>{offer.desc}</p>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10 }}>
            <div style={{ display: 'flex', gap: 6 }}>
              {OFFERS.map((o, i) => {
                const active = i === idx;
                return (
                  <button
                    key={o.id}
                    onClick={() => triggerTear(i)}
                    className="font-display"
                    style={{
                      width: 32,
                      height: 38,
                      borderRadius: 7,
                      background: o.wall,
                      color: '#FDF7EC',
                      border: active ? '2.5px solid #FDF7EC' : '1.5px solid rgba(255,255,255,0.4)',
                      fontSize: 14,
                      cursor: 'pointer',
                    }}
                  >
                    {o.num}
                  </button>
                );
              })}
            </div>

            <button
              onClick={() =>
                addItem({
                  id: offer.id,
                  name: offer.name,
                  weight: offer.weight,
                  price: offer.price,
                  packType: offer.models.includes('pizza') ? 'pizza' : 'bag',
                })
              }
              className="btn-tactile"
              style={{
                background: '#FDF7EC',
                color: '#2B130C',
                border: 'none',
                borderRadius: 12,
                padding: '12px 18px',
                fontSize: 14,
                fontWeight: 800,
                cursor: 'pointer',
                boxShadow: '0 8px 20px rgba(0,0,0,0.24)',
              }}
            >
              Add this offer
            </button>
          </div>
        </div>
      ) : (
        <div
          style={{
            position: 'absolute',
            left: 36,
            right: 36,
            bottom: 30,
            zIndex: 20,
            display: 'grid',
            gridTemplateColumns: '1fr auto 1fr',
            alignItems: 'end',
            gap: 16,
          }}
        >
          <div style={{ color: '#FDF7EC' }}>
            <h3 className="font-display" style={{ fontSize: 24 }}>
              {offer.name}
            </h3>
            <p style={{ fontSize: 14, fontWeight: 600, maxWidth: 290, marginTop: 4 }}>{offer.desc}</p>
          </div>

          <div style={{ display: 'flex', gap: 8 }}>
            {OFFERS.map((o, i) => {
              const active = i === idx;
              return (
                <button
                  key={o.id}
                  onClick={() => triggerTear(i)}
                  className="font-display btn-tactile"
                  style={{
                    width: 38,
                    height: 44,
                    borderRadius: 8,
                    background: o.wall,
                    color: '#FDF7EC',
                    border: active ? '3px solid #FDF7EC' : '1.5px solid rgba(255,255,255,0.4)',
                    fontSize: 16,
                    cursor: 'pointer',
                    transform: active ? 'translateY(-4px) scale(1.08)' : 'none',
                  }}
                >
                  {o.num}
                </button>
              );
            })}
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
            <button
              onClick={() =>
                addItem({
                  id: offer.id,
                  name: offer.name,
                  weight: offer.weight,
                  price: offer.price,
                  packType: offer.models.includes('pizza') ? 'pizza' : 'bag',
                })
              }
              className="btn-tactile"
              style={{
                background: '#FDF7EC',
                color: '#2B130C',
                border: 'none',
                borderRadius: 14,
                padding: '15px 24px',
                fontSize: 15,
                fontWeight: 800,
                cursor: 'pointer',
                boxShadow: '0 8px 20px rgba(0,0,0,0.24)',
              }}
            >
              Add this offer
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
