import { useState } from 'react';
import { downloadAsEpub } from '../utils/pdfToEpub';

export default function ConvertButton({ file }) {
  const [converting, setConverting] = useState(false);
  const [progress, setProgress] = useState(0);

  const handleConvert = async () => {
    if (converting || !file) return;
    
    setConverting(true);
    setProgress(0);

    try {
      await downloadAsEpub(file, (p) => setProgress(p));
    } catch (err) {
      console.error('Conversion failed:', err);
      alert('Failed to convert this PDF. It might be image-based or protected.');
    } finally {
      setConverting(false);
      setProgress(0);
    }
  };

  return (
    <button
      onClick={handleConvert}
      disabled={converting}
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: '6px',
        padding: '8px 14px',
        borderRadius: '20px',
        border: '1px solid var(--color-outline-variant, #d4c8bc)',
        background: converting 
          ? 'var(--color-surface-container, #f5f0eb)' 
          : 'transparent',
        color: 'var(--color-on-surface, #1a1210)',
        fontSize: '12px',
        fontFamily: "'Inter', sans-serif",
        fontWeight: 500,
        letterSpacing: '0.03em',
        cursor: converting ? 'wait' : 'pointer',
        transition: 'all 200ms ease',
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      {/* Progress fill */}
      {converting && (
        <div 
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            bottom: 0,
            width: `${progress}%`,
            background: 'var(--color-primary-container, #e8d5c4)',
            transition: 'width 200ms ease-out',
            zIndex: 0,
          }}
        />
      )}
      
      <span style={{ position: 'relative', zIndex: 1, display: 'flex', alignItems: 'center', gap: '6px' }}>
        <span className="material-symbols-outlined" style={{ fontSize: '16px' }}>
          {converting ? 'hourglass_top' : 'swap_horiz'}
        </span>
        {converting ? `Converting ${progress}%` : 'Convert to EPUB'}
      </span>
    </button>
  );
}
