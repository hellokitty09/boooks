import { useState, useEffect, useRef } from 'react';

export default function BottomNav({ activeTab, onTabChange }) {
  const [indicatorStyle, setIndicatorStyle] = useState({});
  const navRef = useRef(null);

  const tabs = [
    { id: 'feed', icon: 'auto_stories', label: 'Feed' },
    { id: 'routes', icon: 'map', label: 'Routes' },
    { id: 'reader', icon: 'menu_book', label: 'Read' },
    { id: 'share', icon: 'share', label: 'Share' },
  ];

  useEffect(() => {
    if (navRef.current) {
      const activeEl = navRef.current.querySelector('.nav-item.active');
      if (activeEl) {
        const { offsetLeft, offsetWidth } = activeEl;
        setIndicatorStyle({
          left: offsetLeft + offsetWidth / 2 - 12,
          width: 24,
        });
      }
    }
  }, [activeTab]);

  return (
    <nav className="bottom-nav" ref={navRef}>
      {tabs.map((tab) => (
        <button
          key={tab.id}
          className={`nav-item ripple ${activeTab === tab.id ? 'active' : ''}`}
          onClick={() => onTabChange(tab.id)}
          aria-label={tab.label}
          id={`nav-${tab.id}`}
        >
          <span className="material-symbols-outlined">{tab.icon}</span>
          <span>{tab.label}</span>
        </button>
      ))}
    </nav>
  );
}
