import React, { useState } from 'react';
import { Volume2, VolumeX, Clock, ChevronDown, X } from 'lucide-react';
import { useOrder } from '../store/OrderContext';
import { useIsMobile } from '../utils/useIsMobile';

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
  const isMobile = useIsMobile(860);
  const [menuOpen, setMenuOpen] = useState(false);

  const handleNav = (id) => {
    setMenuOpen(false);
    scrollToSection(id);
  };

  const isLightLogoBg =
    activeSection === 'burger-layers' || activeSection === 'scale' || activeSection === 'footer';
  const logoColor =
    activeSection === 'burger-layers' || activeSection === 'footer'
      ? '#9A1910'
      : activeSection === 'scale'
      ? '#2B130C'
      : '#FDF7EC';

  return (
    <header
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        zIndex: 60,
        padding: isMobile ? '0 12px' : '0 24px',
        display: 'flex',
        alignItems: 'flex-start',
        justifyContent: 'space-between',
        pointerEvents: 'none',
      }}
    >
      {/* Left stacked logo */}
      <button
        onClick={() => handleNav('combos')}
        aria-label="Uniq Burger Home"
        style={{
          pointerEvents: 'auto',
          background: 'transparent',
          border: 'none',
          cursor: 'pointer',
          paddingTop: isMobile ? 10 : 14,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          color: logoColor,
          textShadow: isLightLogoBg ? 'none' : '0 2px 10px rgba(0,0,0,0.28)',
          transition: 'color 240ms ease',
          flexShrink: 0,
        }}
      >
        <span className="font-display" style={{ fontSize: isMobile ? 18 : 22, lineHeight: 0.85 }}>
          UNIQ
        </span>
        <span className="font-display" style={{ fontSize: isMobile ? 12.5 : 15, lineHeight: 1.05 }}>
          BURGER
        </span>
        <span
          style={{
            marginTop: 2,
            width: isMobile ? 54 : 68,
            height: isMobile ? 6 : 8,
            borderRadius: '3px 3px 6px 6px',
            background: logoColor,
            transition: 'background-color 240ms ease',
          }}
        />
      </button>

      {/* Center / Right hanging kitchen order tickets */}
      <nav
        aria-label="Main sections"
        style={{
          pointerEvents: 'auto',
          display: 'flex',
          alignItems: 'flex-start',
          gap: 3,
          justifyContent: 'flex-end',
        }}
      >
        {isMobile ? (
          <button
            onClick={() => setMenuOpen((o) => !o)}
            className="ticket-edge"
            style={{
              '--ticket-bg': menuOpen ? '#CF1F14' : '#FDF7EC',
              background: menuOpen ? '#CF1F14' : '#FDF7EC',
              color: menuOpen ? '#FDF7EC' : '#2B130C',
              border: 'none',
              padding: '10px 12px 9px',
              fontSize: 12.5,
              fontWeight: 800,
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: 5,
              boxShadow: '0 4px 12px rgba(0,0,0,0.2)',
            }}
          >
            <span>Sections</span>
            {menuOpen ? <X size={13} /> : <ChevronDown size={13} />}
          </button>
        ) : (
          NAV_LINKS.map((link) => {
            const isActive = activeSection === link.id;
            const isLightLogoBg =
    activeSection === 'burger-layers' || activeSection === 'scale' || activeSection === 'footer';
  const logoColor =
    activeSection === 'burger-layers' || activeSection === 'footer'
      ? '#9A1910'
      : activeSection === 'scale'
      ? '#2B130C'
      : '#FDF7EC';

  return (
              <button
                key={link.id}
                onClick={() => handleNav(link.id)}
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
          })
        )}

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
            padding: isMobile ? '10px 11px 8px' : '13px 14px 10px',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: '0 4px 12px rgba(0,0,0,0.18)',
          }}
        >
          {muted ? <VolumeX size={15} /> : <Volume2 size={15} />}
        </button>

        {/* Order weight ticket */}
        <button
          onClick={() => handleNav('order')}
          className="ticket-edge"
          style={{
            '--ticket-bg': '#FDF7EC',
            background: '#FDF7EC',
            color: '#2B130C',
            border: 'none',
            padding: isMobile ? '10px 12px 9px' : '13px 18px 12px',
            fontSize: isMobile ? 12.5 : 13,
            fontWeight: 800,
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: 6,
            boxShadow: '0 4px 12px rgba(0,0,0,0.2)',
          }}
        >
          <Clock size={14} />
          <span>{totalWeight > 0 ? `${totalWeight.toLocaleString()} g` : 'Order'}</span>
        </button>
      </nav>

      {/* Mobile hanging sections drawer */}
      {isMobile && menuOpen && (
        <div
          style={{
            position: 'fixed',
            top: 48,
            left: 12,
            right: 12,
            pointerEvents: 'auto',
            background: '#FDF7EC',
            borderRadius: 14,
            padding: 10,
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            gap: 6,
            boxShadow: '0 18px 40px rgba(0,0,0,0.35)',
            zIndex: 70,
          }}
        >
          {NAV_LINKS.map((link) => {
            const isActive = activeSection === link.id;
            const isLightLogoBg =
    activeSection === 'burger-layers' || activeSection === 'scale' || activeSection === 'footer';
  const logoColor =
    activeSection === 'burger-layers' || activeSection === 'footer'
      ? '#9A1910'
      : activeSection === 'scale'
      ? '#2B130C'
      : '#FDF7EC';

  return (
              <button
                key={link.id}
                onClick={() => handleNav(link.id)}
                style={{
                  background: isActive ? '#CF1F14' : '#F4E8D4',
                  color: isActive ? '#FDF7EC' : '#2B130C',
                  border: 'none',
                  borderRadius: 10,
                  padding: '11px 12px',
                  fontSize: 13.5,
                  fontWeight: 800,
                  textAlign: 'left',
                  cursor: 'pointer',
                }}
              >
                {link.label}
              </button>
            );
          })}
          <button
            onClick={() => handleNav('order')}
            style={{
              background: '#2B130C',
              color: '#FDF7EC',
              border: 'none',
              borderRadius: 10,
              padding: '11px 12px',
              fontSize: 13.5,
              fontWeight: 800,
              textAlign: 'left',
              cursor: 'pointer',
            }}
          >
            Order slip
          </button>
        </div>
      )}

      {/* Right spacer / floating toast */}
      {!isMobile && <div style={{ width: 96 }} />}
      {toast && (
        <div
          key={toast.key}
          style={{
            position: 'fixed',
            top: isMobile ? 54 : 58,
            right: isMobile ? 12 : 24,
            background: '#2B130C',
            color: '#FDF7EC',
            padding: '8px 14px',
            borderRadius: 10,
            fontSize: 13,
            fontWeight: 700,
            boxShadow: '0 8px 24px rgba(0,0,0,0.3)',
            pointerEvents: 'none',
            zIndex: 80,
          }}
        >
          {toast.label}
        </div>
      )}
    </header>
  );
}
