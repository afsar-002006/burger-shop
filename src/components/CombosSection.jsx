import React, { useState, useRef } from 'react';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { COMBOS } from '../data/menuData';
import { FoodVisual } from '../utils/cutout';
import { useOrder } from '../store/OrderContext';
import { soundFX } from '../utils/sound';
import { useIsMobile } from '../utils/useIsMobile';

const COMBO_LAYOUTS = {
  'combo-double': [
    { model: 'burger', width: 'clamp(165px, 28vw, 390px)', x: '-14%', y: '4%', z: 3, rot: 0 },
    { model: 'fries', width: 'clamp(120px, 19vw, 270px)', x: '16%', y: '10%', z: 2, rot: -4 },
    { model: 'cola', width: 'clamp(80px, 12vw, 175px)', x: '32%', y: '4%', z: 3, rot: 3 },
  ],
  'combo-wheel': [
    { model: 'pizza', width: 'clamp(185px, 31vw, 430px)', x: '-12%', y: '2%', z: 2, rot: -8 },
    { model: 'fries', width: 'clamp(115px, 17vw, 240px)', x: '17%', y: '12%', z: 3, rot: 4 },
    { model: 'lime', width: 'clamp(80px, 12vw, 170px)', x: '31%', y: '4%', z: 3, rot: 5 },
  ],
  'combo-crunch': [
    { model: 'dips', width: 'clamp(62px, 8vw, 105px)', x: '-35%', y: '22%', z: 3, rot: 0 },
    { model: 'bucket', width: 'clamp(140px, 22vw, 310px)', x: '-18%', y: '4%', z: 3, rot: -2 },
    { model: 'fries', width: 'clamp(115px, 17vw, 230px)', x: '4%', y: '0%', z: 1, rot: 2 },
    { model: 'wings', width: 'clamp(110px, 16vw, 220px)', x: '-2%', y: '16%', z: 4, rot: 0 },
    { model: 'nuggets', width: 'clamp(110px, 16vw, 220px)', x: '15%', y: '14%', z: 4, rot: -4 },
    { model: 'cola', width: 'clamp(80px, 12vw, 168px)', x: '31%', y: '4%', z: 2, rot: 3 },
  ],
  'combo-lot': [
    { model: 'white-pizza', width: 'clamp(150px, 25vw, 340px)', x: '-17%', y: '-6%', z: 1, rot: -6 },
    { model: 'burger', width: 'clamp(145px, 23vw, 310px)', x: '0%', y: '6%', z: 4, rot: 0 },
    { model: 'wings', width: 'clamp(95px, 14vw, 195px)', x: '-26%', y: '16%', z: 3, rot: -8 },
    { model: 'fries', width: 'clamp(100px, 15vw, 200px)', x: '17%', y: '2%', z: 2, rot: 4 },
    { model: 'dips', width: 'clamp(56px, 7vw, 90px)', x: '10%', y: '22%', z: 5, rot: 0 },
    { model: 'nuggets', width: 'clamp(95px, 14vw, 195px)', x: '22%', y: '16%', z: 4, rot: -4 },
    { model: 'cola', width: 'clamp(75px, 11vw, 155px)', x: '27%', y: '-2%', z: 1, rot: 3 },
    { model: 'donut', width: 'clamp(105px, 16vw, 220px)', x: '33%', y: '14%', z: 5, rot: 6 },
  ],
};

export default function CombosSection() {
  const [idx, setIdx] = useState(0);
  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  const [animKey, setAnimKey] = useState(0);
  const { addItem } = useOrder();
  const isMobile = useIsMobile(860);
  const combo = COMBOS[idx];
  const touchStartX = useRef(null);

  const selectCombo = (nextIdx) => {
    const wrapped = (nextIdx + COMBOS.length) % COMBOS.length;
    soundFX.playLand();
    setIdx(wrapped);
    setAnimKey((k) => k + 1);
  };

  const layout = COMBO_LAYOUTS[combo.id] || COMBO_LAYOUTS['combo-double'];

  return (
    <section
      id="combos"
      onMouseMove={(e) => {
        if (isMobile) return;
        const nx = (e.clientX / window.innerWidth - 0.5) * 2;
        const ny = (e.clientY / window.innerHeight - 0.5) * 2;
        setTilt({ x: nx, y: ny });
      }}
      onTouchStart={(e) => (touchStartX.current = e.touches[0].clientX)}
      onTouchEnd={(e) => {
        if (touchStartX.current === null) return;
        const dx = e.changedTouches[0].clientX - touchStartX.current;
        if (Math.abs(dx) > 45) {
          selectCombo(dx < 0 ? idx + 1 : idx - 1);
        }
        touchStartX.current = null;
      }}
      style={{
        position: 'relative',
        minHeight: '100svh',
        backgroundColor: combo.wallColor,
        transition: 'background-color 420ms ease',
        overflow: 'hidden',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        padding: isMobile ? '72px 18px 22px' : '84px 36px 36px',
      }}
    >
      <div className="leaf-shadows" />
      <div className="wall-vignette" />

      {/* Giant background headline */}
      <div
        className="font-display"
        style={{
          position: 'absolute',
          inset: 0,
          display: 'flex',
          alignItems: isMobile ? 'flex-start' : 'center',
          justifyContent: 'center',
          paddingTop: isMobile ? '15vh' : 0,
          pointerEvents: 'none',
          userSelect: 'none',
          overflow: 'hidden',
        }}
      >
        <span
          style={{
            fontSize: isMobile ? 'clamp(64px, 21vw, 130px)' : 'clamp(96px, 21vw, 310px)',
            lineHeight: 0.88,
            color: combo.textColor,
            opacity: 0.92,
            letterSpacing: '-0.03em',
            whiteSpace: 'nowrap',
            transform: `translate(${-tilt.x * 10}px, calc(-6% + ${-tilt.y * 6}px))`,
            transition: 'transform 160ms ease-out',
          }}
        >
          {combo.bgWord}
        </span>
      </div>

      {/* Photorealistic Parallax Food Composition */}
      <div
        key={animKey}
        style={{
          position: 'relative',
          flex: 1,
          minHeight: isMobile ? 230 : 380,
          zIndex: 5,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          perspective: '1000px',
        }}
      >
        <div
          style={{
            position: 'relative',
            width: 'min(960px, 92vw)',
            height: isMobile ? 250 : 410,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            transform: isMobile ? 'none' : `rotateY(${tilt.x * 4}deg) rotateX(${-tilt.y * 3}deg)`,
            transition: 'transform 180ms ease-out',
          }}
        >
          {layout.map((piece, i) => (
            <div
              key={`${combo.id}-${piece.model}-${i}`}
              style={{
                position: 'absolute',
                width: piece.width,
                zIndex: piece.z,
                transform: `translate(${piece.x}, ${piece.y}) rotate(${piece.rot}deg)`,
                animation: `comboLand 420ms ${i * 55}ms cubic-bezier(0.22, 1.35, 0.36, 1) both`,
              }}
            >
              <FoodVisual
                model={piece.model}
                alt={combo.name}
                style={{
                  width: '100%',
                  height: 'auto',
                  display: 'block',
                  filter: 'drop-shadow(0 24px 26px rgba(20, 4, 0, 0.45))',
                }}
              />
            </div>
          ))}
        </div>
      </div>

      {/* Bottom HUD */}
      {isMobile ? (
        <div style={{ position: 'relative', zIndex: 10, display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div style={{ color: '#FDF7EC' }}>
            <div className="font-display" style={{ fontSize: 38, lineHeight: 0.95 }}>
              {combo.weight.toLocaleString()} g
            </div>
            <p style={{ marginTop: 6, fontSize: 13.5, fontWeight: 600, opacity: 0.95 }}>
              <strong>{combo.name}.</strong> {combo.tagline}
            </p>
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
            {COMBOS.map((c, i) => (
              <button
                key={c.id}
                onClick={() => selectCombo(i)}
                style={{
                  flex: 1,
                  background: 'transparent',
                  border: 'none',
                  borderBottom: i === idx ? '3px solid #FDF7EC' : '3px solid rgba(255,255,255,0.2)',
                  color: '#FDF7EC',
                  opacity: i === idx ? 1 : 0.65,
                  fontWeight: 800,
                  fontSize: 13,
                  padding: '6px 2px',
                  cursor: 'pointer',
                }}
              >
                {c.shortName}
              </button>
            ))}
          </div>

          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 14 }}>
            <div className="font-display" style={{ fontSize: 34, color: '#FDF7EC' }}>
              ₹{combo.price.toLocaleString()}
            </div>
            <button
              onClick={() =>
                addItem({
                  id: combo.id,
                  name: combo.name,
                  weight: combo.weight,
                  price: combo.price,
                  packType: combo.id === 'combo-wheel' || combo.id === 'combo-lot' ? 'pizza' : 'bag',
                })
              }
              className="btn-tactile"
              style={{
                background: '#FDF7EC',
                color: '#2B130C',
                border: 'none',
                borderRadius: 14,
                padding: '14px 24px',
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
      ) : (
        <div
          style={{
            position: 'relative',
            zIndex: 10,
            display: 'grid',
            gridTemplateColumns: '1fr auto 1fr',
            alignItems: 'end',
            gap: 20,
          }}
        >
          <div style={{ color: '#FDF7EC' }}>
            <div className="font-display" style={{ fontSize: 'clamp(34px, 4.2vw, 56px)', lineHeight: 0.95 }}>
              {combo.weight.toLocaleString()} g
            </div>
            <p style={{ marginTop: 8, fontSize: 15, fontWeight: 600, maxWidth: 290, opacity: 0.95 }}>
              <strong>{combo.name}.</strong> {combo.tagline}
            </p>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 16, color: '#FDF7EC', paddingBottom: 8 }}>
            <button
              onClick={() => selectCombo(idx - 1)}
              aria-label="Previous combo"
              className="btn-tactile"
              style={{
                background: 'rgba(255,255,255,0.16)',
                border: 'none',
                color: '#FDF7EC',
                width: 36,
                height: 36,
                borderRadius: 99,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
              }}
            >
              <ArrowLeft size={16} />
            </button>

            <div style={{ display: 'flex', gap: 18 }}>
              {COMBOS.map((c, i) => (
                <button
                  key={c.id}
                  onClick={() => selectCombo(i)}
                  style={{
                    background: 'transparent',
                    border: 'none',
                    borderBottom: i === idx ? '3px solid #FDF7EC' : '3px solid transparent',
                    color: '#FDF7EC',
                    opacity: i === idx ? 1 : 0.65,
                    fontWeight: 800,
                    fontSize: 14,
                    padding: '4px 2px',
                    cursor: 'pointer',
                  }}
                >
                  {c.shortName}
                </button>
              ))}
            </div>

            <button
              onClick={() => selectCombo(idx + 1)}
              aria-label="Next combo"
              className="btn-tactile"
              style={{
                background: 'rgba(255,255,255,0.16)',
                border: 'none',
                color: '#FDF7EC',
                width: 36,
                height: 36,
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

          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: 18 }}>
            <div className="font-display" style={{ fontSize: 'clamp(34px, 4vw, 52px)', color: '#FDF7EC' }}>
              ₹{combo.price.toLocaleString()}
            </div>
            <button
              onClick={() =>
                addItem({
                  id: combo.id,
                  name: combo.name,
                  weight: combo.weight,
                  price: combo.price,
                  packType: combo.id === 'combo-wheel' || combo.id === 'combo-lot' ? 'pizza' : 'bag',
                })
              }
              className="btn-tactile"
              style={{
                background: '#FDF7EC',
                color: '#2B130C',
                border: 'none',
                borderRadius: 14,
                padding: '15px 26px',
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
      )}

      <style>{`
        @keyframes comboLand {
          0% { opacity: 0; margin-top: -60px; }
          100% { opacity: 1; margin-top: 0; }
        }
      `}</style>
    </section>
  );
}
