import React, { createContext, useContext, useState, useCallback, useEffect } from 'react';
import { soundFX } from '../utils/sound';

const OrderContext = createContext(null);

export function OrderProvider({ children }) {
  const [items, setItems] = useState([
    {
      id: 'combo-double',
      name: 'The Double',
      weight: 1036,
      price: 499,
      qty: 1,
      packType: 'bag',
    },
  ]);
  const [muted, setMuted] = useState(false);
  const [activeSection, setActiveSection] = useState('combos');
  const [toast, setToast] = useState(null);

  const totalWeight = items.reduce((acc, item) => acc + item.weight * item.qty, 0);
  const totalPrice = items.reduce((acc, item) => acc + item.price * item.qty, 0);

  const showToast = useCallback((label) => {
    setToast({ label, key: Date.now() });
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 1800);
    return () => clearTimeout(timer);
  }, [toast]);

  const addItem = useCallback(
    (newItem) => {
      soundFX.playLand();
      setItems((prev) => {
        const idx = prev.findIndex((i) => i.id === newItem.id);
        if (idx > -1) {
          const updated = [...prev];
          updated[idx] = { ...updated[idx], qty: updated[idx].qty + (newItem.qty || 1) };
          return updated;
        }
        return [...prev, { ...newItem, qty: newItem.qty || 1, packType: newItem.packType || 'bag' }];
      });
      showToast(`+ ${newItem.name} (${newItem.weight} g)`);
    },
    [showToast]
  );

  const addManyItems = useCallback(
    (list, overrideLabel) => {
      soundFX.playScaleDing();
      setItems((prev) => {
        const next = [...prev];
        list.forEach((entry) => {
          const idx = next.findIndex((i) => i.id === entry.id);
          if (idx > -1) {
            next[idx] = { ...next[idx], qty: next[idx].qty + (entry.qty || 1) };
          } else {
            next.push({ ...entry, qty: entry.qty || 1, packType: entry.packType || 'bag' });
          }
        });
        return next;
      });
      showToast(overrideLabel || `Added ${list.length} items to order`);
    },
    [showToast]
  );

  const updateQty = useCallback((id, delta) => {
    soundFX.playPop();
    setItems((prev) =>
      prev
        .map((item) => (item.id === id ? { ...item, qty: item.qty + delta } : item))
        .filter((item) => item.qty > 0)
    );
  }, []);

  const clearOrder = useCallback(() => {
    setItems([]);
  }, []);

  const toggleMute = useCallback(() => {
    setMuted((prev) => {
      const next = !prev;
      soundFX.muted = next;
      return next;
    });
  }, []);

  const scrollToSection = useCallback((sectionId) => {
    const el = document.getElementById(sectionId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, []);

  return (
    <OrderContext.Provider
      value={{
        items,
        totalWeight,
        totalPrice,
        muted,
        toggleMute,
        addItem,
        addManyItems,
        updateQty,
        clearOrder,
        activeSection,
        setActiveSection,
        scrollToSection,
        toast,
      }}
    >
      {children}
    </OrderContext.Provider>
  );
}

export function useOrder() {
  const ctx = useContext(OrderContext);
  if (!ctx) throw new Error('useOrder must be used inside OrderProvider');
  return ctx;
}
