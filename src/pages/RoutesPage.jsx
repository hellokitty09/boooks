import { useState, useEffect } from 'react';
import { useAnimateOnView } from '../hooks/useAnimateOnView';

const ROUTES = [
  {
    id: 1, title: 'The Cozy Autumn Route', description: 'A curated seasonal reading challenge',
    emoji: '🍂', progress: 66, readers: 1240, difficulty: 'Casual',
    books: [
      { title: 'The Secret History', author: 'Donna Tartt', status: 'completed', cover: 'https://images.unsplash.com/photo-1543002588-bfa74002ed7e?w=120&h=180&fit=crop' },
      { title: 'Autumn', author: 'Ali Smith', status: 'reading', cover: 'https://images.unsplash.com/photo-1544947950-fa07a98d237f?w=120&h=180&fit=crop' },
      { title: 'If We Were Villains', author: 'M.L. Rio', status: 'locked', cover: 'https://images.unsplash.com/photo-1512820790803-83ca734da794?w=120&h=180&fit=crop' },
    ],
  },
  {
    id: 2, title: 'Modern Classics', description: 'Essential literary fiction from the past decade',
    emoji: '📚', progress: 33, readers: 3580, difficulty: 'Intermediate',
    books: [
      { title: 'A Little Life', author: 'Hanya Yanagihara', status: 'completed', cover: 'https://images.unsplash.com/photo-1476275466078-4007374efbbe?w=120&h=180&fit=crop' },
      { title: 'Normal People', author: 'Sally Rooney', status: 'reading', cover: 'https://images.unsplash.com/photo-1589829085413-56de8ae18c73?w=120&h=180&fit=crop' },
      { title: 'Pachinko', author: 'Min Jin Lee', status: 'locked', cover: 'https://images.unsplash.com/photo-1543002588-bfa74002ed7e?w=120&h=180&fit=crop' },
    ],
  },
  {
    id: 3, title: 'Philosophy & Mind', description: 'Deep dives into consciousness and existence',
    emoji: '🧠', progress: 0, readers: 890, difficulty: 'Advanced',
    books: [
      { title: 'Meditations', author: 'Marcus Aurelius', status: 'locked', cover: 'https://images.unsplash.com/photo-1544947950-fa07a98d237f?w=120&h=180&fit=crop' },
      { title: "Man's Search for Meaning", author: 'Viktor Frankl', status: 'locked', cover: 'https://images.unsplash.com/photo-1512820790803-83ca734da794?w=120&h=180&fit=crop' },
      { title: 'The Stranger', author: 'Albert Camus', status: 'locked', cover: 'https://images.unsplash.com/photo-1476275466078-4007374efbbe?w=120&h=180&fit=crop' },
    ],
  },
  {
    id: 4, title: "Women's Voices", description: 'Powerful stories by women authors',
    emoji: '✨', progress: 100, readers: 2150, difficulty: 'Casual',
    books: [
      { title: 'Circe', author: 'Madeline Miller', status: 'completed', cover: 'https://images.unsplash.com/photo-1589829085413-56de8ae18c73?w=120&h=180&fit=crop' },
      { title: 'The Bell Jar', author: 'Sylvia Plath', status: 'completed', cover: 'https://images.unsplash.com/photo-1543002588-bfa74002ed7e?w=120&h=180&fit=crop' },
      { title: 'Beloved', author: 'Toni Morrison', status: 'completed', cover: 'https://images.unsplash.com/photo-1544947950-fa07a98d237f?w=120&h=180&fit=crop' },
    ],
  },
];

const DIFF_COLORS = { Casual: '#2d8a4e', Intermediate: '#c8b090', Advanced: '#e07c3a' };

function StatsBanner({ visible }) {
  const stats = [
    { icon: 'route', value: ROUTES.length, label: 'Routes' },
    { icon: 'menu_book', value: ROUTES.reduce((a, r) => a + r.books.length, 0), label: 'Books' },
    { icon: 'check_circle', value: ROUTES.filter(r => r.progress === 100).length, label: 'Done' },
  ];
  return (
    <div style={{
      display: 'flex', gap: '8px', padding: '0 20px', marginBottom: '16px',
      opacity: visible ? 1 : 0, transform: visible ? 'translateY(0)' : 'translateY(12px)',
      transition: 'all 600ms cubic-bezier(0.16,1,0.3,1) 200ms',
    }}>
      {stats.map((s, i) => (
        <div key={i} style={{
          flex: 1, textAlign: 'center', padding: '14px 8px', borderRadius: '14px',
          background: 'var(--color-surface-container)', border: '1px solid var(--color-outline-variant)',
        }}>
          <span className="material-symbols-outlined" style={{ fontSize: 18, color: 'var(--color-primary-container)', display: 'block', marginBottom: '4px' }}>{s.icon}</span>
          <div style={{ fontSize: '20px', fontWeight: 700, color: 'var(--color-on-surface)', fontFamily: "'Inter',sans-serif" }}>{s.value}</div>
          <div style={{ fontSize: '9px', letterSpacing: '0.1em', textTransform: 'uppercase', color: 'var(--color-on-surface-variant)', fontFamily: "'Inter',sans-serif" }}>{s.label}</div>
        </div>
      ))}
    </div>
  );
}

function RouteStep({ book, index, isVisible }) {
  const cfg = {
    completed: { icon: 'check_circle', color: '#2d8a4e', label: 'Completed', dotClass: 'completed' },
    reading: { icon: 'auto_stories', color: 'var(--color-primary-container)', label: 'Reading', dotClass: 'active' },
    locked: { icon: 'lock', color: 'var(--color-outline)', label: 'Locked', dotClass: '' },
  }[book.status];

  return (
    <div className="route-step" style={{
      padding: 'var(--space-5) 0 var(--space-5) var(--space-10)',
      opacity: isVisible ? 1 : 0, transform: isVisible ? 'translateX(0)' : 'translateX(-20px)',
      transition: `all 500ms cubic-bezier(0.16,1,0.3,1) ${index * 150 + 300}ms`,
    }}>
      <div className={`route-step-dot ${cfg.dotClass}`} />
      <div style={{ display: 'flex', gap: 'var(--space-4)', alignItems: 'center' }}>
        <div style={{
          width: 52, height: 78, borderRadius: 4, overflow: 'hidden', boxShadow: 'var(--shadow-cover)',
          opacity: book.status === 'locked' ? 0.5 : 1, filter: book.status === 'locked' ? 'grayscale(0.5)' : 'none',
          transition: 'all 300ms ease', flexShrink: 0,
        }}>
          <img src={book.cover} alt={book.title} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
        </div>
        <div style={{ flex: 1 }}>
          <h4 className="text-label-md" style={{ color: book.status === 'locked' ? 'var(--color-outline)' : 'var(--color-on-surface)', marginBottom: 2 }}>{book.title}</h4>
          <p className="text-label-sm" style={{ color: 'var(--color-on-surface-variant)', opacity: 0.7, marginBottom: 'var(--space-1)' }}>{book.author}</p>
          <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-1)' }}>
            <span className={`material-symbols-outlined ${book.status === 'completed' ? 'filled' : ''}`} style={{ fontSize: 14, color: cfg.color }}>{cfg.icon}</span>
            <span className="text-label-sm" style={{ fontSize: 11, color: cfg.color }}>{cfg.label}</span>
          </div>
        </div>
      </div>
    </div>
  );
}

function RouteCard({ route, index }) {
  const [ref, isVisible] = useAnimateOnView();
  const [expanded, setExpanded] = useState(false);
  const isDone = route.progress === 100;
  const isNew = route.progress === 0;

  return (
    <div ref={ref} className="route-card" style={{
      opacity: isVisible ? 1 : 0, transform: isVisible ? 'translateY(0)' : 'translateY(24px)',
      transition: `all 600ms cubic-bezier(0.16,1,0.3,1) ${index * 120}ms`, position: 'relative',
    }}>
      {isDone && <div style={{ position: 'absolute', top: 12, right: 12, zIndex: 2, display: 'flex', alignItems: 'center', gap: 4, padding: '3px 10px', borderRadius: 20, background: 'rgba(45,138,78,0.1)', border: '1px solid rgba(45,138,78,0.2)' }}>
        <span className="material-symbols-outlined filled" style={{ fontSize: 12, color: '#2d8a4e' }}>check_circle</span>
        <span style={{ fontSize: 9, fontWeight: 600, color: '#2d8a4e', fontFamily: "'Inter',sans-serif", letterSpacing: '0.05em' }}>DONE</span>
      </div>}
      {isNew && <div style={{ position: 'absolute', top: 12, right: 12, zIndex: 2, padding: '3px 10px', borderRadius: 20, background: 'rgba(224,124,58,0.1)', border: '1px solid rgba(224,124,58,0.2)' }}>
        <span style={{ fontSize: 9, fontWeight: 600, color: '#e07c3a', fontFamily: "'Inter',sans-serif", letterSpacing: '0.05em' }}>NEW</span>
      </div>}

      <button onClick={() => setExpanded(!expanded)} style={{ width: '100%', padding: 'var(--space-6)', display: 'flex', alignItems: 'center', gap: 'var(--space-4)', textAlign: 'left' }}>
        <div style={{ width: 50, height: 50, borderRadius: 14, background: 'var(--color-surface-container-high)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 24, flexShrink: 0 }}>{route.emoji}</div>
        <div style={{ flex: 1 }}>
          <h3 className="text-headline-md" style={{ fontSize: 17, marginBottom: 2, color: 'var(--color-on-surface)' }}>{route.title}</h3>
          <p className="text-label-sm" style={{ color: 'var(--color-on-surface-variant)', opacity: 0.7, marginBottom: 6 }}>{route.description}</p>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
              <div className="progress-track" style={{ width: 80 }}>
                <div className="progress-fill" style={{ width: isVisible ? `${route.progress}%` : '0%', transitionDelay: `${index * 120 + 300}ms`, background: isDone ? '#2d8a4e' : undefined }} />
              </div>
              <span className="text-label-sm" style={{ fontSize: 11, color: 'var(--color-on-surface-variant)' }}>{route.progress}%</span>
            </div>
            <span style={{ fontSize: 10, color: 'var(--color-on-surface-variant)', fontFamily: "'Inter',sans-serif", display: 'flex', alignItems: 'center', gap: 3 }}>
              <span className="material-symbols-outlined" style={{ fontSize: 12 }}>group</span>{route.readers.toLocaleString()}
            </span>
            <span style={{ fontSize: 9, fontWeight: 600, letterSpacing: '0.05em', color: DIFF_COLORS[route.difficulty], fontFamily: "'Inter',sans-serif", padding: '2px 8px', borderRadius: 10, background: `${DIFF_COLORS[route.difficulty]}15` }}>{route.difficulty}</span>
          </div>
        </div>
        <span className="material-symbols-outlined" style={{ fontSize: 20, color: 'var(--color-on-surface-variant)', transition: 'transform 300ms cubic-bezier(0.34,1.56,0.64,1)', transform: expanded ? 'rotate(180deg)' : 'rotate(0)' }}>expand_more</span>
      </button>

      <div style={{ maxHeight: expanded ? 500 : 0, overflow: 'hidden', transition: 'max-height 500ms cubic-bezier(0.16,1,0.3,1)' }}>
        <div style={{ padding: '0 var(--space-6) var(--space-4)', borderTop: '1px solid var(--color-outline-variant)' }}>
          {route.books.map((book, i) => <RouteStep key={book.title} book={book} index={i} isVisible={isVisible && expanded} />)}
          {!isDone && (
            <button style={{ width: '100%', padding: 10, borderRadius: 12, marginTop: 8, border: '1.5px solid var(--color-outline-variant)', background: 'var(--color-surface-container)', color: 'var(--color-on-surface)', fontSize: 13, fontWeight: 600, fontFamily: "'Inter',sans-serif", cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6 }}>
              <span className="material-symbols-outlined" style={{ fontSize: 16 }}>{route.progress > 0 ? 'play_arrow' : 'add'}</span>
              {route.progress > 0 ? 'Continue Reading' : 'Start Route'}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

export default function RoutesPage() {
  const [headerVisible, setHeaderVisible] = useState(false);
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    const timer = setTimeout(() => setHeaderVisible(true), 100);
    return () => clearTimeout(timer);
  }, []);

  const filtered = ROUTES.filter(r => {
    if (filter === 'active') return r.progress > 0 && r.progress < 100;
    if (filter === 'completed') return r.progress === 100;
    if (filter === 'new') return r.progress === 0;
    return true;
  });

  return (
    <div style={{ paddingBottom: 'var(--space-4)' }}>
      <header style={{
        padding: 'var(--space-12) var(--space-6) var(--space-4)',
        opacity: headerVisible ? 1 : 0, transform: headerVisible ? 'translateY(0)' : 'translateY(-16px)',
        transition: 'all 600ms cubic-bezier(0.16,1,0.3,1)',
      }}>
        <h1 className="text-headline-lg-mobile shimmer-text" style={{ marginBottom: 'var(--space-1)' }}>Reading Routes</h1>
        <p className="text-label-sm" style={{ color: 'var(--color-on-surface-variant)', letterSpacing: '0.15em', textTransform: 'uppercase' }}>Curated journeys through literature</p>
      </header>

      <StatsBanner visible={headerVisible} />

      <div style={{ display: 'flex', gap: 6, padding: '0 20px', marginBottom: 16, overflowX: 'auto', opacity: headerVisible ? 1 : 0, transition: 'opacity 600ms ease 300ms' }}>
        {['all', 'active', 'completed', 'new'].map(f => (
          <button key={f} onClick={() => setFilter(f)} style={{
            padding: '7px 14px', borderRadius: 20, whiteSpace: 'nowrap', fontSize: 12, fontWeight: filter === f ? 600 : 400,
            fontFamily: "'Inter',sans-serif", cursor: 'pointer',
            background: filter === f ? 'var(--color-primary-container)' : 'var(--color-surface-container)',
            color: filter === f ? 'var(--color-on-primary-container)' : 'var(--color-on-surface-variant)',
            border: filter === f ? '1.5px solid var(--color-primary-container)' : '1.5px solid var(--color-outline-variant)',
            transition: 'all 200ms ease',
          }}>{f === 'all' ? 'All' : f === 'active' ? 'In Progress' : f === 'completed' ? 'Completed' : 'New'}</button>
        ))}
      </div>

      <div style={{ padding: '0 var(--space-5)', display: 'flex', flexDirection: 'column', gap: 'var(--space-5)' }}>
        {filtered.length > 0 ? filtered.map((route, i) => <RouteCard key={route.id} route={route} index={i} />) : (
          <div style={{ textAlign: 'center', padding: '40px 20px', color: 'var(--color-on-surface-variant)' }}>
            <span className="material-symbols-outlined" style={{ fontSize: 40, opacity: 0.3, display: 'block', marginBottom: 8 }}>search_off</span>
            <p style={{ fontSize: 14, fontFamily: "'Inter',sans-serif" }}>No routes match this filter</p>
          </div>
        )}
      </div>
    </div>
  );
}
