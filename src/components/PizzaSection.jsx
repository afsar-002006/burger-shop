import React, { useState, useRef } from 'react';
import { PIZZAS } from '../data/menuData';
import { FoodVisual } from '../utils/cutout';
import { useOrder } from '../store/OrderContext';
import { useIsMobile } from '../utils/useIsMobile';

export default function PizzaSection() {
  const [pizzaIdx, setPizzaIdx] = useState(0);
  const [cheeseCm, setCheeseCm] = useState(34);
  const [angle, setAngle] = useState(0);
  const { addItem } = useOrder();
  const isMobile = useIsMobile(860);
  const dragRef = useRef({ down: false, startAngle: 0, startPointerAngle: 0 });

  const pizza = PIZZAS[pizzaIdx];
  const modelKey =
    pizza.variant === 'white' ? 'white-pizza' : pizza.variant === 'burnt' ? 'burnt-pizza' : 'pizza';

  const pullPx = (cheeseCm / 60) * (isMobile ? 75 : 115);

  const getPointerAngle = (e, rect) => {
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    return (Math.atan2(e.clientY - cy, e.clientX - cx) * 180) / Math.PI;
  };

  return (
    <section
      id="pizza"
      className="green-tiles"
      style={{
        position: 'relative',
        minHeight: '100svh',
        overflow: 'hidden',
        padding: isMobile ? '72px 16px 24px' : '84px 36px 36px',
        display: 'grid',
        gridTemplateColumns: isMobile ? '1fr' : 'minmax(240px, 310px) 1fr minmax(200px, 260px)',
        alignItems: 'stretch',
        gap: isMobile ? 14 : 20,
      }}
    >
      <div className="leaf-shadows" />

      {/* Header & Topping info */}
      <div
        style={{
          position: 'relative',
          zIndex: 10,
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          color: '#FDF7EC',
        }}
      >
        <div>
          <h2 className="font-display" style={{ fontSize: isMobile ? 38 : 'clamp(42px, 5.2vw, 72px)', lineHeight: 0.92 }}>
            {pizza.name}
          </h2>
          <p style={{ marginTop: 8, fontSize: isMobile ? 13.5 : 15, fontWeight: 600, lineHeight: 1.4, maxWidth: 320 }}>
            {pizza.desc}
          </p>
        </div>

        {!isMobile && (
          <div>
            <div style={{ marginBottom: 14 }}>
              <label
                htmlFor="cheese-pull-slider"
                style={{ display: 'block', fontSize: 12, fontWeight: 800, marginBottom: 6, opacity: 0.9 }}
              >
                PULL SLICE / STRETCH CHEESE
              </label>
              <input
                id="cheese-pull-slider"
                type="range"
                min={0}
                max={60}
                value={cheeseCm}
                onChange={(e) => setCheeseCm(Number(e.target.value))}
                style={{ width: '100%', accentColor: '#FDE8C8', cursor: 'pointer' }}
              />
            </div>

            <div style={{ display: 'flex', gap: 10 }}>
              {PIZZAS.map((p, i) => {
                const active = i === pizzaIdx;
                const thumbKey =
                  p.variant === 'white' ? 'white-pizza' : p.variant === 'burnt' ? 'burnt-pizza' : 'pizza';
                return (
                  <button
                    key={p.id}
                    onClick={() => setPizzaIdx(i)}
                    className="btn-tactile"
                    style={{
                      flex: 1,
                      background: active ? '#FDF7EC' : 'rgba(253,247,236,0.2)',
                      color: active ? '#2B130C' : '#FDF7EC',
                      border: active ? '2px solid #FDF7EC' : '2px solid rgba(253,247,236,0.35)',
                      borderRadius: 12,
                      padding: '8px 6px',
                      cursor: 'pointer',
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      gap: 4,
                    }}
                  >
                    <FoodVisual model={thumbKey} alt={p.name} style={{ width: 52, height: 52, objectFit: 'contain' }} />
                    <span style={{ fontSize: 11, fontWeight: 800 }}>{p.name}</span>
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Center: Interactive Photorealistic Pizza with Stretchy Cheese Slice */}
      <div
        style={{
          position: 'relative',
          zIndex: 5,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          minHeight: isMobile ? 270 : 420,
          userSelect: 'none',
        }}
      >
        <div
          onPointerDown={(e) => {
            const rect = e.currentTarget.getBoundingClientRect();
            dragRef.current = {
              down: true,
              startAngle: angle,
              startPointerAngle: getPointerAngle(e, rect),
            };
            e.currentTarget.setPointerCapture(e.pointerId);
          }}
          onPointerMove={(e) => {
            if (!dragRef.current.down) return;
            const rect = e.currentTarget.getBoundingClientRect();
            const cur = getPointerAngle(e, rect);
            setAngle(dragRef.current.startAngle + (cur - dragRef.current.startPointerAngle));
          }}
          onPointerUp={() => {
            dragRef.current.down = false;
          }}
          style={{
            position: 'relative',
            width: isMobile ? 'min(290px, 76vw)' : 'min(520px, 78vw)',
            aspectRatio: '1 / 1',
            cursor: 'grab',
            transform: `rotate(${angle}deg)`,
            transition: dragRef.current.down ? 'none' : 'transform 120ms ease-out',
            touchAction: 'none',
          }}
        >
          <div
            style={{
              position: 'absolute',
              inset: '7%',
              borderRadius: '50%',
              background: 'radial-gradient(circle, #8b949e 0%, #c8cfd8 65%, #8f96a0 100%)',
              boxShadow: '0 22px 40px rgba(0,0,0,0.42)',
            }}
          />

          <div
            style={{
              position: 'absolute',
              inset: 0,
              clipPath:
                cheeseCm > 2
                  ? 'polygon(0 0, 100% 0, 100% 25%, 50% 50%, 100% 78%, 100% 100%, 0 100%)'
                  : 'none',
            }}
          >
            <FoodVisual
              model={modelKey}
              alt={pizza.name}
              style={{
                width: '100%',
                height: '100%',
                objectFit: 'contain',
                filter: 'drop-shadow(0 18px 24px rgba(0,0,0,0.35))',
              }}
            />
          </div>

          {cheeseCm > 2 && (
            <svg
              viewBox="0 0 500 500"
              style={{
                position: 'absolute',
                inset: 0,
                width: '100%',
                height: '100%',
                pointerEvents: 'none',
                zIndex: 3,
              }}
            >
              {[
                { y1: 250, y2: 250, w: 6 },
                { y1: 222, y2: 215, w: 4 },
                { y1: 280, y2: 290, w: 5 },
                { y1: 196, y2: 184, w: 3 },
                { y1: 304, y2: 320, w: 3 },
              ].map((s, idx) => (
                <path
                  key={idx}
                  d={`M ${255 + idx * 14} ${s.y1} Q ${270 + pullPx * 0.5} ${(s.y1 + s.y2) / 2 + 8} ${
                    265 + pullPx + idx * 14
                  } ${s.y2}`}
                  stroke="#FFE694"
                  strokeWidth={Math.max(1.5, s.w - pullPx * 0.018)}
                  strokeLinecap="round"
                  fill="none"
                  opacity={0.92}
                />
              ))}
            </svg>
          )}

          <div
            style={{
              position: 'absolute',
              inset: 0,
              clipPath: 'polygon(50% 50%, 100% 25%, 100% 78%)',
              transform: `translateX(${pullPx}px)`,
              transition: 'transform 60ms linear',
              zIndex: 4,
            }}
          >
            <FoodVisual
              model={modelKey}
              alt=""
              style={{
                width: '100%',
                height: '100%',
                objectFit: 'contain',
                filter: 'drop-shadow(0 18px 22px rgba(0,0,0,0.4))',
              }}
            />
          </div>
        </div>
      </div>

      {/* Mobile controls & Right cheese stretch readout */}
      <div
        style={{
          position: 'relative',
          zIndex: 10,
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'flex-end',
          alignItems: isMobile ? 'stretch' : 'flex-end',
          color: '#FDF7EC',
          paddingRight: isMobile ? 0 : 22,
          gap: isMobile ? 12 : 0,
        }}
      >
        {isMobile && (
          <>
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, fontWeight: 800, marginBottom: 4 }}>
                <span>PULL SLICE / CHEESE</span>
                <span>{cheeseCm} cm</span>
              </div>
              <input
                type="range"
                min={0}
                max={60}
                value={cheeseCm}
                onChange={(e) => setCheeseCm(Number(e.target.value))}
                style={{ width: '100%', accentColor: '#FDE8C8', cursor: 'pointer' }}
              />
            </div>

            <div style={{ display: 'flex', gap: 8 }}>
              {PIZZAS.map((p, i) => {
                const active = i === pizzaIdx;
                const thumbKey =
                  p.variant === 'white' ? 'white-pizza' : p.variant === 'burnt' ? 'burnt-pizza' : 'pizza';
                return (
                  <button
                    key={p.id}
                    onClick={() => setPizzaIdx(i)}
                    style={{
                      flex: 1,
                      background: active ? '#FDF7EC' : 'rgba(253,247,236,0.2)',
                      color: active ? '#2B130C' : '#FDF7EC',
                      border: 'none',
                      borderRadius: 10,
                      padding: '6px 4px',
                      cursor: 'pointer',
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      gap: 2,
                    }}
                  >
                    <FoodVisual model={thumbKey} alt={p.name} style={{ width: 38, height: 38, objectFit: 'contain' }} />
                    <span style={{ fontSize: 10.5, fontWeight: 800 }}>{p.name}</span>
                  </button>
                );
              })}
            </div>
          </>
        )}

        {!isMobile && (
          <>
            <div
              style={{
                position: 'absolute',
                right: 0,
                top: 24,
                bottom: 80,
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                pointerEvents: 'none',
              }}
            >
              {Array.from({ length: 24 }).map((_, i) => (
                <span
                  key={i}
                  style={{
                    width: i % 4 === 0 ? 18 : 10,
                    height: 2,
                    background: 'rgba(253,247,236,0.75)',
                    display: 'block',
                    marginLeft: 'auto',
                  }}
                />
              ))}
            </div>

            <div style={{ textAlign: 'right', marginBottom: 24 }}>
              <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'flex-end', gap: 6 }}>
                <span className="font-display" style={{ fontSize: 'clamp(48px, 6vw, 80px)', lineHeight: 0.9 }}>
                  {cheeseCm}
                </span>
                <span className="font-display" style={{ fontSize: 22 }}>
                  cm
                </span>
              </div>
              <p style={{ fontSize: 13.5, fontWeight: 700, opacity: 0.92 }}>of cheese, and counting</p>
            </div>
          </>
        )}

        <div style={{ display: 'flex', alignItems: 'center', justifyContent: isMobile ? 'space-between' : 'flex-end', gap: 16 }}>
          <span className="font-display" style={{ fontSize: isMobile ? 32 : 'clamp(30px, 3.6vw, 44px)' }}>
            ₹{pizza.price}
          </span>
          <button
            onClick={() =>
              addItem({
                id: pizza.id,
                name: pizza.name,
                weight: pizza.weight,
                price: pizza.price,
                packType: 'pizza',
              })
            }
            className="btn-tactile"
            style={{
              background: '#FDF7EC',
              color: '#2B130C',
              border: 'none',
              borderRadius: 14,
              padding: isMobile ? '13px 20px' : '15px 22px',
              fontSize: 15,
              fontWeight: 800,
              cursor: 'pointer',
              boxShadow: '0 8px 20px rgba(0,0,0,0.22)',
            }}
          >
            Add this pizza
          </button>
        </div>
      </div>
    </section>
  );
}
