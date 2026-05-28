import { useState, useEffect, useRef } from 'react';
import { useAnimateOnView } from '../hooks/useAnimateOnView';
import BookCover from '../components/BookCover';
import ImportButton from '../components/ImportButton';
import ShareCardModal from '../components/ShareCardModal';

const FEED_DATA = [
  {
    id: 1,
    user: 'Eleanor M.',
    avatar: '📖',
    time: '2h ago',
    book: 'The Sense of an Ending',
    author: 'Julian Barnes',
    quote: '"History is that certainty produced at the point where the imperfections of memory meet the inadequacies of documentation."',
    genre: 'ESSAY',
    likes: 24,
    cover: 'https://images.unsplash.com/photo-1544947950-fa07a98d237f?w=200&h=300&fit=crop',
    progress: 72,
    pace: '1.2',
    streak: 14,
  },
  {
    id: 2,
    user: 'Marcus L.',
    avatar: '📚',
    time: '5h ago',
    book: 'My Brilliant Friend',
    author: 'Elena Ferrante',
    quote: 'A beautifully observed meditation on friendship and the complexities of growing up in post-war Naples. The prose is sharp, unsentimental, and entirely gripping.',
    genre: 'FICTION',
    likes: 41,
    cover: 'https://images.unsplash.com/photo-1512820790803-83ca734da794?w=200&h=300&fit=crop',
    progress: 100,
    pace: '0.8',
    streak: 31,
  },
  {
    id: 3,
    user: 'Sophia R.',
    avatar: '✨',
    time: '1d ago',
    book: 'The Great Gatsby',
    author: 'F. Scott Fitzgerald',
    quote: '"So we beat on, boats against the current, borne back ceaselessly into the past."',
    genre: 'CLASSIC',
    likes: 67,
    cover: '/covers/gatsby.png',
    progress: 45,
    pace: '2.1',
    streak: 7,
  },
];

function FeedCard({ item, index }) {
  const [ref, isVisible] = useAnimateOnView();
  const [liked, setLiked] = useState(false);
  const [likeCount, setLikeCount] = useState(item.likes);
  const [showShare, setShowShare] = useState(false);

  const handleLike = (e) => {
    e.stopPropagation();
    setLiked(!liked);
    setLikeCount(prev => liked ? prev - 1 : prev + 1);
  };

  return (
    <article
      ref={ref}
      className="feed-card ripple"
      style={{
        opacity: isVisible ? 1 : 0,
        transform: isVisible ? 'translateY(0)' : 'translateY(24px)',
        transition: `all 600ms cubic-bezier(0.16, 1, 0.3, 1) ${index * 120}ms`,
      }}
    >
      {/* User header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 'var(--space-5)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3)' }}>
          <div
            style={{
              width: 36,
              height: 36,
              borderRadius: '50%',
              background: 'var(--color-surface-container-high)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: 18,
            }}
          >
            {item.avatar}
          </div>
          <div>
            <div className="text-label-md" style={{ color: 'var(--color-on-surface)' }}>{item.user}</div>
            <div className="text-label-sm" style={{ color: 'var(--color-on-surface-variant)', opacity: 0.6 }}>{item.time}</div>
          </div>
        </div>
        <span className="chip">{item.genre}</span>
      </div>

      {/* Book info row */}
      <div style={{ display: 'flex', gap: 'var(--space-5)', marginBottom: 'var(--space-5)' }}>
        <BookCover
          src={item.cover}
          alt={item.book}
          width={72}
          height={108}
          delay={index * 120 + 200}
        />
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
          <h3
            className="text-headline-md"
            style={{
              fontSize: 18,
              marginBottom: 'var(--space-1)',
              color: 'var(--color-on-surface)',
            }}
          >
            {item.book}
          </h3>
          <p className="text-label-sm" style={{ color: 'var(--color-on-surface-variant)', marginBottom: 'var(--space-3)' }}>
            {item.author}
          </p>
          {/* Progress */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)' }}>
            <div className="progress-track" style={{ flex: 1 }}>
              <div
                className="progress-fill"
                style={{
                  width: isVisible ? `${item.progress}%` : '0%',
                  transitionDelay: `${index * 120 + 400}ms`,
                }}
              />
            </div>
            <span className="text-label-sm" style={{ color: 'var(--color-on-surface-variant)', fontSize: 11 }}>
              {item.progress}%
            </span>
          </div>
        </div>
      </div>

      {/* Pace & Streak stats */}
      <div style={{ display:'flex', gap:'var(--space-3)', marginBottom:'var(--space-4)' }}>
        <div style={{ flex:1, display:'flex', alignItems:'center', gap:'var(--space-2)', padding:'8px 12px', borderRadius:'var(--radius-md)', background:'var(--color-surface-container-high)' }}>
          <span className="material-symbols-outlined" style={{ fontSize:16, color:'var(--color-primary-container)' }}>speed</span>
          <div>
            <div className="text-label-sm" style={{ color:'var(--color-on-surface-variant)', fontSize:9, letterSpacing:'0.1em', textTransform:'uppercase' }}>Pace</div>
            <div style={{ fontSize:14, fontWeight:600, color:'var(--color-on-surface)', fontFamily:"'Inter',sans-serif" }}>{item.pace}<span style={{ fontSize:10, color:'var(--color-on-surface-variant)', fontWeight:400 }}> min/pg</span></div>
          </div>
        </div>
        <div style={{ flex:1, display:'flex', alignItems:'center', gap:'var(--space-2)', padding:'8px 12px', borderRadius:'var(--radius-md)', background:'var(--color-surface-container-high)' }}>
          <span className="material-symbols-outlined" style={{ fontSize:16, color:'var(--color-primary-container)' }}>local_fire_department</span>
          <div>
            <div className="text-label-sm" style={{ color:'var(--color-on-surface-variant)', fontSize:9, letterSpacing:'0.1em', textTransform:'uppercase' }}>Streak</div>
            <div style={{ fontSize:14, fontWeight:600, color:'var(--color-on-surface)', fontFamily:"'Inter',sans-serif" }}>{item.streak}<span style={{ fontSize:10, color:'var(--color-on-surface-variant)', fontWeight:400 }}> days</span></div>
          </div>
        </div>
      </div>

      {/* Quote */}
      <blockquote
        style={{
          fontFamily: 'var(--font-body)',
          fontSize: 15,
          fontStyle: 'italic',
          lineHeight: 1.6,
          color: 'var(--color-on-surface-variant)',
          paddingLeft: 'var(--space-4)',
          borderLeft: '2px solid var(--color-outline-variant)',
          marginBottom: 'var(--space-5)',
        }}
      >
        {item.quote}
      </blockquote>

      {/* Actions */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <button
          onClick={handleLike}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 'var(--space-2)',
            padding: 'var(--space-2) var(--space-3)',
            borderRadius: 'var(--radius-full)',
            transition: 'all 200ms ease',
            background: liked ? 'rgba(186, 26, 26, 0.08)' : 'transparent',
          }}
        >
          <span
            className={`material-symbols-outlined ${liked ? 'filled' : ''}`}
            style={{
              fontSize: 20,
              color: liked ? '#ba1a1a' : 'var(--color-on-surface-variant)',
              transition: 'all 200ms cubic-bezier(0.34, 1.56, 0.64, 1)',
              transform: liked ? 'scale(1.2)' : 'scale(1)',
            }}
          >
            favorite
          </span>
          <span className="text-label-sm" style={{ color: liked ? '#ba1a1a' : 'var(--color-on-surface-variant)' }}>
            {likeCount}
          </span>
        </button>

        <div style={{ display: 'flex', gap: 'var(--space-1)' }}>
          <button className="btn-icon" style={{ width: 36, height: 36 }}>
            <span className="material-symbols-outlined" style={{ fontSize: 20, color: 'var(--color-on-surface-variant)' }}>
              bookmark
            </span>
          </button>
          <button className="btn-icon" style={{ width: 36, height: 36 }} onClick={() => setShowShare(true)}>
            <span className="material-symbols-outlined" style={{ fontSize: 20, color: 'var(--color-on-surface-variant)' }}>
              share
            </span>
          </button>
        </div>
      </div>

      {/* Share Card Modal */}
      {showShare && (
        <ShareCardModal item={item} onClose={() => setShowShare(false)} />
      )}
    </article>
  );
}

export default function FeedPage({ onFileSelect }) {
  const [headerVisible, setHeaderVisible] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setHeaderVisible(true), 100);
    return () => clearTimeout(timer);
  }, []);

  return (
    <div style={{ paddingBottom: 'var(--space-4)' }}>
      {/* Header */}
      <header
        style={{
          padding: 'var(--space-12) var(--space-6) var(--space-6)',
          opacity: headerVisible ? 1 : 0,
          transform: headerVisible ? 'translateY(0)' : 'translateY(-16px)',
          transition: 'all 600ms cubic-bezier(0.16, 1, 0.3, 1)',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 'var(--space-1)' }}>
          <h1 className="text-headline-lg-mobile shimmer-text" style={{ color: 'var(--color-on-surface)' }}>
            Editorial Journal
          </h1>
          <button className="btn-icon" id="search-btn">
            <span className="material-symbols-outlined" style={{ color: 'var(--color-on-surface-variant)' }}>
              search
            </span>
          </button>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: 'var(--space-4)' }}>
          <p className="text-label-sm" style={{ color: 'var(--color-on-surface-variant)', letterSpacing: '0.15em', textTransform: 'uppercase' }}>
            Your reading community
          </p>
          <ImportButton onFileSelect={onFileSelect} />
        </div>
      </header>

      {/* Feed */}
      <div style={{ padding: '0 var(--space-5)', display: 'flex', flexDirection: 'column', gap: 'var(--space-5)' }}>
        {FEED_DATA.map((item, i) => (
          <FeedCard key={item.id} item={item} index={i} />
        ))}
      </div>
    </div>
  );
}
