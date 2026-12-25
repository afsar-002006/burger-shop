import React, { useState, useRef, useMemo } from 'react';
import { SCALE_ITEMS } from '../data/menuData';
import { buildKitchenScale, buildModelByName } from '../three/foodModels';
import { FoodVisual } from '../utils/cutout';
import { useOrder } from '../store/OrderContext';
import { soundFX } from '../utils/sound';
import ThreeCanvas from './ThreeCanvas';

export default function ScaleSection() {
  const [tray, setTray] = useState([
    SCALE_ITEMS[0], // Pre-loaded starter item or empty? Let's start with Uniq Double + Fries so scale needle is alive!
    SCALE_ITEMS[2],
  ]);
  const { addManyItems } = useOrder();
  const scaleRef = useRef(null);
  const droppedMeshesRef = useRef([]);
  const needleAngleRef = useRef(0);

  const totalWeight = tray.reduce((s, i) => s + i.weight, 0);
  const rawPrice = tray.reduce((s, i) => s + i.price, 0);

  // Detect combo match on the scale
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

  const dropItem = (item) => {
    soundFX.playLand();
    setTray((prev) => [...prev, item]);
    const scaleObj = scaleRef.current;
    if (scaleObj) {
      const holder = scaleObj.userData.foodHolder;
      const mesh = buildModelByName(item.model, 0.56);
      const count = holder.children.length;
      const ang = count * 2.1;
      const rad = count === 0 ? 0 : 0.45 + (count % 3) * 0.22;
      mesh.position.set(Math.cos(ang) * rad, 3.2, Math.sin(ang) * rad);
      mesh.userData.targetY = Math.floor(count / 4) * 0.48;
      holder.add(mesh);
      droppedMeshesRef.current.push(mesh);
    }
  };

  const clearPan = () => {
    soundFX.playPop();
    setTray([]);
    const scaleObj = scaleRef.current;
    if (scaleObj) {
      const holder = scaleObj.userData.foodHolder;
      while (holder.children.length > 0) holder.remove(holder.children[0]);
      droppedMeshesRef.current = [];
    }
  };

  return (
    <section
      id="scale"
      style={{
        position: 'relative',
        minHeight: '100vh',
        backgroundColor: '#E59F00',
        overflow: 'hidden',
        padding: '84px 36px 36px',
        display: 'grid',
        gridTemplateColumns: 'minmax(260px, 340px) 1fr minmax(250px, 340px)',
        alignItems: 'center',
        gap: 24,
      }}
    >
      <div className="leaf-shadows" />
      <div className="wall-vignette" />

      {/* Left: Title + 3x3 food grid */}
      <div style={{ position: 'relative', zIndex: 10 }}>
        <h2 className="font-display" style={{ fontSize: 'clamp(34px, 4vw, 50px)', lineHeight: 0.95, color: '#2B130C' }}>
          Pile it up.
        </h2>
        <p style={{ marginTop: 6, marginBottom: 16, fontSize: 14, fontWeight: 600, color: '#2B130C' }}>
          Tap a thing. It drops. The scale does the talking.
        </p>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 10 }}>
          {SCALE_ITEMS.map((item) => (
            <button
              key={item.id}
              onClick={() => dropItem(item)}
              className="btn-tactile"
              style={{
                background: '#FDF7EC',
                border: 'none',
                borderRadius: 12,
                padding: '8px 8px 9px',
                cursor: 'pointer',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                alignItems: 'center',
                boxShadow: '0 6px 14px rgba(0,0,0,0.16)',
                textAlign: 'left',
              }}
            >
              <FoodVisual
                model={item.model}
                alt={item.name}
                style={{ width: 66, height: 66, objectFit: 'contain' }}
              />
              <div
                style={{
                  width: '100%',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'baseline',
                  marginTop: 4,
                  fontSize: 11,
                  fontWeight: 800,
                  color: '#2B130C',
                }}
              >
                <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{item.name}</span>
                <span>₹{item.price}</span>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Center: 3D Kitchen Scale */}
      <div style={{ position: 'relative', zIndex: 5, height: '70vh', minHeight: 420 }}>
        <ThreeCanvas
          cameraPos={[0, 2.35, 5.4]}
          lookAt={[0, 1.55, 0]}
          fov={38}
          className="w-full h-full"
          onSetup={(ctx) => {
            const scale = buildKitchenScale();
            scaleRef.current = scale;
            ctx.rootGroup.add(scale);

            // Place initial items
            const holder = scale.userData.foodHolder;
            tray.forEach((item, count) => {
              const mesh = buildModelByName(item.model, 0.56);
              const ang = count * 2.1;
              const rad = count === 0 ? 0 : 0.45;
              mesh.position.set(Math.cos(ang) * rad, 0, Math.sin(ang) * rad);
              mesh.userData.targetY = 0;
              holder.add(mesh);
              droppedMeshesRef.current.push(mesh);
            });
          }}
          onFrame={(ctx, elapsed, dt) => {
            const scale = scaleRef.current;
            if (!scale) return;

            // Animate dropped food falling to pan
            droppedMeshesRef.current.forEach((m) => {
              const ty = m.userData.targetY || 0;
              m.position.y += (ty - m.position.y) * Math.min(1, dt * 11);
            });

            // Smooth needle swing (0..3000g -> 0..2PI clockwise -> negative Z rotation)
            const targetAngle = -(Math.min(totalWeight, 2900) / 3000) * Math.PI * 2;
            needleAngleRef.current += (targetAngle - needleAngleRef.current) * Math.min(1, dt * 6);
            scale.userData.needlePivot.rotation.z = needleAngleRef.current;

            // Slight spring compression of pan under weight
            const panDip = Math.min(0.14, (totalWeight / 3000) * 0.14);
            scale.userData.panGroup.position.y += (1.95 - panDip - scale.userData.panGroup.position.y) * Math.min(1, dt * 8);

            ctx.rootGroup.rotation.y += (ctx.pointer.targetRotY - ctx.rootGroup.rotation.y) * 0.08;
          }}
        />
      </div>

      {/* Right: Weight readout & Add all */}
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

        <div
          style={{
            marginTop: 22,
            display: 'flex',
            alignItems: 'baseline',
            justifyContent: 'flex-end',
            gap: 12,
          }}
        >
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
            onClick={() => {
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
            }}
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
    </section>
  );
}
