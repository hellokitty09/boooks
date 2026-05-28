import { useState, useEffect, useRef, forwardRef, useCallback } from 'react';
import HTMLFlipBook from 'react-pageflip';
import ePub from 'epubjs';

// A single text page for the flip book
const TextPage = forwardRef(({ content, pageIndex, fontSize = 14.5 }, ref) => {
  return (
    <div 
      ref={ref}
      className={`epub-page epub-page-fs-${fontSize}`}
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
      <style>{`
        .epub-page-fs-${fontSize} p,
        .epub-page-fs-${fontSize} span,
        .epub-page-fs-${fontSize} div {
          font-size: ${fontSize}px !important;
          line-height: 1.85 !important;
        }
      `}</style>
      <div 
        dangerouslySetInnerHTML={{ __html: content }}
        style={{
          height: '100%',
          overflow: 'hidden',
        }}
      />
      
      {/* Page number */}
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
        {pageIndex + 1}
      </div>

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

TextPage.displayName = 'TextPage';

export default function EpubFlipViewer({ file, initialPage = 0, onPageChange, onNumPagesChange, fontSize = 14.5 }) {
  const [pages, setPages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadingMessage, setLoadingMessage] = useState('Opening your book...');
  const [mounted, setMounted] = useState(false);
  const flipBookRef = useRef(null);

  useEffect(() => {
    const timer = setTimeout(() => setMounted(true), 100);
    return () => clearTimeout(timer);
  }, []);

  // Parse the EPUB and extract paginated content
  useEffect(() => {
    if (!file) return;
    
    let cancelled = false;

    const parseEpub = async () => {
      try {
        setLoadingMessage('Parsing EPUB structure...');
        const arrayBuffer = await file.arrayBuffer();
        const book = ePub(arrayBuffer);
        await book.ready;

        setLoadingMessage('Extracting chapters...');
        const spine = book.spine;
        const extractedPages = [];

        // Iterate through spine items (chapters)
        for (let i = 0; i < spine.items.length; i++) {
          if (cancelled) return;
          
          const section = spine.items[i];
          try {
            const doc = await book.load(section.href);
            
            // Get the text content and split into page-sized chunks
            let htmlContent = '';
            if (doc && doc.body) {
              htmlContent = doc.body.innerHTML;
            } else if (typeof doc === 'string') {
              htmlContent = doc;
            }

            if (htmlContent.trim()) {
              // Split long chapters into multiple pages
              const chapterPages = splitHtmlIntoPages(htmlContent);
              extractedPages.push(...chapterPages);
            }
          } catch (err) {
            console.warn(`Skipping section ${section.href}:`, err);
          }

          setLoadingMessage(`Reading chapter ${i + 1} of ${spine.items.length}...`);
        }

        if (cancelled) return;

        // Ensure we have at least something
        if (extractedPages.length === 0) {
          extractedPages.push('<p style="text-align:center;margin-top:40%;color:#999;">No readable content found in this EPUB.</p>');
        }

        // Make page count even for proper book spread
        if (extractedPages.length % 2 !== 0) {
          extractedPages.push('');
        }

        setPages(extractedPages);
        if (onNumPagesChange) onNumPagesChange(extractedPages.length);
        setLoading(false);

        // Cleanup
        book.destroy();
      } catch (err) {
        console.error('Failed to parse EPUB:', err);
        setPages(['<p style="text-align:center;margin-top:40%;color:#c0392b;">Failed to parse this EPUB file. It may be corrupted or use an unsupported format.</p>']);
        setLoading(false);
      }
    };

    parseEpub();
    return () => { cancelled = true; };
  }, [file, onNumPagesChange]);

  // Jump to initial page when ready
  useEffect(() => {
    if (pages.length > 0 && flipBookRef.current && initialPage > 0) {
      try {
        flipBookRef.current.pageFlip().turnToPage(initialPage);
      } catch (err) {
        // ignore
      }
    }
  }, [pages, initialPage]);

  const handlePageFlip = useCallback((e) => {
    if (onPageChange) {
      onPageChange(e.data);
    }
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
      {loading ? (
        <div style={{ textAlign: 'center' }}>
          <div className="text-body-lg shimmer-text">{loadingMessage}</div>
        </div>
      ) : (
        <div 
          style={{ 
            boxShadow: '0 16px 40px -8px rgba(44,30,22,0.2), 0 0 0 1px rgba(44,30,22,0.05)',
            borderRadius: '4px',
            width: '100%',
            maxWidth: '500px',
          }}
        >
          <HTMLFlipBook 
            key={`epub-flip-${fontSize}`}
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
            {pages.map((content, index) => (
              <TextPage 
                key={`epub_page_${index}`} 
                content={content} 
                pageIndex={index}
                fontSize={fontSize}
              />
            ))}
          </HTMLFlipBook>
        </div>
      )}
    </div>
  );
}

/**
 * Split HTML content into page-sized chunks.
 * We approximate by character count since we can't measure actual rendered height.
 */
function splitHtmlIntoPages(html) {
  const CHARS_PER_PAGE = 800;
  
  // Strip tags for splitting, but keep the original HTML for display
  const textContent = html.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
  
  if (textContent.length <= CHARS_PER_PAGE) {
    return [html];
  }

  // Split the raw text into sentences and recombine into pages
  const sentences = textContent.match(/[^.!?]+[.!?]+/g) || [textContent];
  const pages = [];
  let currentPage = '';

  for (const sentence of sentences) {
    if ((currentPage + sentence).length > CHARS_PER_PAGE && currentPage.length > 0) {
      pages.push(wrapInParagraphs(currentPage.trim()));
      currentPage = sentence;
    } else {
      currentPage += sentence;
    }
  }

  if (currentPage.trim()) {
    pages.push(wrapInParagraphs(currentPage.trim()));
  }

  return pages.length > 0 ? pages : [html];
}

function wrapInParagraphs(text) {
  // Split into paragraphs at natural breaks
  const paras = text.split(/\n\n+/).filter(Boolean);
  if (paras.length <= 1) {
    return `<p>${text}</p>`;
  }
  return paras.map(p => `<p>${p.trim()}</p>`).join('');
}
