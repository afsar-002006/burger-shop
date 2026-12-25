import React, { useState, useRef, useMemo } from 'react';
import { SCALE_ITEMS } from '../data/menuData';
import { buildKitchenScale, buildModelByName } from '../three/foodModels';
import { FoodVisual } from '../utils/cutout';
import { useOrder } from '../store/OrderContext';
import { soundFX } from '../utils/sound';
import { useIsMobile } from '../utils/useIsMobile';
import ThreeCanvas from './ThreeCanvas';

export default function ScaleSection() {
  const [tray, setTray] = useState([SCALE_ITEMS[0], SCALE_ITEMS[2]]);
  const { addManyItems } = useOrder();
  const isMobile = useIsMobile(860);
  const scaleRef = useRef(null);
  const droppedMeshesRef = useRef([]);
  const needleAngleRef = useRef(0);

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
      {SCALE_ITEMS.map((item) => (
        <button
          key={item.id}
          onClick={() => dropItem(item)}
          className="btn-tactile"
          style={{
            background: '#FDF7EC',
            border: 'none',
            borderRadius: 12,
            padding: isMobile ? '7px 6px' : '8px 8px 9px',
            cursor: 'pointer',
            display: 'flex',
            flexDirection: isMobile ? 'row' : 'column',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: isMobile ? 6 : 0,
            boxShadow: '0 6px 14px rgba(0,0,0,0.16)',
            textAlign: 'left',
          }}
        >
          <FoodVisual
            model={item.model}
            alt={item.name}
            style={{ width: isMobile ? 42 : 66, height: isMobile ? 42 : 66, objectFit: 'contain', flexShrink: 0 }}
          />
          <div
            style={{
              width: '100%',
              display: 'flex',
              flexDirection: isMobile ? 'column' : 'row',
              justifyContent: 'space-between',
              alignItems: isMobile ? 'flex-start' : 'baseline',
              marginTop: isMobile ? 0 : 4,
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
      ))}
    </div>
  );

  const scaleCanvas = (
    <div style={{ position: 'relative', zIndex: 5, height: isMobile ? 260 : '70vh', minHeight: isMobile ? 240 : 420 }}>
      <ThreeCanvas
        cameraPos={[0, 2.35, 5.4]}
        lookAt={[0, 1.55, 0]}
        fov={38}
        className="w-full h-full"
        onSetup={(ctx) => {
          const scale = buildKitchenScale();
          scaleRef.current = scale;
          ctx.rootGroup.add(scale);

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

          droppedMeshesRef.current.forEach((m) => {
            const ty = m.userData.targetY || 0;
            m.position.y += (ty - m.position.y) * Math.min(1, dt * 11);
          });

          const targetAngle = -(Math.min(totalWeight, 2900) / 3000) * Math.PI * 2;
          needleAngleRef.current += (targetAngle - needleAngleRef.current) * Math.min(1, dt * 6);
          scale.userData.needlePivot.rotation.z = needleAngleRef.current;

          const panDip = Math.min(0.14, (totalWeight / 3000) * 0.14);
          scale.userData.panGroup.position.y += (1.95 - panDip - scale.userData.panGroup.position.y) * Math.min(1, dt * 8);

          ctx.rootGroup.rotation.y += (ctx.pointer.targetRotY - ctx.rootGroup.rotation.y) * 0.08;
        }}
      />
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

          {scaleCanvas}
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

          {scaleCanvas}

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
