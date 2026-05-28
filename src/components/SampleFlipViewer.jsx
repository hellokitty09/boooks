import { useState, useEffect, useRef, forwardRef, useCallback } from 'react';
import HTMLFlipBook from 'react-pageflip';

// Sample book content — The Great Gatsby, Chapter I
const SAMPLE_PAGES = [
  // Cover page
  `<div style="display:flex;flex-direction:column;align-items:center;justify-content:center;height:100%;text-align:center;">
    <div style="font-size:11px;letter-spacing:0.25em;text-transform:uppercase;color:#b5a89a;margin-bottom:24px;">A Novel</div>
    <h1 style="font-size:32px;font-weight:300;color:#1a1210;margin:0 0 12px;font-family:'Literata',Georgia,serif;">The Great<br/>Gatsby</h1>
    <div style="width:40px;height:1px;background:#c8bdb0;margin:16px auto;"></div>
    <div style="font-size:14px;color:#6b5d52;letter-spacing:0.1em;">F. SCOTT FITZGERALD</div>
    <div style="font-size:11px;color:#b5a89a;margin-top:40px;letter-spacing:0.15em;text-transform:uppercase;">Editorial Journal Edition</div>
  </div>`,

  // Title page
  `<div style="display:flex;flex-direction:column;justify-content:center;height:100%;text-align:center;padding:0 20px;">
    <div style="font-size:10px;letter-spacing:0.2em;text-transform:uppercase;color:#b5a89a;margin-bottom:48px;">Chapter I</div>
    <div style="width:24px;height:1px;background:#c8bdb0;margin:0 auto 48px;"></div>
    <p style="font-size:13px;font-style:italic;color:#6b5d52;line-height:1.8;">"In my younger and more vulnerable years my father gave me some advice that I've been turning over in my mind ever since."</p>
  </div>`,

  // Page 1
  `<p style="text-indent:0;"><span style="font-size:48px;float:left;line-height:1;padding:0 8px 0 0;color:#1a1210;font-family:'Literata',serif;">I</span>n my younger and more vulnerable years my father gave me some advice that I've been turning over in my mind ever since.</p>
  <p>"Whenever you feel like criticizing any one," he told me, "just remember that all the people in this world haven't had the advantages that you've had."</p>
  <p>He didn't say any more, but we've always been unusually communicative in a reserved way, and I understood that he meant a great deal more than that.</p>`,

  // Page 2
  `<p>In consequence, I'm inclined to reserve all judgments, a habit that has opened up many curious natures to me and also made me the victim of not a few veteran bores.</p>
  <p>The abnormal mind is quick to detect and attach itself to this quality when it appears in a normal person, and so it came about that in college I was unjustly accused of being a politician, because I was privy to the secret griefs of wild, unknown men.</p>`,

  // Page 3
  `<p>Most of the confidences were unsought — frequently I have feigned sleep, preoccupation, or a hostile levity when I realized by some unmistakable sign that an intimate revelation was quivering on the horizon; for the intimate revelations of young men, or at least the terms in which they express them, are usually plagiaristic and marred by obvious suppressions.</p>
  <p>Reserving judgments is a matter of infinite hope.</p>`,

  // Page 4
  `<p>I am still a little afraid of missing something if I forget that, as my father snobbishly suggested, and I snobbishly repeat, a sense of the fundamental decencies is parcelled out unequally at birth.</p>
  <p>And, after boasting this way of my tolerance, I come to the admission that it has a limit. Conduct may be founded on the hard rock or the wet marshes, but after a certain point I don't care what it's founded on.</p>`,

  // Page 5
  `<p>When I came back from the East last autumn I felt that I wanted the world to be in uniform and at a sort of moral attention forever; I wanted no more riotous excursions with privileged glimpses into the human heart.</p>
  <p>Only Gatsby, the man who gives his name to this book, was exempt from my reaction — Gatsby, who represented everything for which I have an unaffected scorn.</p>`,

  // Page 6
  `<p>If personality is an unbroken series of successful gestures, then there was something gorgeous about him, some heightened sensitivity to the promises of life, as if he were related to one of those intricate machines that register earthquakes ten thousand miles away.</p>
  <p>This responsiveness had nothing to do with that flabby impressionability which is dignified under the name of the "creative temperament" — it was an extraordinary gift for hope, a romantic readiness such as I have never found in any other person and which it is not likely I shall ever find again.</p>`,

  // Page 7
  `<p>No — Gatsby turned out all right at the end; it is what preyed on Gatsby, what foul dust floated in the wake of his dreams that temporarily closed out my interest in the abortive sorrows and short-winded elations of men.</p>
  <div style="text-align:center;margin:40px 0;color:#c8bdb0;font-size:18px;letter-spacing:8px;">· · ·</div>
  <p style="font-style:italic;color:#6b5d52;text-align:center;font-size:13px;">End of Sample — Import your own book to continue reading</p>`,

  // Back page
  `<div style="display:flex;flex-direction:column;align-items:center;justify-content:center;height:100%;text-align:center;">
    <span class="material-symbols-outlined" style="font-size:32px;color:#c8bdb0;margin-bottom:16px;">auto_stories</span>
    <div style="font-size:12px;letter-spacing:0.15em;text-transform:uppercase;color:#b5a89a;">Editorial Journal</div>
    <div style="width:24px;height:1px;background:#c8bdb0;margin:16px auto;"></div>
    <div style="font-size:11px;color:#c8bdb0;max-width:200px;line-height:1.6;">Import your own PDF or EPUB to experience the full reading interface.</div>
  </div>`,
];

const SamplePage = forwardRef(({ content, pageIndex, fontSize = 14.5 }, ref) => {
  return (
    <div 
      ref={ref}
      className={`sample-page sample-page-fs-${fontSize}`}
      style={{
        backgroundColor: '#fffdfa',
        boxShadow: 'inset 0 0 30px rgba(0,0,0,0.02), inset 1px 0 3px rgba(0,0,0,0.05)',
        overflow: 'hidden',
        position: 'relative',
        padding: '20px 16px',
        fontFamily: "'Literata', Georgia, serif",
        fontSize: `${fontSize}px`,
        lineHeight: '1.85',
        color: '#2c1e16',
      }}
    >
      {/* Inject scoped style to force fontSize on p tags */}
      <style>{`
        .sample-page-fs-${fontSize} p {
          font-size: ${fontSize}px !important;
          line-height: 1.85 !important;
        }
      `}</style>
      <div 
        dangerouslySetInnerHTML={{ __html: content }}
        style={{ height: '100%', overflow: 'hidden' }}
      />

      {/* Page number (skip for cover & back) */}
      {pageIndex > 0 && pageIndex < SAMPLE_PAGES.length - 1 && (
        <div style={{
          position: 'absolute',
          bottom: '12px',
          left: 0,
          right: 0,
          textAlign: 'center',
          fontSize: '11px',
          color: '#b5a89a',
          fontFamily: "'Inter', sans-serif",
          letterSpacing: '0.05em',
        }}>
          {pageIndex}
        </div>
      )}

      {/* Spine shadow */}
      <div 
        style={{
          position: 'absolute',
          top: 0,
          bottom: 0,
          left: pageIndex % 2 === 0 ? 'auto' : 0,
          right: pageIndex % 2 === 0 ? 0 : 'auto',
          width: '30px',
          background: pageIndex % 2 === 0 
            ? 'linear-gradient(to left, rgba(0,0,0,0.1) 0%, transparent 100%)' 
            : 'linear-gradient(to right, rgba(0,0,0,0.1) 0%, transparent 100%)',
          pointerEvents: 'none',
          zIndex: 10
        }}
      />
    </div>
  );
});

SamplePage.displayName = 'SamplePage';

export default function SampleFlipViewer({ onPageChange, onNumPagesChange, fontSize = 14.5 }) {
  const [mounted, setMounted] = useState(false);
  const flipBookRef = useRef(null);

  useEffect(() => {
    const timer = setTimeout(() => setMounted(true), 100);
    if (onNumPagesChange) onNumPagesChange(SAMPLE_PAGES.length);
    return () => clearTimeout(timer);
  }, [onNumPagesChange]);

  const handlePageFlip = useCallback((e) => {
    if (onPageChange) onPageChange(e.data);
  }, [onPageChange]);

  return (
    <div 
      style={{ 
        flex: 1, 
        display: 'flex', 
        alignItems: 'center', 
        justifyContent: 'center',
        padding: '8px',
        overflow: 'hidden',
        opacity: mounted ? 1 : 0,
        transform: mounted ? 'translateY(0)' : 'translateY(20px)',
        transition: 'all 600ms cubic-bezier(0.16, 1, 0.3, 1)',
      }}
    >
      <div 
        style={{ 
          boxShadow: '0 16px 40px -8px rgba(44,30,22,0.2), 0 0 0 1px rgba(44,30,22,0.05)',
          borderRadius: '4px',
          width: '100%',
          maxWidth: '500px',
        }}
      >
        <HTMLFlipBook 
          key={`flipbook-${fontSize}`}
          width={340} 
          height={500}
          size="stretch"
          minWidth={260}
          maxWidth={500}
          minHeight={380}
          maxHeight={700}
          maxShadowOpacity={0.4}
          showCover={true}
          mobileScrollSupport={true}
          onFlip={handlePageFlip}
          ref={flipBookRef}
          className="editorial-flipbook"
        >
          {SAMPLE_PAGES.map((content, index) => (
            <SamplePage 
              key={`sample_page_${index}`} 
              content={content} 
              pageIndex={index}
              fontSize={fontSize}
            />
          ))}
        </HTMLFlipBook>
      </div>
    </div>
  );
}
