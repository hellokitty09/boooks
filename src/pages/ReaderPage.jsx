import { useState, useEffect, useRef, useCallback } from 'react';
import { createPortal } from 'react-dom';
import PdfFlipViewer from '../components/PdfFlipViewer';
import EpubFlipViewer from '../components/EpubFlipViewer';
import SampleFlipViewer from '../components/SampleFlipViewer';
import ImportButton from '../components/ImportButton';
import ConvertButton from '../components/ConvertButton';
import ShareCardModal from '../components/ShareCardModal';

/* ── Reading Themes ─────────────────────────────────────── */
const THEMES = [
  { id: 'white',  label: 'White', bg: '#fffdfa', text: '#1a1210', sub: '#6b5d52', accent: '#c8b090', surface: '#f5f0eb' },
  { id: 'sepia',  label: 'Sepia', bg: '#f8f1e4', text: '#3d2b1f', sub: '#7a6a5a', accent: '#b5975e', surface: '#ede4d3' },
  { id: 'gray',   label: 'Gray',  bg: '#e8e8e8', text: '#2c2c2c', sub: '#6e6e6e', accent: '#8e8e8e', surface: '#d8d8d8' },
  { id: 'dark',   label: 'Dark',  bg: '#1c1c1e', text: '#e8e0d4', sub: '#9a9088', accent: '#c8b090', surface: '#2c2c2e' },
];

const FONT_SIZES = [
  { label: 'S', value: 12 },
  { label: 'M', value: 14.5 },
  { label: 'L', value: 17 },
  { label: 'XL', value: 20 },
];

export default function ReaderPage({ importedFile, onFileSelect, onCloseBook, currentPage, onPageChange }) {
  const [headerVisible, setHeaderVisible] = useState(true);
  const [chromeVisible, setChromeVisible] = useState(true);
  const [progress, setProgress] = useState(0);
  const [numPages, setNumPages] = useState(0);
  const [fontSize, setFontSize] = useState(14.5);
  const [showTextPanel, setShowTextPanel] = useState(false);
  const [showShare, setShowShare] = useState(false);
  const [theme, setTheme] = useState(THEMES[0]);
  const [brightness, setBrightness] = useState(100);
  const [bookmarks, setBookmarks] = useState(() => {
    try { return JSON.parse(localStorage.getItem('ej_bookmarks') || '[]'); } catch { return []; }
  });
  const [feedback, setFeedback] = useState(null);
  const textPanelRef = useRef(null);
  const chromeTimeout = useRef(null);

  const isDark = theme.id === 'dark';

  useEffect(() => {
    const timer = setTimeout(() => setHeaderVisible(true), 100);
    return () => clearTimeout(timer);
  }, []);

  // Persist bookmarks
  useEffect(() => {
    localStorage.setItem('ej_bookmarks', JSON.stringify(bookmarks));
  }, [bookmarks]);

  // Sync progress
  useEffect(() => {
    if (numPages > 0) {
      setProgress((currentPage / Math.max(1, numPages - 1)) * 100);
    }
  }, [currentPage, numPages]);

  // Close text panel on outside click
  useEffect(() => {
    if (!showTextPanel) return;
    const handleClick = (e) => {
      if (textPanelRef.current && !textPanelRef.current.contains(e.target)) {
        setShowTextPanel(false);
      }
    };
    const timer = setTimeout(() => {
      document.addEventListener('mousedown', handleClick);
      document.addEventListener('touchstart', handleClick);
    }, 100);
    return () => {
      clearTimeout(timer);
      document.removeEventListener('mousedown', handleClick);
      document.removeEventListener('touchstart', handleClick);
    };
  }, [showTextPanel]);

  // Auto-hide chrome after 4s of inactivity
  const resetChromeTimer = useCallback(() => {
    setChromeVisible(true);
    if (chromeTimeout.current) clearTimeout(chromeTimeout.current);
    chromeTimeout.current = setTimeout(() => {
      if (!showTextPanel) setChromeVisible(false);
    }, 4000);
  }, [showTextPanel]);

  useEffect(() => {
    resetChromeTimer();
    return () => { if (chromeTimeout.current) clearTimeout(chromeTimeout.current); };
  }, []);

  // Tap center zone to toggle chrome
  const handleReaderTap = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const w = rect.width;
    // Only toggle if tapping in the center 40% of the screen
    if (x > w * 0.3 && x < w * 0.7) {
      setChromeVisible(v => !v);
      if (!chromeVisible) resetChromeTimer();
    }
  };

  // File type detection
  const fileType = importedFile
    ? (importedFile.name?.toLowerCase().endsWith('.epub') ? 'epub' : 'pdf')
    : null;

  // Bookmark helpers
  const bookId = importedFile ? importedFile.name : 'sample_gatsby';
  const isBookmarked = bookmarks.some(b => b.bookId === bookId && b.page === currentPage);
  const toggleBookmark = () => {
    const showToast = (msg) => { setFeedback(msg); setTimeout(() => setFeedback(null), 2000); };
    if (isBookmarked) {
      setBookmarks(prev => prev.filter(b => !(b.bookId === bookId && b.page === currentPage)));
      showToast('Bookmark removed');
    } else {
      setBookmarks(prev => [...prev, { bookId, page: currentPage, ts: Date.now() }]);
      showToast(`Page ${currentPage} bookmarked`);
    }
  };

  // Page scrubber
  const handleScrub = (e) => {
    const val = parseInt(e.target.value, 10);
    if (onPageChange) onPageChange(val);
  };

  return (
    <div
      style={{
        backgroundColor: theme.bg,
        minHeight: '100dvh',
        paddingBottom: '80px',
        display: 'flex',
        flexDirection: 'column',
        filter: `brightness(${brightness}%)`,
        transition: 'background-color 400ms ease, filter 200ms ease',
        position: 'relative',
      }}
    >
      <style>{`
        @keyframes fadeInUp { from{opacity:0;transform:translateY(8px)} to{opacity:1;transform:translateY(0)} }
        @keyframes toastIn { from{opacity:0;transform:translateX(-50%) translateY(8px)} to{opacity:1;transform:translateX(-50%) translateY(0)} }
        @keyframes chromeFade { from{opacity:0} to{opacity:1} }
        .reader-chrome-top, .reader-chrome-bottom {
          transition: opacity 300ms ease, transform 300ms ease;
        }
        /* Scrubber — Apple-style thin slider */
        .page-scrubber { -webkit-appearance:none; appearance:none; width:100%; height:4px; border-radius:2px; outline:none; cursor:pointer; }
        .page-scrubber::-webkit-slider-thumb { -webkit-appearance:none; width:16px; height:16px; border-radius:50%; cursor:pointer; box-shadow:0 1px 4px rgba(0,0,0,0.3); }
        .page-scrubber::-moz-range-thumb { width:16px; height:16px; border-radius:50%; cursor:pointer; box-shadow:0 1px 4px rgba(0,0,0,0.3); border:none; }
        /* Brightness slider */
        .brightness-slider { -webkit-appearance:none; appearance:none; width:100%; height:4px; border-radius:2px; outline:none; cursor:pointer; }
        .brightness-slider::-webkit-slider-thumb { -webkit-appearance:none; width:18px; height:18px; border-radius:50%; cursor:pointer; }
        .brightness-slider::-moz-range-thumb { width:18px; height:18px; border-radius:50%; cursor:pointer; border:none; }
      `}</style>

      {/* Feedback Toast */}
      {feedback && (
        <div style={{
          position: 'fixed', top: '20px', left: '50%', transform: 'translateX(-50%)',
          background: isDark ? '#c8b090' : '#2c1e16', color: isDark ? '#1a1210' : '#fff',
          padding: '8px 20px', borderRadius: '24px', fontSize: '13px', fontWeight: 600,
          fontFamily: "'Inter',sans-serif", zIndex: 9999, animation: 'toastIn 200ms ease',
          boxShadow: '0 4px 20px rgba(0,0,0,0.3)',
        }}>{feedback}</div>
      )}

      {/* Top Reading Progress Bar */}
      <div style={{
        position: 'fixed', top: 0, left: 0, right: 0, height: '2px',
        backgroundColor: isDark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.04)', zIndex: 50,
        opacity: chromeVisible ? 1 : 0, transition: 'opacity 300ms ease',
      }}>
        <div style={{
          height: '100%', backgroundColor: theme.accent,
          width: `${progress}%`, transition: 'width 0.15s ease-out', borderRadius: '0 1px 1px 0',
        }} />
      </div>

      {/* ── Top Chrome (auto-hiding) ──────────────────── */}
      <header
        className="reader-chrome-top"
        style={{
          padding: '8px 12px',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          opacity: chromeVisible ? 1 : 0,
          transform: chromeVisible ? 'translateY(0)' : 'translateY(-100%)',
          transition: 'all 350ms cubic-bezier(0.16, 1, 0.3, 1)',
          position: 'relative', zIndex: 40,
        }}
      >
        {/* Left side */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
          {importedFile && (
            <button className="btn-icon" onClick={onCloseBook} style={{ width: 36, height: 36 }}>
              <span className="material-symbols-outlined" style={{ color: theme.text, fontSize: 20 }}>arrow_back</span>
            </button>
          )}
          <ImportButton onFileSelect={onFileSelect} />
        </div>

        {/* Center — Book Title */}
        <div style={{ position: 'absolute', left: '50%', transform: 'translateX(-50%)', textAlign: 'center', maxWidth: '50%' }}>
          <span style={{
            fontSize: '12px', fontWeight: 600, color: theme.sub,
            fontFamily: "'Inter',sans-serif", letterSpacing: '0.03em',
            whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', display: 'block',
          }}>
            {importedFile ? importedFile.name.replace(/\.(pdf|epub)$/i, '') : 'The Great Gatsby'}
          </span>
        </div>

        {/* Right side */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '2px' }}>
          {fileType === 'pdf' && <ConvertButton file={importedFile} />}

          {/* Aa — Reading controls */}
          <button
            className="btn-icon"
            onClick={(e) => { e.stopPropagation(); setShowTextPanel(p => !p); resetChromeTimer(); }}
            style={{ width: 36, height: 36 }}
          >
            <span style={{ fontSize: '15px', fontWeight: 700, color: theme.text, fontFamily: "'Inter',sans-serif" }}>Aa</span>
          </button>

          {/* Bookmark */}
          <button className="btn-icon" onClick={toggleBookmark} style={{ width: 36, height: 36 }}>
            <span
              className={`material-symbols-outlined ${isBookmarked ? 'filled' : ''}`}
              style={{
                color: isBookmarked ? '#e07c3a' : theme.sub, fontSize: 20,
                transition: 'all 200ms cubic-bezier(0.34,1.56,0.64,1)',
                transform: isBookmarked ? 'scale(1.15)' : 'scale(1)',
              }}
            >bookmark</span>
          </button>

          {/* Share */}
          <button className="btn-icon" onClick={() => setShowShare(true)} style={{ width: 36, height: 36 }}>
            <span className="material-symbols-outlined" style={{ color: theme.text, fontSize: 20 }}>share</span>
          </button>
        </div>
      </header>

      {/* ── Aa Settings Panel (Portal) ────────────────── */}
      {showTextPanel && createPortal(
        <>
          <div
            onClick={() => setShowTextPanel(false)}
            style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.25)', zIndex: 9998, backdropFilter: 'blur(2px)', WebkitBackdropFilter: 'blur(2px)' }}
          />
          <div
            ref={textPanelRef}
            style={{
              position: 'fixed', top: '56px', right: '16px', zIndex: 9999,
              background: isDark ? '#2c2c2e' : '#f5f0eb',
              borderRadius: '16px', padding: '20px', width: 'calc(100vw - 32px)', maxWidth: '320px',
              boxShadow: isDark
                ? '0 12px 40px rgba(0,0,0,0.6), 0 0 0 1px rgba(255,255,255,0.08)'
                : '0 12px 40px rgba(44,30,22,0.25), 0 0 0 1px rgba(44,30,22,0.06)',
              animation: 'fadeInUp 200ms ease',
              display: 'flex', flexDirection: 'column', gap: '18px',
            }}
          >
            {/* ── Brightness ── */}
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <span className="material-symbols-outlined" style={{ fontSize: 16, color: isDark ? '#9a9088' : '#8b7d6f' }}>brightness_low</span>
                <input
                  type="range" min="50" max="100" value={brightness}
                  onChange={(e) => setBrightness(parseInt(e.target.value, 10))}
                  className="brightness-slider"
                  style={{ background: `linear-gradient(90deg, ${theme.accent} ${(brightness - 50) * 2}%, ${isDark ? '#3a3a3c' : '#d4c8bc'} ${(brightness - 50) * 2}%)` }}
                />
                <span className="material-symbols-outlined" style={{ fontSize: 18, color: isDark ? '#e8ddd0' : '#2c1e16' }}>brightness_high</span>
              </div>
            </div>

            {/* ── Theme Circles ── */}
            <div>
              <span style={{ fontSize: '10px', fontWeight: 600, letterSpacing: '0.12em', textTransform: 'uppercase', color: isDark ? '#9a9088' : '#8b7d6f', marginBottom: '10px', display: 'block', fontFamily: "'Inter',sans-serif" }}>
                Theme
              </span>
              <div style={{ display: 'flex', gap: '10px', justifyContent: 'center' }}>
                {THEMES.map(t => (
                  <button
                    key={t.id}
                    onClick={() => setTheme(t)}
                    style={{
                      width: 42, height: 42, borderRadius: '50%', background: t.bg, cursor: 'pointer',
                      border: theme.id === t.id ? `2.5px solid ${t.accent}` : `1.5px solid ${t.id === 'dark' ? '#555' : '#c8bdb0'}`,
                      boxShadow: theme.id === t.id ? `0 0 0 3px ${isDark ? 'rgba(200,176,144,0.2)' : 'rgba(139,111,71,0.15)'}` : 'none',
                      transition: 'all 200ms ease', display: 'flex', alignItems: 'center', justifyContent: 'center',
                    }}
                  >
                    {theme.id === t.id && (
                      <span className="material-symbols-outlined" style={{ fontSize: 16, color: t.text }}>check</span>
                    )}
                  </button>
                ))}
              </div>
            </div>

            {/* ── Text Size ── */}
            <div>
              <span style={{ fontSize: '10px', fontWeight: 600, letterSpacing: '0.12em', textTransform: 'uppercase', color: isDark ? '#9a9088' : '#8b7d6f', marginBottom: '10px', display: 'block', fontFamily: "'Inter',sans-serif" }}>
                Text Size
              </span>
              <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                <span style={{ fontSize: '12px', color: isDark ? '#9a9088' : '#8b7d6f', fontFamily: "'Literata',serif" }}>A</span>
                {FONT_SIZES.map((size) => (
                  <button
                    key={size.value}
                    onClick={() => setFontSize(size.value)}
                    style={{
                      flex: 1, padding: '10px 0', borderRadius: '10px',
                      border: fontSize === size.value
                        ? `1.5px solid ${theme.accent}`
                        : `1.5px solid ${isDark ? '#555' : '#d4c8bc'}`,
                      background: fontSize === size.value
                        ? (isDark ? 'rgba(200,176,144,0.15)' : '#e8d5c4')
                        : (isDark ? '#3a3a3c' : '#fff'),
                      color: fontSize === size.value ? theme.text : (isDark ? '#e8ddd0' : '#1a1210'),
                      fontSize: '13px', fontWeight: 600, fontFamily: "'Inter',sans-serif",
                      cursor: 'pointer', transition: 'all 150ms ease',
                    }}
                  >{size.label}</button>
                ))}
                <span style={{ fontSize: '20px', color: isDark ? '#e8ddd0' : '#2c1e16', fontFamily: "'Literata',serif" }}>A</span>
              </div>
            </div>

            {/* ── Live Preview ── */}
            <div style={{
              fontSize: `${fontSize}px`, fontFamily: "'Literata', Georgia, serif",
              lineHeight: 1.8, color: theme.text, padding: '12px 16px',
              borderRadius: '10px', background: theme.bg,
              border: `1px solid ${isDark ? '#444' : '#d4c8bc'}`,
            }}>
              The quick brown fox jumps over the lazy dog.
            </div>
          </div>
        </>,
        document.body
      )}

      {/* ── Reader Content — tap center to toggle chrome ── */}
      <div onClick={handleReaderTap} style={{ flex: 1, display: 'flex', flexDirection: 'column', cursor: 'default' }}>
        {fileType === 'pdf' ? (
          <PdfFlipViewer
            file={importedFile}
            initialPage={currentPage}
            onPageChange={onPageChange}
            onNumPagesChange={setNumPages}
            fontSize={fontSize}
          />
        ) : fileType === 'epub' ? (
          <EpubFlipViewer
            file={importedFile}
            initialPage={currentPage}
            onPageChange={onPageChange}
            onNumPagesChange={setNumPages}
            fontSize={fontSize}
          />
        ) : (
          <SampleFlipViewer
            onPageChange={onPageChange}
            onNumPagesChange={setNumPages}
            fontSize={fontSize}
          />
        )}
      </div>

      {/* ── Bottom Chrome — Page Scrubber + Info ───────── */}
      <div
        className="reader-chrome-bottom"
        style={{
          padding: '6px 16px 10px',
          opacity: chromeVisible ? 1 : 0,
          transform: chromeVisible ? 'translateY(0)' : 'translateY(100%)',
          transition: 'all 350ms cubic-bezier(0.16, 1, 0.3, 1)',
          position: 'relative', zIndex: 40,
        }}
      >
        {/* Page scrubber slider */}
        {numPages > 1 && (
          <input
            type="range"
            min={0}
            max={numPages - 1}
            value={currentPage}
            onChange={handleScrub}
            className="page-scrubber"
            style={{
              background: `linear-gradient(90deg, ${theme.accent} ${progress}%, ${isDark ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.06)'} ${progress}%)`,
              marginBottom: '6px',
              '--thumb-bg': theme.accent,
            }}
          />
        )}

        {/* Page info */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span style={{
            fontSize: '11px', color: theme.sub,
            fontFamily: "'Inter',sans-serif", letterSpacing: '0.03em',
          }}>
            {importedFile
              ? `${currentPage + 1} of ${numPages}`
              : `${currentPage + 1} of ${numPages} · Sample`
            }
          </span>
          <span style={{
            fontSize: '11px', color: theme.sub,
            fontFamily: "'Inter',sans-serif", letterSpacing: '0.03em',
          }}>
            {Math.round(progress)}% read
          </span>
        </div>

        {/* Bookmarks indicator */}
        {bookmarks.filter(b => b.bookId === bookId).length > 0 && (
          <div style={{ display: 'flex', gap: '4px', marginTop: '6px', flexWrap: 'wrap' }}>
            {bookmarks.filter(b => b.bookId === bookId).map((b, i) => (
              <button
                key={i}
                onClick={() => onPageChange && onPageChange(b.page)}
                style={{
                  padding: '2px 8px', borderRadius: '10px', fontSize: '10px',
                  background: b.page === currentPage
                    ? (isDark ? 'rgba(224,124,58,0.2)' : 'rgba(224,124,58,0.1)')
                    : (isDark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.04)'),
                  color: b.page === currentPage ? '#e07c3a' : theme.sub,
                  border: 'none', cursor: 'pointer', fontFamily: "'Inter',sans-serif",
                  fontWeight: b.page === currentPage ? 600 : 400,
                  transition: 'all 150ms ease',
                }}
              >
                <span className="material-symbols-outlined" style={{ fontSize: 10, verticalAlign: 'middle', marginRight: '2px' }}>bookmark</span>
                p.{b.page + 1}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* ── Share Card Modal ─────────────────────────── */}
      {showShare && (
        <ShareCardModal
          item={{
            book: importedFile ? importedFile.name.replace(/\.(pdf|epub)$/i, '') : 'The Great Gatsby',
            author: importedFile ? 'My Library' : 'F. Scott Fitzgerald',
            quote: importedFile
              ? `Reading page ${currentPage + 1} of ${numPages}. ${Math.round(progress)}% through this book.`
              : '"So we beat on, boats against the current, borne back ceaselessly into the past."',
            progress: Math.round(progress),
            genre: fileType === 'epub' ? 'EPUB' : fileType === 'pdf' ? 'PDF' : 'CLASSIC',
            pace: '1.2',
            streak: 14,
          }}
          onClose={() => setShowShare(false)}
        />
      )}
    </div>
  );
}
