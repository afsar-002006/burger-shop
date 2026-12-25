import React, { useEffect, useState } from 'react';

export default function Preloader({ onDone }) {
  const [stage, setStage] = useState(0); // 0: heel, 1: BURGER, 2: UNIQ + burst, 3: fly up

  useEffect(() => {
    const t1 = setTimeout(() => setStage(1), 200);
    const t2 = setTimeout(() => setStage(2), 460);
    const t3 = setTimeout(() => setStage(3), 880);
    const t4 = setTimeout(() => onDone(), 1200);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
      clearTimeout(t4);
    };
  }, [onDone]);

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 100,
        backgroundColor: '#FFFFFF',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        pointerEvents: stage === 3 ? 'none' : 'auto',
        opacity: stage === 3 ? 0 : 1,
        transition: 'opacity 420ms ease',
      }}
    >
      <div
        style={{
          position: 'relative',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          transform: stage === 3 ? 'translate(-38vw, -43vh) scale(0.45)' : 'translate(0, 0) scale(1)',
          transition: 'transform 460ms cubic-bezier(0.22, 1, 0.36, 1)',
        }}
      >
        {/* Confetti burst */}
        {stage >= 2 && (
          <div style={{ position: 'absolute', inset: -40, pointerEvents: 'none' }}>
            {[
              { x: -62, y: -25, c: '#CF1F14', r: -25 },
              { x: 64, y: -30, c: '#58A829', r: 22 },
              { x: -75, y: 12, c: '#F5B81D', r: 15 },
              { x: 75, y: 14, c: '#F5B81D', r: -18 },
              { x: -45, y: -48, c: '#58A829', r: 45 },
              { x: 48, y: -46, c: '#CF1F14', r: -42 },
            ].map((p, i) => (
              <span
                key={i}
                style={{
                  position: 'absolute',
                  left: '50%',
                  top: '50%',
                  width: i % 2 === 0 ? 12 : 18,
                  height: i % 2 === 0 ? 12 : 6,
                  borderRadius: 99,
                  background: p.c,
                  transform: `translate(${p.x}px, ${p.y}px) rotate(${p.r}deg)`,
                  opacity: stage === 3 ? 0 : 1,
                  transition: 'all 360ms cubic-bezier(0.2, 1.4, 0.4, 1)',
                }}
              />
            ))}
          </div>
        )}

        {/* Top UNIQ word */}
        <div
          className="font-display"
          style={{
            fontSize: 48,
            lineHeight: 0.9,
            color: '#2B2B2B',
            transform: stage >= 2 ? 'translateY(0) scale(1)' : 'translateY(-38px) scale(0.7)',
            opacity: stage >= 2 ? 1 : 0,
            transition: 'all 320ms cubic-bezier(0.2, 1.45, 0.4, 1)',
          }}
        >
          UNIQ
        </div>

        {/* BURGER patty layer */}
        <div
          className="font-display"
          style={{
            fontSize: 30,
            lineHeight: 1.05,
            color: '#2B2B2B',
            transform: stage >= 1 ? 'translateY(0)' : 'translateY(-22px)',
            opacity: stage >= 1 ? 1 : 0,
            transition: 'all 280ms cubic-bezier(0.2, 1.4, 0.4, 1)',
          }}
        >
          BURGER
        </div>

        {/* Bottom bun matching 02-preloader */}
        <div
          style={{
            marginTop: 4,
            width: 144,
            height: 24,
            borderRadius: '8px 8px 16px 16px',
            background: '#2B2B2B',
            position: 'relative',
            transform: stage >= 0 ? 'scaleX(1)' : 'scaleX(0.4)',
            transition: 'transform 250ms ease',
          }}
        >
          <span
            style={{
              position: 'absolute',
              right: 26,
              top: -4,
              width: 24,
              height: 10,
              borderRadius: '0 0 12px 12px',
              background: '#FFFFFF',
            }}
          />
          {stage >= 2 && (
            <span
              style={{
                position: 'absolute',
                right: -22,
                bottom: 0,
                fontSize: 16,
                fontWeight: 800,
                color: '#2B2B2B',
              }}
            >
              ®
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
