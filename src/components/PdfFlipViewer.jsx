import { useState, useEffect, useRef, forwardRef } from 'react';
import HTMLFlipBook from 'react-pageflip';
import * as pdfjsLib from 'pdfjs-dist';
import pdfWorker from 'pdfjs-dist/build/pdf.worker.mjs?url';

// Initialize PDF.js worker
pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorker;

// A single page component that lazily renders the PDF page
const Page = forwardRef(({ pageNumber, pdfDoc, scale = 1.2 }, ref) => {
  const canvasRef = useRef(null);
  const [rendered, setRendered] = useState(false);
  const renderingRef = useRef(false);

  useEffect(() => {
    let renderTask = null;
    let isActive = true;

    const renderPage = async () => {
      if (!pdfDoc || !canvasRef.current || rendered || renderingRef.current) return;
      
      renderingRef.current = true;

      try {
        const page = await pdfDoc.getPage(pageNumber);
        
        if (!isActive) return;

        // Use a reasonable scale for crisp text
        const viewport = page.getViewport({ scale });
        
        const canvas = canvasRef.current;
        const context = canvas.getContext('2d', { alpha: false });
        
        canvas.height = viewport.height;
        canvas.width = viewport.width;
        
        // Clear canvas with paper color
        context.fillStyle = '#fffdfa'; 
        context.fillRect(0, 0, canvas.width, canvas.height);

        const renderContext = {
          canvasContext: context,
          viewport: viewport,
          background: 'rgba(255, 255, 255, 0)'
        };

        renderTask = page.render(renderContext);
        await renderTask.promise;
        
        if (isActive) {
          setRendered(true);
        }
      } catch (err) {
        if (err.name !== 'RenderingCancelledException') {
          console.error(`Error rendering page ${pageNumber}:`, err);
        }
      } finally {
        renderingRef.current = false;
      }
    };

    renderPage();

    return () => {
      isActive = false;
      if (renderTask) {
        try {
          renderTask.cancel();
        } catch (e) {
          // ignore
        }
      }
    };
  }, [pdfDoc, pageNumber, scale, rendered]);

  return (
    <div 
      className="page-paper" 
      ref={ref}
      style={{
        backgroundColor: '#fffdfa',
        boxShadow: 'inset 0 0 30px rgba(0,0,0,0.02), inset 1px 0 3px rgba(0,0,0,0.05)',
        overflow: 'hidden',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        position: 'relative'
      }}
    >
      <canvas 
        ref={canvasRef} 
        style={{ 
          width: '100%', 
          height: '100%',
          objectFit: 'contain',
          opacity: rendered ? 1 : 0,
          transition: 'opacity 0.3s ease'
        }} 
      />
      
      {!rendered && (
        <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <div className="shimmer-text" style={{ color: 'var(--color-outline)' }}>Loading page...</div>
        </div>
      )}
      
      {/* Book center shadow effect (spine) */}
      <div 
        style={{
          position: 'absolute',
          top: 0,
          bottom: 0,
          left: pageNumber % 2 === 0 ? 'auto' : 0,
          right: pageNumber % 2 === 0 ? 0 : 'auto',
          width: '30px',
          background: pageNumber % 2 === 0 
            ? 'linear-gradient(to left, rgba(0,0,0,0.1) 0%, transparent 100%)' 
            : 'linear-gradient(to right, rgba(0,0,0,0.1) 0%, transparent 100%)',
          pointerEvents: 'none',
          zIndex: 10
        }}
      />
    </div>
  );
});

Page.displayName = 'Page';

export default function PdfFlipViewer({ file, initialPage = 0, onPageChange, onNumPagesChange, fontSize }) {
  const [pdfDoc, setPdfDoc] = useState(null);
  const [numPages, setNumPages] = useState(0);
  const [mounted, setMounted] = useState(false);
  const flipBookRef = useRef(null);

  useEffect(() => {
    const timer = setTimeout(() => setMounted(true), 100);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    const loadPdf = async () => {
      try {
        const arrayBuffer = await file.arrayBuffer();
        const loadingTask = pdfjsLib.getDocument(arrayBuffer);
        const pdf = await loadingTask.promise;
        setPdfDoc(pdf);
        
        // Cap pages for performance in this prototype if it's massive
        const pagesToLoad = Math.min(pdf.numPages, 100); 
        setNumPages(pagesToLoad);
        if (onNumPagesChange) onNumPagesChange(pagesToLoad);
      } catch (err) {
        console.error("Failed to load PDF:", err);
      }
    };
    
    if (file) {
      loadPdf();
    }
  }, [file, onNumPagesChange]);

  const handlePageFlip = (e) => {
    if (onPageChange) {
      onPageChange(e.data); // e.data is the new page index
    }
  };

  // Jump to initial page when flipbook is ready
  useEffect(() => {
    if (pdfDoc && flipBookRef.current && initialPage > 0) {
      // react-pageflip's turnToPage method
      try {
        flipBookRef.current.pageFlip().turnToPage(initialPage);
      } catch (err) {
        // ignore if not ready
      }
    }
  }, [pdfDoc, initialPage]);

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
      {!pdfDoc ? (
        <div className="text-body-lg shimmer-text">Opening your book...</div>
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
            {Array.from(new Array(numPages), (el, index) => (
              <Page 
                key={`page_${index + 1}`} 
                pageNumber={index + 1} 
                pdfDoc={pdfDoc} 
              />
            ))}
          </HTMLFlipBook>
        </div>
      )}
    </div>
  );
}
