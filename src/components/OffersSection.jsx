import React, { useState, useEffect, useRef } from 'react';
import { OFFERS } from '../data/menuData';
import { FoodVisual } from '../utils/cutout';
import { useOrder } from '../store/OrderContext';
import { soundFX } from '../utils/sound';

function PosterContent({ offer }) {
  return (
    <div
      className="offer-rays"
      style={{
        position: 'absolute',
        inset: 0,
        backgroundColor: offer.wall,
        padding: '84px 36px 36px',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        overflow: 'hidden',
      }}
    >
      <div className="wall-vignette" />

      {/* Top row: Circled price */}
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
            fontSize: 'clamp(58px, 11vw, 155px)',
            lineHeight: 0.86,
            color: offer.accent,
            textAlign: 'center',
            maxWidth: '900px',
            transform: 'rotate(-2deg)',
            textShadow: '0 8px 24px rgba(0,0,0,0.2)',
          }}
        >
          {offer.title}
        </h2>

        <div
          style={{
            display: 'flex',
            alignItems: 'flex-end',
            justifyContent: 'center',
            gap: 'clamp(8px, 2vw, 24px)',
            marginTop: -24,
            flexWrap: 'wrap',
          }}
        >
          {offer.models.map((m, idx) => (
            <FoodVisual
              key={idx}
              model={m}
              alt=""
              style={{
                width: idx === 0 || idx === offer.models.length - 1 ? 195 : 145,
                height: idx === 0 || idx === offer.models.length - 1 ? 195 : 145,
                objectFit: 'contain',
                filter: 'drop-shadow(0 18px 22px rgba(0,0,0,0.35))',
                transform: `translateY(${idx % 2 === 0 ? 0 : -10}px)`,
              }}
            />
          ))}
        </div>
      </div>

      {/* Bottom bar spacer */}
      <div style={{ height: 72 }} />
    </div>
  );
}

export default function OffersSection() {
  const [idx, setIdx] = useState(0);
  const [tearing, setTearing] = useState(false);
  const { addItem } = useOrder();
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

  // Auto-advance every 9s if idle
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
        minHeight: '100vh',
        overflow: 'hidden',
      }}
    >
      {/* Next poster underneath */}
      <PosterContent offer={nextOffer} />

      {/* Current poster splitting down the middle when tearing */}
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
        <PosterContent offer={offer} />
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
        <PosterContent offer={offer} />
      </div>

      {/* Right vertical Tear it off tab */}
      <button
        onClick={() => triggerTear((idx + 1) % OFFERS.length)}
        className="btn-tactile"
        style={{
          position: 'absolute',
          right: 0,
          top: '50%',
          transform: 'translateY(-50%)',
          zIndex: 20,
          background: '#FDF7EC',
          color: '#2B130C',
          border: 'none',
          borderRadius: '10px 0 0 10px',
          padding: '18px 10px',
          writingMode: 'vertical-rl',
          fontWeight: 800,
          fontSize: 13,
          cursor: 'pointer',
          boxShadow: '-6px 8px 20px rgba(0,0,0,0.28)',
        }}
      >
        Tear it off
      </button>

      {/* Bottom HUD */}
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

        {/* 1-5 poster badges */}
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
    </section>
  );
}
