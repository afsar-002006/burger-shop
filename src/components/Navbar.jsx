import React from 'react';
import { Volume2, VolumeX, Clock } from 'lucide-react';
import { useOrder } from '../store/OrderContext';

const NAV_LINKS = [
  { id: 'burger-layers', label: 'Burger' },
  { id: 'menu-book', label: 'Menu' },
  { id: 'range', label: 'Range' },
  { id: 'scale', label: 'Build a tray' },
  { id: 'pizza', label: 'Pizza' },
  { id: 'offers', label: 'Offers' },
  { id: 'bites', label: 'Bites' },
];

export default function Navbar() {
  const { totalWeight, muted, toggleMute, activeSection, scrollToSection, toast } = useOrder();

  return (
    <header
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        zIndex: 60,
        padding: '0 24px',
        display: 'flex',
        alignItems: 'flex-start',
        justifyContent: 'space-between',
        pointerEvents: 'none',
      }}
    >
      {/* Left stacked logo */}
      <button
        onClick={() => scrollToSection('combos')}
        aria-label="Uniq Burger Home"
        style={{
          pointerEvents: 'auto',
          background: 'transparent',
          border: 'none',
          cursor: 'pointer',
          paddingTop: 14,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          color: '#FDF7EC',
          textShadow: '0 2px 10px rgba(0,0,0,0.28)',
        }}
      >
        <span className="font-display" style={{ fontSize: 22, lineHeight: 0.85 }}>
          UNIQ
        </span>
        <span className="font-display" style={{ fontSize: 15, lineHeight: 1.05 }}>
          BURGER
        </span>
        <span
          style={{
            marginTop: 2,
            width: 68,
            height: 8,
            borderRadius: '3px 3px 6px 6px',
            background: '#FDF7EC',
          }}
        />
      </button>

      {/* Center hanging kitchen order tickets */}
      <nav
        aria-label="Main sections"
        style={{
          pointerEvents: 'auto',
          display: 'flex',
          alignItems: 'flex-start',
          gap: 3,
          flexWrap: 'wrap',
          justifyContent: 'center',
        }}
      >
        {NAV_LINKS.map((link) => {
          const isActive = activeSection === link.id;
          return (
            <button
              key={link.id}
              onClick={() => scrollToSection(link.id)}
              className="ticket-edge"
              style={{
                '--ticket-bg': isActive ? '#CF1F14' : '#FDF7EC',
                background: isActive ? '#CF1F14' : '#FDF7EC',
                color: isActive ? '#FDF7EC' : '#2B130C',
                border: 'none',
                padding: '13px 16px 12px',
                fontSize: 13,
                fontWeight: 700,
                cursor: 'pointer',
                boxShadow: '0 4px 12px rgba(0,0,0,0.18)',
                transition: 'transform 160ms ease, background-color 160ms ease',
                transform: isActive ? 'translateY(3px)' : 'translateY(0)',
              }}
            >
              {link.label}
            </button>
          );
        })}

        {/* Mute ticket */}
        <button
          onClick={toggleMute}
          title={muted ? 'Unmute sounds' : 'Mute sounds'}
          className="ticket-edge"
          style={{
            '--ticket-bg': '#B91C14',
            background: '#B91C14',
            color: '#FDF7EC',
            border: 'none',
            padding: '13px 14px 10px',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: '0 4px 12px rgba(0,0,0,0.18)',
          }}
        >
          {muted ? <VolumeX size={16} /> : <Volume2 size={16} />}
        </button>

        {/* Order weight ticket */}
        <button
          onClick={() => scrollToSection('order')}
          className="ticket-edge"
          style={{
            '--ticket-bg': '#FDF7EC',
            background: '#FDF7EC',
            color: '#2B130C',
            border: 'none',
            padding: '13px 18px 12px',
            fontSize: 13,
            fontWeight: 800,
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: 7,
            boxShadow: '0 4px 12px rgba(0,0,0,0.2)',
          }}
        >
          <Clock size={15} />
          <span>{totalWeight > 0 ? `${totalWeight.toLocaleString()} g` : 'Order'}</span>
        </button>
      </nav>

      {/* Right spacer / floating toast */}
      <div style={{ width: 96, display: 'flex', justifyContent: 'flex-end', paddingTop: 14 }}>
        {toast && (
          <div
            key={toast.key}
            style={{
              position: 'fixed',
              top: 58,
              right: 24,
              background: '#2B130C',
              color: '#FDF7EC',
              padding: '8px 14px',
              borderRadius: 10,
              fontSize: 13,
              fontWeight: 700,
              boxShadow: '0 8px 24px rgba(0,0,0,0.3)',
              pointerEvents: 'none',
            }}
          >
            {toast.label}
          </div>
        )}
      </div>
    </header>
  );
}
