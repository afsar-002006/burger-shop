import React, { useState, useMemo } from 'react';
import { SCALE_ITEMS } from '../data/menuData';
import { FoodVisual } from '../utils/cutout';
import { useOrder } from '../store/OrderContext';
import { soundFX } from '../utils/sound';
import { useIsMobile } from '../utils/useIsMobile';

const PAN_SLOTS = [
  { x: 0, y: 8, w: 128, z: 4 },
  { x: -102, y: -14, w: 86, z: 2 },
  { x: 102, y: -14, w: 86, z: 2 },
  { x: -58, y: 18, w: 104, z: 5 },
  { x: 64, y: 16, w: 104, z: 5 },
  { x: 12, y: -48, w: 108, z: 6 },
  { x: -64, y: -38, w: 94, z: 3 },
  { x: 68, y: -38, w: 94, z: 3 },
];

export default function ScaleSection() {
  // Pre-load The Crunch items on the pan initially like 11-scale.jpg or start with starter pile
  const [tray, setTray] = useState([
    SCALE_ITEMS[6],
    SCALE_ITEMS[0],
    SCALE_ITEMS[3],
    SCALE_ITEMS[2],
    SCALE_ITEMS[4],
    SCALE_ITEMS[5],
  ]);
  const { addManyItems } = useOrder();
  const isMobile = useIsMobile(860);

  const totalWeight = tray.reduce((s, i) => s + i.weight, 0);
  const rawPrice = tray.reduce((s, i) => s + i.price, 0);

  const comboMatch = useMemo(() => {
    const ids = tray.map((i) => i.id);
    const has = (id) => ids.includes(id);
    if (has('sc-bucket') && has('sc-wings') && has('sc-nuggets') && has('sc-fries') && has('sc-cola')) {
      return { name: 'The Crunch', discount: 186 };
    }
    if (has('sc-double') && has('sc-fries') && has('sc-cola')) {
      return { name: 'The Double', discount: 48 };
    }
    if (has('sc-slice') && has('sc-fries') && has('sc-cola')) {
      return { name: 'Slice & Sip', discount: 35 };
    }
    return null;
  }, [tray]);

  const finalPrice = comboMatch ? Math.max(0, rawPrice - comboMatch.discount) : rawPrice;
  const needleDeg = Math.min(340, (totalWeight / 3000) * 360);

  const dropItem = (item) => {
    soundFX.playLand();
    setTray((prev) => [...prev, { ...item, _dropId: `${item.id}-${Date.now()}-${Math.random()}` }]);
  };

  const clearPan = () => {
    soundFX.playPop();
    setTray([]);
  };

  const handleAddAll = () => {
    if (tray.length === 0) return;
    if (comboMatch) {
      addManyItems(
        [
          {
            id: `tray-combo-${Date.now()}`,
            name: `${comboMatch.name} (Scale Tray)`,
            weight: totalWeight,
            price: finalPrice,
            packType: tray.some((t) => t.packType === 'pizza') ? 'pizza' : 'bag',
          },
        ],
        `+ ${comboMatch.name} saved ₹${comboMatch.discount}!`
      );
    } else {
      addManyItems(tray, `+ ${tray.length} tray items (${totalWeight} g)`);
    }
    clearPan();
  };

  const foodGrid = (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: isMobile ? 8 : 10 }}>
      {SCALE_ITEMS.map((item) => {
        const modelKey = item.model === 'burger' ? 'burger-double-clean' : item.model;
        return (
          <button
            key={item.id}
            onClick={() => dropItem(item)}
            className="btn-tactile"
            style={{
              background: '#FCE19C',
              border: 'none',
              borderRadius: 12,
              padding: isMobile ? '7px 6px' : '9px 9px 10px',
              cursor: 'pointer',
              display: 'flex',
              flexDirection: isMobile ? 'row' : 'column',
              justifyContent: 'space-between',
              alignItems: 'center',
              gap: isMobile ? 6 : 4,
              boxShadow: '0 6px 14px rgba(0,0,0,0.14)',
              textAlign: 'left',
            }}
          >
            <FoodVisual
              model={modelKey}
              alt={item.name}
              style={{ width: isMobile ? 42 : 70, height: isMobile ? 42 : 66, objectFit: 'contain', flexShrink: 0 }}
            />
            <div
              style={{
                width: '100%',
                display: 'flex',
                flexDirection: isMobile ? 'column' : 'row',
                justifyContent: 'space-between',
                alignItems: isMobile ? 'flex-start' : 'baseline',
                fontSize: isMobile ? 10.5 : 11,
                fontWeight: 800,
                color: '#2B130C',
                overflow: 'hidden',
              }}
            >
              <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: '100%' }}>
                {item.name}
              </span>
              <span>₹{item.price}</span>
            </div>
          </button>
        );
      })}
    </div>
  );

  const scaleStage = (
    <div
      style={{
        position: 'relative',
        zIndex: 5,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'flex-end',
        minHeight: isMobile ? 255 : 440,
        paddingTop: isMobile ? 30 : 80,
      }}
    >
      {/* Brushed steel pan & dropped photorealistic items */}
      <div
        style={{
          position: 'relative',
          width: isMobile ? 260 : 410,
          height: 36,
          marginBottom: -12,
          zIndex: 6,
          transform: `translateY(${Math.min(10, (totalWeight / 3000) * 10)}px)`,
          transition: 'transform 220ms cubic-bezier(0.22, 1.4, 0.36, 1)',
        }}
      >
        {/* Dropped food pile on the pan */}
        {tray.map((item, idx) => {
          const slot = PAN_SLOTS[idx % PAN_SLOTS.length];
          const extraLevel = Math.floor(idx / PAN_SLOTS.length) * 28;
          const scaleFactor = isMobile ? 0.62 : 1;
          const modelKey = item.model === 'burger' ? 'burger-double-clean' : item.model;
          return (
            <div
              key={item._dropId || `${item.id}-${idx}`}
              style={{
                position: 'absolute',
                left: '50%',
                bottom: 14,
                width: slot.w * scaleFactor,
                zIndex: slot.z + Math.floor(idx / PAN_SLOTS.length) * 8,
                transform: `translate(calc(-50% + ${slot.x * scaleFactor}px), ${(slot.y - extraLevel) * scaleFactor}px)`,
                animation: 'scaleDrop 320ms cubic-bezier(0.22, 1.35, 0.36, 1) both',
                pointerEvents: 'none',
              }}
            >
              <FoodVisual
                model={modelKey}
                alt=""
                style={{
                  width: '100%',
                  height: 'auto',
                  filter: 'drop-shadow(0 10px 14px rgba(20,5,0,0.38))',
                }}
              />
            </div>
          );
        })}

        {/* Brushed steel platter rim */}
        <div
          style={{
            position: 'relative',
            width: '100%',
            height: '100%',
            borderRadius: '50%',
            background: 'linear-gradient(to bottom, #EAECEF 0%, #B4BCC6 62%, #6E7680 100%)',
            boxShadow: '0 14px 20px rgba(0,0,0,0.32), inset 0 2px 4px rgba(255,255,255,0.8)',
            zIndex: 3,
          }}
        />
      </div>

      {/* Real red kitchen scale body + crisp live SVG dial */}
      <div style={{ position: 'relative', width: isMobile ? 210 : 300, zIndex: 4 }}>
        <img
          src="/assets/items/scale-body.png"
          alt="Uniq Burger Kitchen Scale"
          style={{
            width: '100%',
            height: 'auto',
            display: 'block',
            filter: 'drop-shadow(0 18px 26px rgba(40,12,0,0.38))',
          }}
        />

        {/* Crisp SVG rotating dial needle aligned over the scale dial center */}
        <svg
          viewBox="0 0 200 200"
          style={{
            position: 'absolute',
            left: '21.5%',
            top: '23%',
            width: '57%',
            height: '62%',
            pointerEvents: 'none',
          }}
        >
          <circle cx="100" cy="100" r="88" fill="#F2E4CE" />
          <circle cx="100" cy="100" r="84" fill="none" stroke="#3B2319" strokeWidth="1.5" opacity="0.25" />
          {Array.from({ length: 60 }).map((_, i) => {
            const ang = (i / 60) * Math.PI * 2 - Math.PI / 2;
            const major = i % 5 === 0;
            const r1 = major ? 69 : 74;
            const r2 = 82;
            return (
              <line
                key={i}
                x1={100 + Math.cos(ang) * r1}
                y1={100 + Math.sin(ang) * r1}
                x2={100 + Math.cos(ang) * r2}
                y2={100 + Math.sin(ang) * r2}
                stroke="#2B130C"
                strokeWidth={major ? 2.4 : 1}
              />
            );
          })}
          {[
            { g: 0, text: '0' },
            { g: 500, text: '500' },
            { g: 1000, text: '1 kg' },
            { g: 1500, text: '1.5' },
            { g: 2000, text: '2 kg' },
            { g: 2500, text: '2.5' },
          ].map(({ g, text }) => {
            const ang = (g / 3000) * Math.PI * 2 - Math.PI / 2;
            return (
              <text
                key={text}
                x={100 + Math.cos(ang) * 53}
                y={100 + Math.sin(ang) * 53}
                textAnchor="middle"
                dominantBaseline="middle"
                fill="#2B130C"
                fontWeight="900"
                fontSize="11.5"
                fontFamily="Arial Black, sans-serif"
              >
                {text}
              </text>
            );
          })}
          <text x="100" y="130" textAnchor="middle" fill="#B51E14" fontWeight="900" fontSize="9.5" fontFamily="Arial Black, sans-serif">
            UNIQ
          </text>
          <text x="100" y="140" textAnchor="middle" fill="#B51E14" fontWeight="900" fontSize="7" fontFamily="Arial Black, sans-serif">
            BURGER
          </text>
          <g
            style={{
              transformOrigin: '100px 100px',
              transform: `rotate(${needleDeg}deg)`,
              transition: 'transform 380ms cubic-bezier(0.22, 1.35, 0.36, 1)',
            }}
          >
            <polygon points="97,104 103,104 101,26 99,26" fill="#CF1E14" />
            <circle cx="100" cy="100" r="7.5" fill="#B51E14" />
          </g>
        </svg>
      </div>

      <style>{`
        @keyframes scaleDrop {
          0% { opacity: 0; margin-bottom: 90px; }
          100% { opacity: 1; margin-bottom: 0; }
        }
      `}</style>
    </div>
  );

  return (
    <section
      id="scale"
      style={{
        position: 'relative',
        minHeight: '100svh',
        backgroundColor: '#E59F00',
        overflow: 'hidden',
        padding: isMobile ? '72px 14px 24px' : '84px 36px 36px',
        display: 'grid',
        gridTemplateColumns: isMobile ? '1fr' : 'minmax(260px, 340px) 1fr minmax(250px, 340px)',
        alignItems: 'center',
        gap: isMobile ? 12 : 24,
      }}
    >
      <div className="leaf-shadows" />
      <div className="wall-vignette" />

      {isMobile ? (
        <>
          <div style={{ position: 'relative', zIndex: 10, color: '#2B130C' }}>
            <h2 className="font-display" style={{ fontSize: 34, lineHeight: 0.95 }}>
              Pile it up.
            </h2>
            <div className="font-display" style={{ fontSize: 36, lineHeight: 1, marginTop: 4 }}>
              {totalWeight.toLocaleString()} g
            </div>
            <p style={{ marginTop: 4, fontSize: 13, fontWeight: 700 }}>
              {comboMatch
                ? `That is ${comboMatch.name}. You just saved ₹${comboMatch.discount}.`
                : tray.length === 0
                ? 'Tap a food to drop it on the pan.'
                : `${tray.length} item${tray.length > 1 ? 's' : ''} piled on the pan.`}
            </p>
          </div>

          {scaleStage}
          <div style={{ position: 'relative', zIndex: 10 }}>{foodGrid}</div>

          <div
            style={{
              position: 'relative',
              zIndex: 10,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 10,
              color: '#2B130C',
              marginTop: 4,
            }}
          >
            <div>
              {comboMatch && (
                <div style={{ fontSize: 14, fontWeight: 700, textDecoration: 'line-through', opacity: 0.6 }}>
                  ₹{rawPrice.toLocaleString()}
                </div>
              )}
              <div className="font-display" style={{ fontSize: 32, lineHeight: 1 }}>
                ₹{finalPrice.toLocaleString()}
              </div>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <button
                onClick={clearPan}
                style={{
                  background: 'transparent',
                  border: 'none',
                  fontSize: 14,
                  fontWeight: 800,
                  color: '#2B130C',
                  cursor: 'pointer',
                  padding: '10px 6px',
                }}
              >
                Clear
              </button>
              <button
                disabled={tray.length === 0}
                onClick={handleAddAll}
                className="btn-tactile"
                style={{
                  background: tray.length === 0 ? 'rgba(43,19,12,0.3)' : '#2B130C',
                  color: '#FDF7EC',
                  border: 'none',
                  borderRadius: 12,
                  padding: '13px 18px',
                  fontSize: 14,
                  fontWeight: 800,
                  cursor: tray.length === 0 ? 'not-allowed' : 'pointer',
                }}
              >
                Add all of it
              </button>
            </div>
          </div>
        </>
      ) : (
        <>
          <div style={{ position: 'relative', zIndex: 10 }}>
            <h2 className="font-display" style={{ fontSize: 'clamp(34px, 4vw, 50px)', lineHeight: 0.95, color: '#2B130C' }}>
              Pile it up.
            </h2>
            <p style={{ marginTop: 6, marginBottom: 16, fontSize: 14, fontWeight: 600, color: '#2B130C' }}>
              Tap a thing. It drops. The scale does the talking.
            </p>
            {foodGrid}
          </div>

          {scaleStage}

          <div style={{ position: 'relative', zIndex: 10, textAlign: 'right', color: '#2B130C' }}>
            <div className="font-display" style={{ fontSize: 'clamp(42px, 5.2vw, 72px)', lineHeight: 0.95 }}>
              {totalWeight.toLocaleString()} g
            </div>

            <p style={{ marginTop: 8, fontSize: 15, fontWeight: 700, minHeight: 24 }}>
              {comboMatch
                ? `That is ${comboMatch.name}. You just saved ₹${comboMatch.discount}.`
                : tray.length === 0
                ? 'The pan is empty. Tap something to weigh it.'
                : `${tray.length} item${tray.length > 1 ? 's' : ''} piled on the pan.`}
            </p>

            <div style={{ marginTop: 22, display: 'flex', alignItems: 'baseline', justifyContent: 'flex-end', gap: 12 }}>
              {comboMatch && (
                <span style={{ fontSize: 22, fontWeight: 700, textDecoration: 'line-through', opacity: 0.55 }}>
                  ₹{rawPrice.toLocaleString()}
                </span>
              )}
              <span className="font-display" style={{ fontSize: 'clamp(34px, 4vw, 52px)' }}>
                ₹{finalPrice.toLocaleString()}
              </span>
            </div>

            <div style={{ marginTop: 18, display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: 16 }}>
              <button
                onClick={clearPan}
                style={{
                  background: 'transparent',
                  border: 'none',
                  fontSize: 15,
                  fontWeight: 800,
                  color: '#2B130C',
                  cursor: 'pointer',
                  padding: '10px 8px',
                }}
              >
                Clear
              </button>
              <button
                disabled={tray.length === 0}
                onClick={handleAddAll}
                className="btn-tactile"
                style={{
                  background: tray.length === 0 ? 'rgba(43,19,12,0.3)' : '#2B130C',
                  color: '#FDF7EC',
                  border: 'none',
                  borderRadius: 14,
                  padding: '15px 26px',
                  fontSize: 15,
                  fontWeight: 800,
                  cursor: tray.length === 0 ? 'not-allowed' : 'pointer',
                  boxShadow: '0 8px 20px rgba(0,0,0,0.2)',
                }}
              >
                Add all of it
              </button>
            </div>
          </div>
        </>
      )}
    </section>
  );
}
