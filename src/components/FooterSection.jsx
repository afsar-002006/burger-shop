import React, { useRef, useEffect } from 'react';
import { FoodVisual } from '../utils/cutout';
import { useOrder } from '../store/OrderContext';
import { soundFX } from '../utils/sound';
import { useIsMobile } from '../utils/useIsMobile';

const PLAYGROUND_FOODS = [
  { model: 'bucket', xPct: 12, size: 170, mSize: 95, rot: -6 },
  { model: 'burger-double-clean', xPct: 24, size: 185, mSize: 105, rot: 4 },
  { model: 'lime', xPct: 40, size: 115, mSize: 70, rot: -8 },
  { model: 'cola', xPct: 47, size: 115, mSize: 70, rot: 6 },
  { model: 'wings', xPct: 55, size: 145, mSize: 82, rot: 5 },
  { model: 'fries-boat', xPct: 63, size: 155, mSize: 90, rot: -5 },
  { model: 'burger-crunch', xPct: 76, size: 160, mSize: 95, rot: -3 },
  { model: 'donut', xPct: 29, size: 135, mSize: 80, rot: 12, topRest: 40 },
  { model: 'slice', xPct: 79, size: 135, mSize: 80, rot: -18, topRest: 70 },
  { model: 'burger-garden', xPct: 90, size: 140, mSize: 82, rot: 8 },
];

export default function FooterSection() {
  const { scrollToSection } = useOrder();
  const isMobile = useIsMobile(860);
  const stageRef = useRef(null);
  const itemElsRef = useRef([]);
  const stateRef = useRef(
    PLAYGROUND_FOODS.map((f) => ({
      y: f.topRest || 220,
      vy: 0,
      vx: 0,
      dx: 0,
      rot: f.rot,
      vr: 0,
      restY: f.topRest || 220,
    }))
  );

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;

    let visible = false;
    const io = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting;
      },
      { threshold: 0.05 }
    );
    io.observe(stage);

    let rafId = 0;
    let last = performance.now();

    const tick = (now) => {
      rafId = requestAnimationFrame(tick);
      if (!visible) {
        last = now;
        return;
      }
      const dt = Math.min((now - last) / 1000, 0.04);
      last = now;

      stateRef.current.forEach((s, idx) => {
        const rest = isMobile ? (PLAYGROUND_FOODS[idx].topRest ? 25 : 150) : s.restY;
        if (Math.abs(s.vy) > 1 || Math.abs(s.vx) > 1 || s.y < rest - 0.5 || Math.abs(s.dx) > 0.5) {
          s.vy += 980 * dt;
          s.y += s.vy * dt;
          s.dx += s.vx * dt;
          s.rot += s.vr * dt;
          s.vx *= 0.96;
          s.vr *= 0.95;
          s.dx *= 0.97;

          if (s.y >= rest) {
            s.y = rest;
            if (Math.abs(s.vy) > 55) {
              s.vy = -s.vy * 0.42;
            } else {
              s.vy = 0;
            }
          }

          const el = itemElsRef.current[idx];
          if (el) {
            el.style.transform = `translate3d(${s.dx}px, ${s.y}px, 0) rotate(${s.rot}deg)`;
          }
        }
      });
    };

    rafId = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(rafId);
      io.disconnect();
    };
  }, [isMobile]);

  const knockAll = () => {
    soundFX.playLand();
    stateRef.current.forEach((s) => {
      s.vy = -(340 + Math.random() * 240);
      s.vx = (Math.random() - 0.5) * 180;
      s.vr = (Math.random() - 0.5) * 140;
    });
  };

  const knockOne = (idx, e) => {
    e.stopPropagation();
    soundFX.playPop();
    const s = stateRef.current[idx];
    s.vy = -(420 + Math.random() * 180);
    s.vx = (Math.random() - 0.5) * 260;
    s.vr = (Math.random() - 0.5) * 220;
  };

  return (
    <footer
      id="footer"
      onClick={knockAll}
      style={{
        position: 'relative',
        minHeight: isMobile ? '70svh' : '88vh',
        backgroundColor: '#E5C690',
        overflow: 'hidden',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        padding: isMobile ? '36px 16px 24px' : '48px 36px 28px',
        cursor: 'pointer',
      }}
    >
      <div className="leaf-shadows" />

      <div
        className="font-display"
        style={{
          position: 'absolute',
          inset: isMobile ? '6% 0 36%' : '8% 0 18%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          pointerEvents: 'none',
          userSelect: 'none',
        }}
      >
        <span
          style={{
            fontSize: isMobile ? 'clamp(94px, 28vw, 170px)' : 'clamp(130px, 28vw, 410px)',
            lineHeight: 0.85,
            color: '#CF1E14',
            textShadow: isMobile
              ? '0 10px 0 #9D130B, 0 20px 30px rgba(43,19,12,0.32)'
              : '0 20px 0 #9D130B, 0 34px 48px rgba(43,19,12,0.32)',
          }}
        >
          UNIQ
        </span>
      </div>

      {/* Interactive Food Playground */}
      <div ref={stageRef} style={{ position: 'relative', flex: 1, minHeight: isMobile ? 250 : 410, zIndex: 5 }}>
        {PLAYGROUND_FOODS.map((f, idx) => {
          const w = isMobile ? f.mSize : f.size;
          const rest = isMobile ? (f.topRest ? 25 : 150) : f.topRest || 220;
          return (
            <div
              key={idx}
              ref={(el) => (itemElsRef.current[idx] = el)}
              onMouseEnter={(e) => knockOne(idx, e)}
              onClick={(e) => knockOne(idx, e)}
              style={{
                position: 'absolute',
                left: `${f.xPct}%`,
                top: 0,
                width: w,
                marginLeft: -w / 2,
                transform: `translate3d(0px, ${rest}px, 0) rotate(${f.rot}deg)`,
                willChange: 'transform',
                cursor: 'grab',
              }}
            >
              <FoodVisual
                model={f.model}
                alt=""
                style={{
                  width: '100%',
                  height: 'auto',
                  filter: 'drop-shadow(0 18px 20px rgba(43,19,12,0.38))',
                }}
              />
            </div>
          );
        })}
      </div>

      {/* Quiet bottom links bar */}
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          position: 'relative',
          zIndex: 10,
          display: 'grid',
          gridTemplateColumns: isMobile ? '1fr' : 'repeat(auto-fit, minmax(180px, 1fr))',
          alignItems: 'center',
          gap: isMobile ? 14 : 20,
          color: '#2B130C',
          borderTop: '1px solid rgba(43,19,12,0.12)',
          paddingTop: 18,
          cursor: 'default',
        }}
      >
        <div>
          <p style={{ fontWeight: 800, fontSize: 15 }}>Go on, knock it about.</p>
          <p style={{ fontSize: 13.5, fontWeight: 600, opacity: 0.85 }}>Tap or hover the food, then order some.</p>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, auto)', gap: '6px 18px', fontSize: 13.5, fontWeight: 700 }}>
          {[
            ['Combos', 'combos'],
            ['Range', 'range'],
            ['Offers', 'offers'],
            ['Burger', 'burger-layers'],
            ['Build a tray', 'scale'],
            ['Bites', 'bites'],
            ['Menu', 'menu-book'],
            ['Pizza', 'pizza'],
          ].map(([label, id]) => (
            <button
              key={id}
              onClick={() => scrollToSection(id)}
              style={{
                background: 'transparent',
                border: 'none',
                textAlign: 'left',
                color: '#2B130C',
                fontWeight: 700,
                fontSize: 13.5,
                cursor: 'pointer',
              }}
            >
              {label}
            </button>
          ))}
        </div>

        <div style={{ fontSize: 13.5 }}>
          <div style={{ fontWeight: 800 }}>Open every day</div>
          <div style={{ fontWeight: 600, opacity: 0.85 }}>11 in the morning to 2 at night</div>
        </div>

        <div style={{ display: 'flex', justifyContent: isMobile ? 'stretch' : 'flex-end' }}>
          <button
            onClick={() => scrollToSection('order')}
            className="btn-tactile"
            style={{
              width: isMobile ? '100%' : 'auto',
              background: '#CF1E14',
              color: '#FDF7EC',
              border: 'none',
              borderRadius: 12,
              padding: '13px 22px',
              fontWeight: 800,
              fontSize: 14.5,
              cursor: 'pointer',
              boxShadow: '0 8px 18px rgba(0,0,0,0.18)',
            }}
          >
            Order now
          </button>
        </div>
      </div>
    </footer>
  );
}
