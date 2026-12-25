import React, { useState, useEffect } from 'react';
import { Minus, Plus, Check } from 'lucide-react';
import { FoodVisual } from '../utils/cutout';
import { useOrder } from '../store/OrderContext';
import { soundFX } from '../utils/sound';
import { useIsMobile } from '../utils/useIsMobile';

export default function OrderSection() {
  const { items, totalWeight, totalPrice, updateQty, clearOrder, addItem } = useOrder();
  const isMobile = useIsMobile(860);
  const [mode, setMode] = useState('pickup');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [packState, setPackState] = useState('idle');
  const [tickedCount, setTickedCount] = useState(0);
  const [orderNumber, setOrderNumber] = useState(264);

  const handlePlaceOrder = (e) => {
    e.preventDefault();
    if (items.length === 0 || packState !== 'idle') return;
    soundFX.playLand();
    setOrderNumber(Math.floor(200 + Math.random() * 700));
    setPackState('packing');
    setTickedCount(0);
  };

  useEffect(() => {
    if (packState !== 'packing') return;
    if (tickedCount < items.length) {
      const t = setTimeout(() => {
        soundFX.playStamp();
        setTickedCount((c) => c + 1);
      }, 260);
      return () => clearTimeout(t);
    } else {
      const t = setTimeout(() => {
        soundFX.playScaleDing();
        setPackState('packed');
      }, 340);
      return () => clearTimeout(t);
    }
  }, [packState, tickedCount, items.length]);

  const startNewOrder = () => {
    clearOrder();
    setPackState('idle');
    setTickedCount(0);
  };

  const isPacked = packState === 'packed';

  return (
    <section
      id="order"
      style={{
        position: 'relative',
        minHeight: '100svh',
        backgroundColor: '#CF1F14',
        overflow: 'hidden',
        padding: isMobile ? '72px 14px 28px' : '88px 36px 40px',
        display: 'grid',
        gridTemplateColumns: isMobile ? '1fr' : '1fr minmax(300px, 370px) minmax(270px, 340px)',
        alignItems: 'center',
        gap: isMobile ? 20 : 28,
      }}
    >
      <div className="leaf-shadows" />
      <div className="wall-vignette" />

      {/* Photorealistic Kraft UNIQ BURGER Bag + Pizza Box */}
      <div
        style={{
          position: 'relative',
          zIndex: 5,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'flex-end',
          minHeight: isMobile ? 250 : 420,
          paddingTop: isMobile ? 12 : 28,
        }}
      >
        {isPacked ? (
          <div style={{ position: 'relative', width: isMobile ? 300 : 430, animation: 'packPop 380ms cubic-bezier(0.22, 1.3, 0.36, 1) both' }}>
            <img
              src="/assets/items/order-bag-packed.png"
              alt="All packed order"
              style={{
                width: '100%',
                height: 'auto',
                display: 'block',
                filter: 'drop-shadow(0 24px 32px rgba(25,4,0,0.45))',
              }}
            />
          </div>
        ) : (
          <div style={{ position: 'relative', width: isMobile ? 245 : 320, display: 'flex', alignItems: 'flex-end', justifyContent: 'center' }}>
            <img
              src="/assets/items/order-bag-open.png"
              alt="Uniq Burger paper bag"
              style={{
                width: '100%',
                height: 'auto',
                display: 'block',
                filter: 'drop-shadow(0 24px 32px rgba(25,4,0,0.45))',
              }}
            />
            <div style={{ position: 'absolute', right: isMobile ? -26 : -44, bottom: 0, width: isMobile ? 76 : 98, zIndex: 4 }}>
              <FoodVisual
                model="cola"
                alt="Uniq Cola"
                style={{ width: '100%', filter: 'drop-shadow(0 16px 20px rgba(0,0,0,0.42))' }}
              />
            </div>
          </div>
        )}
      </div>

      {/* Serrated Paper Order Slip */}
      <div
        className="slip-serrated"
        style={{
          position: 'relative',
          zIndex: 10,
          background: '#FDF7EC',
          color: '#2B130C',
          padding: isMobile ? '22px 18px 28px' : '28px 24px 34px',
          boxShadow: '0 24px 50px rgba(0,0,0,0.38)',
          transform: isMobile ? 'none' : 'rotate(-1deg)',
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
          <div>
            <div className="font-display" style={{ fontSize: 19, lineHeight: 0.9 }}>
              UNIQ
            </div>
            <div className="font-display" style={{ fontSize: 13 }}>
              BURGER
            </div>
          </div>
          <span style={{ fontSize: 13, fontWeight: 700, color: '#70584E' }}>
            {isPacked ? `Order ${orderNumber}` : 'Your order'}
          </span>
        </div>

        {isPacked && (
          <h3 className="font-display" style={{ fontSize: 32, marginBottom: 14 }}>
            All packed.
          </h3>
        )}

        {items.length === 0 ? (
          <div style={{ padding: '26px 0', textAlign: 'center', color: '#70584E' }}>
            <p style={{ fontWeight: 700, marginBottom: 12 }}>Your tray is empty.</p>
            <button
              onClick={() =>
                addItem({
                  id: 'combo-double',
                  name: 'The Double',
                  weight: 1036,
                  price: 499,
                  packType: 'bag',
                })
              }
              className="btn-tactile"
              style={{
                background: '#CF1F14',
                color: '#FDF7EC',
                border: 'none',
                borderRadius: 10,
                padding: '10px 16px',
                fontWeight: 800,
                cursor: 'pointer',
              }}
            >
              Add The Double · ₹499
            </button>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12, maxHeight: 280, overflowY: 'auto' }}>
            {items.map((item, idx) => {
              const ticked = isPacked || (packState === 'packing' && idx < tickedCount);
              return (
                <div
                  key={item.id}
                  style={{
                    display: 'grid',
                    gridTemplateColumns: '36px 1fr auto auto',
                    alignItems: 'center',
                    gap: 10,
                    paddingBottom: 10,
                    borderBottom: '1px solid rgba(43,19,12,0.1)',
                  }}
                >
                  {packState === 'idle' ? (
                    <FoodVisual
                      model={
                        item.name.toLowerCase().includes('fries')
                          ? 'fries-boat'
                          : item.name.toLowerCase().includes('double') && item.weight > 900
                          ? 'combo-double'
                          : item.packType === 'pizza'
                          ? 'pizza'
                          : 'burger-double-clean'
                      }
                      alt=""
                      style={{ width: 38, height: 38, objectFit: 'contain' }}
                    />
                  ) : (
                    <span
                      style={{
                        width: 24,
                        height: 24,
                        borderRadius: 6,
                        border: '2px solid #2B130C',
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        background: ticked ? '#CF1F14' : 'transparent',
                        color: '#FDF7EC',
                      }}
                    >
                      {ticked && <Check size={14} strokeWidth={3} />}
                    </span>
                  )}

                  <div>
                    <div style={{ fontWeight: 800, fontSize: 13.5 }}>{item.name}</div>
                    <div style={{ fontSize: 11.5, color: '#70584E', fontWeight: 600 }}>
                      {(item.weight * item.qty).toLocaleString()} g
                    </div>
                  </div>

                  {packState === 'idle' ? (
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                      <button
                        onClick={() => updateQty(item.id, -1)}
                        aria-label={`Decrease ${item.name}`}
                        style={{
                          width: 24,
                          height: 24,
                          borderRadius: 6,
                          border: 'none',
                          background: '#EFE5D5',
                          color: '#2B130C',
                          cursor: 'pointer',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                        }}
                      >
                        <Minus size={12} />
                      </button>
                      <span style={{ fontWeight: 800, fontSize: 13, minWidth: 16, textAlign: 'center' }}>{item.qty}</span>
                      <button
                        onClick={() => updateQty(item.id, 1)}
                        aria-label={`Increase ${item.name}`}
                        style={{
                          width: 24,
                          height: 24,
                          borderRadius: 6,
                          border: 'none',
                          background: '#EFE5D5',
                          color: '#2B130C',
                          cursor: 'pointer',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                        }}
                      >
                        <Plus size={12} />
                      </button>
                    </div>
                  ) : (
                    <span style={{ fontSize: 12, fontWeight: 700, color: '#70584E' }}>×{item.qty}</span>
                  )}

                  <span style={{ fontWeight: 800, fontSize: 14 }}>₹{(item.price * item.qty).toLocaleString()}</span>
                </div>
              );
            })}
          </div>
        )}

        <div
          style={{
            marginTop: 18,
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'baseline',
          }}
        >
          <span style={{ fontSize: 13, fontWeight: 700, color: '#5A4137' }}>
            {totalWeight.toLocaleString()} g of food
          </span>
          <span className="font-display" style={{ fontSize: 28 }}>
            ₹{totalPrice.toLocaleString()}
          </span>
        </div>

        {isPacked && (
          <div style={{ marginTop: 14 }}>
            <p style={{ fontSize: 12.5, color: '#6F5447', lineHeight: 1.4, marginBottom: 14 }}>
              This is a demo. No kitchen is connected yet, so nothing was sent or charged.
            </p>
            <button
              onClick={startNewOrder}
              className="btn-tactile"
              style={{
                background: '#B71E14',
                color: '#FDF7EC',
                border: 'none',
                borderRadius: 10,
                padding: '12px 20px',
                fontWeight: 800,
                fontSize: 14,
                cursor: 'pointer',
              }}
            >
              New order
            </button>
          </div>
        )}
      </div>

      {/* Checkout form */}
      <form
        onSubmit={handlePlaceOrder}
        style={{
          position: 'relative',
          zIndex: 10,
          color: '#FDF7EC',
          display: 'flex',
          flexDirection: 'column',
          gap: 12,
          opacity: isPacked ? 0.35 : 1,
          pointerEvents: isPacked ? 'none' : 'auto',
          transition: 'opacity 300ms ease',
        }}
      >
        <h2 className="font-display" style={{ fontSize: isMobile ? 34 : 'clamp(36px, 4.2vw, 54px)', lineHeight: 0.92 }}>
          {isMobile ? 'Where does it land?' : (
            <>
              Where
              <br />
              does
              <br />
              it land?
            </>
          )}
        </h2>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, marginTop: 4 }}>
          {[
            { key: 'delivery', label: 'Bring it to me' },
            { key: 'pickup', label: 'I will pick it up' },
          ].map((opt) => {
            const active = mode === opt.key;
            return (
              <button
                type="button"
                key={opt.key}
                onClick={() => setMode(opt.key)}
                style={{
                  padding: '11px 10px',
                  borderRadius: 10,
                  border: 'none',
                  fontWeight: 800,
                  fontSize: 13,
                  cursor: 'pointer',
                  background: active ? '#FDF7EC' : 'rgba(0,0,0,0.3)',
                  color: active ? '#2B130C' : '#FDF7EC',
                }}
              >
                {opt.label}
              </button>
            );
          })}
        </div>

        <label style={{ fontSize: 13, fontWeight: 700 }}>
          Name
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Your name"
            style={inputStyle}
          />
        </label>

        <label style={{ fontSize: 13, fontWeight: 700 }}>
          Phone
          <input
            type="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="+91 98..."
            style={inputStyle}
          />
        </label>

        {mode === 'delivery' && (
          <label style={{ fontSize: 13, fontWeight: 700 }}>
            Address
            <input
              type="text"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder="Street, flat, landmark"
              style={inputStyle}
            />
          </label>
        )}

        <button
          type="submit"
          disabled={items.length === 0 || packState !== 'idle'}
          className="btn-tactile"
          style={{
            marginTop: 6,
            background: '#F8DFC0',
            color: '#2B130C',
            border: 'none',
            borderRadius: 12,
            padding: '15px 20px',
            fontSize: 15,
            fontWeight: 800,
            cursor: items.length === 0 ? 'not-allowed' : 'pointer',
            boxShadow: '0 8px 20px rgba(0,0,0,0.22)',
          }}
        >
          {packState === 'packing' ? 'Packing your order...' : `Place order, ₹${totalPrice.toLocaleString()}`}
        </button>
      </form>
      <style>{`
        @keyframes packPop {
          0% { transform: scale(0.92) translateY(18px); opacity: 0.3; }
          100% { transform: scale(1) translateY(0); opacity: 1; }
        }
      `}</style>
    </section>
  );
}

const inputStyle = {
  display: 'block',
  width: '100%',
  marginTop: 5,
  padding: '11px 14px',
  borderRadius: 10,
  border: 'none',
  background: '#FDF7EC',
  color: '#2B130C',
  fontSize: 14,
  fontWeight: 600,
  outline: 'none',
};
