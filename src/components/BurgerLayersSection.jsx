import React, { useState, useEffect, useRef } from 'react';
import { BURGER_LAYERS } from '../data/menuData';
import { buildBurgerLayer } from '../three/foodModels';
import { useOrder } from '../store/OrderContext';
import { soundFX } from '../utils/sound';
import { useIsMobile } from '../utils/useIsMobile';
import ThreeCanvas from './ThreeCanvas';

export default function BurgerLayersSection() {
  const [count, setCount] = useState(6);
  const { addItem } = useOrder();
  const isMobile = useIsMobile(860);
  const sectionRef = useRef(null);
  const layerMeshesRef = useRef([]);

  const activeLayer = BURGER_LAYERS[Math.max(0, count - 1)];
  const currentWeight = BURGER_LAYERS.slice(0, count).reduce((acc, l) => acc + l.weight, 0);

  useEffect(() => {
    if (isMobile) return;
    const onScroll = () => {
      const el = sectionRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const scrollable = el.offsetHeight - window.innerHeight;
      if (scrollable <= 0) return;
      const progress = Math.max(0, Math.min(1, -rect.top / scrollable));
      if (rect.top <= window.innerHeight * 0.35 && rect.bottom >= window.innerHeight * 0.35) {
        const nextCount = Math.max(1, Math.min(BURGER_LAYERS.length, Math.round(progress * 10) + 1));
        setCount((prev) => {
          if (nextCount > prev) soundFX.playLand();
          return nextCount;
        });
      }
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [isMobile]);

  useEffect(() => {
    let y = 0;
    layerMeshesRef.current.forEach((item, idx) => {
      if (!item) return;
      const h = item.mesh.userData.height || 0.2;
      item.targetY = idx < count ? y + h * 0.5 : 4.6 + idx * 0.35;
      item.visible = idx < count;
      if (idx < count) y += h * 0.88;
    });
  }, [count]);

  return (
    <section
      id="burger-layers"
      ref={sectionRef}
      style={{
        position: 'relative',
        height: isMobile ? 'auto' : '220vh',
        minHeight: isMobile ? '100svh' : undefined,
        backgroundColor: '#E5B09B',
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
          padding: isMobile ? '72px 16px 24px' : '84px 36px 36px',
          gap: isMobile ? 12 : 0,
        }}
      >
        <div className="leaf-shadows" />
        <div className="wall-vignette" />

        {/* Giant background weight */}
        <div
          className="font-display"
          style={{
            position: 'absolute',
            top: isMobile ? 64 : 48,
            left: 0,
            right: 0,
            textAlign: 'center',
            pointerEvents: 'none',
            userSelect: 'none',
            fontSize: isMobile ? 'clamp(64px, 20vw, 110px)' : 'clamp(96px, 21vw, 290px)',
            lineHeight: 0.9,
            color: '#CF1E14',
          }}
        >
          {currentWeight} g
        </div>

        {/* Center 3D Burger + Layer Controls */}
        <div
          style={{
            position: 'relative',
            flex: 1,
            display: 'grid',
            gridTemplateColumns: isMobile ? '1fr' : '1fr minmax(260px, 320px)',
            alignItems: 'center',
            gap: isMobile ? 12 : 24,
            zIndex: 5,
          }}
        >
          <div style={{ height: isMobile ? 250 : '65vh', minHeight: isMobile ? 230 : 340 }}>
            <ThreeCanvas
              cameraPos={[0, 1.55, 4.7]}
              lookAt={[0, 0.95, 0]}
              fov={36}
              className="w-full h-full"
              onSetup={(ctx) => {
                const created = BURGER_LAYERS.map((layer, idx) => {
                  const mesh = buildBurgerLayer(layer.key);
                  mesh.position.y = idx < count ? idx * 0.2 : 5;
                  ctx.rootGroup.add(mesh);
                  return { mesh, targetY: 0, visible: idx < count };
                });
                layerMeshesRef.current = created;

                let y = 0;
                created.forEach((item, idx) => {
                  const h = item.mesh.userData.height || 0.2;
                  item.targetY = idx < count ? y + h * 0.5 : 4.8 + idx * 0.3;
                  item.mesh.position.y = item.targetY;
                  if (idx < count) y += h * 0.88;
                });
              }}
              onFrame={(ctx, elapsed, dt) => {
                layerMeshesRef.current.forEach((item) => {
                  if (!item) return;
                  item.mesh.visible = item.mesh.position.y < 4.1 || item.visible;
                  item.mesh.position.y += (item.targetY - item.mesh.position.y) * Math.min(1, dt * 11);
                });
                ctx.rootGroup.rotation.y +=
                  (ctx.pointer.targetRotY + Math.sin(elapsed * 0.45) * 0.14 - ctx.rootGroup.rotation.y) * 0.08;
                ctx.rootGroup.rotation.x += (ctx.pointer.targetRotX - ctx.rootGroup.rotation.x) * 0.08;
              }}
            />
          </div>

          {/* Right/Bottom layer selector */}
          <div
            style={{
              display: isMobile ? 'grid' : 'flex',
              gridTemplateColumns: isMobile ? '1fr 1fr' : undefined,
              flexDirection: isMobile ? undefined : 'column',
              gap: isMobile ? 6 : 3,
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
                    onClick={() => {
                      soundFX.playLand();
                      setCount(layer.origIdx + 1);
                    }}
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      padding: isMobile ? '6px 9px' : '6px 12px',
                      borderRadius: 6,
                      border: 'none',
                      cursor: 'pointer',
                      textAlign: 'left',
                      background: isCurrent ? '#A71E12' : isMobile ? 'rgba(253,247,236,0.35)' : 'transparent',
                      color: isCurrent ? '#FDF7EC' : isLanded ? '#2B130C' : 'rgba(43, 19, 12, 0.42)',
                      fontWeight: isCurrent ? 800 : 600,
                      fontSize: isMobile ? 11.5 : 13.5,
                      borderBottom: isCurrent || isMobile ? 'none' : '1px solid rgba(43,19,12,0.12)',
                      transition: 'all 180ms ease',
                    }}
                  >
                    <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', marginRight: 6 }}>
                      {layer.name}
                    </span>
                    <span style={{ flexShrink: 0 }}>{layer.weight}g</span>
                  </button>
                );
              })}

            <div
              style={{
                display: 'flex',
                gap: 8,
                marginTop: isMobile ? 4 : 10,
                gridColumn: isMobile ? 'span 2' : undefined,
              }}
            >
              <button
                onClick={() => {
                  soundFX.playLand();
                  setCount((c) => (c >= BURGER_LAYERS.length ? 1 : c + 1));
                }}
                className="btn-tactile"
                style={{
                  flex: 1,
                  padding: '9px 12px',
                  borderRadius: 10,
                  border: 'none',
                  background: '#2B130C',
                  color: '#FDF7EC',
                  fontWeight: 700,
                  fontSize: 12.5,
                  cursor: 'pointer',
                }}
              >
                {count >= BURGER_LAYERS.length ? 'Restart stack' : 'Drop next layer'}
              </button>
              <button
                onClick={() => {
                  soundFX.playLand();
                  setCount(BURGER_LAYERS.length);
                }}
                className="btn-tactile"
                style={{
                  padding: '9px 12px',
                  borderRadius: 10,
                  border: '1.5px solid #2B130C',
                  background: 'transparent',
                  color: '#2B130C',
                  fontWeight: 700,
                  fontSize: 12.5,
                  cursor: 'pointer',
                }}
              >
                Stack all
              </button>
            </div>
          </div>
        </div>

        {/* Bottom Left headline & add CTA */}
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
                fontSize: isMobile ? 28 : 'clamp(30px, 4vw, 52px)',
                lineHeight: 0.94,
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
            <p style={{ marginTop: 6, fontSize: 13.5, fontWeight: 600, color: '#2B130C' }}>
              <strong>{activeLayer.name}.</strong> {activeLayer.note}
            </p>
          </div>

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
              width: isMobile ? '100%' : 'auto',
              background: '#A71E12',
              color: '#FDF7EC',
              border: 'none',
              borderRadius: 14,
              padding: '14px 24px',
              fontSize: 15,
              fontWeight: 800,
              cursor: 'pointer',
              boxShadow: '0 8px 20px rgba(0,0,0,0.2)',
            }}
          >
            Add Uniq Double · ₹349
          </button>
        </div>
      </div>
    </section>
  );
}
