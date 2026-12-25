import React, { useState, useEffect } from 'react';
import { OrderProvider, useOrder } from './store/OrderContext';
import Preloader from './components/Preloader';
import Navbar from './components/Navbar';
import CombosSection from './components/CombosSection';
import BurgerLayersSection from './components/BurgerLayersSection';
import MenuBookSection from './components/MenuBookSection';
import RangeSection from './components/RangeSection';
import ScaleSection from './components/ScaleSection';
import PizzaSection from './components/PizzaSection';
import OffersSection from './components/OffersSection';
import PhotoBlocksSection from './components/PhotoBlocksSection';
import OrderSection from './components/OrderSection';
import FooterSection from './components/FooterSection';

const SECTION_IDS = [
  'combos',
  'burger-layers',
  'menu-book',
  'range',
  'scale',
  'pizza',
  'offers',
  'bites',
  'order',
  'footer',
];

function UniqBurgerApp() {
  const [loaded, setLoaded] = useState(false);
  const { setActiveSection } = useOrder();

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActiveSection(entry.target.id);
          }
        });
      },
      { rootMargin: '-45% 0px -45% 0px', threshold: 0 }
    );

    SECTION_IDS.forEach((id) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, [setActiveSection]);

  return (
    <div style={{ position: 'relative', minHeight: '100vh' }}>
      {!loaded && <Preloader onDone={() => setLoaded(true)} />}
      <Navbar />
      <main>
        <CombosSection />
        <BurgerLayersSection />
        <MenuBookSection />
        <RangeSection />
        <ScaleSection />
        <PizzaSection />
        <OffersSection />
        <PhotoBlocksSection />
        <OrderSection />
      </main>
      <FooterSection />
    </div>
  );
}

export default function App() {
  return (
    <OrderProvider>
      <UniqBurgerApp />
    </OrderProvider>
  );
}
