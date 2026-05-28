import { useRef } from 'react';

export default function ImportButton({ onFileSelect }) {
  const fileInputRef = useRef(null);

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file && (file.type === 'application/pdf' || file.name.endsWith('.epub') || file.type === 'application/epub+zip')) {
      onFileSelect(file);
    } else if (file) {
      alert("Please select a PDF or EPUB file.");
    }
  };

  return (
    <>
      <button 
        className="ripple"
        onClick={() => fileInputRef.current?.click()}
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 'var(--space-2)',
          background: 'var(--color-surface)',
          border: '1px solid var(--color-outline-variant)',
          borderRadius: 'var(--radius-full)',
          padding: 'var(--space-2) var(--space-4)',
          color: 'var(--color-on-surface)',
          cursor: 'pointer',
          transition: 'all var(--duration-normal) var(--ease-smooth)',
          boxShadow: 'var(--shadow-sm)'
        }}
        onMouseEnter={(e) => {
          e.currentTarget.style.borderColor = 'var(--color-primary)';
          e.currentTarget.style.boxShadow = 'var(--shadow-md)';
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.borderColor = 'var(--color-outline-variant)';
          e.currentTarget.style.boxShadow = 'var(--shadow-sm)';
        }}
      >
        <span className="material-symbols-outlined" style={{ fontSize: 18 }}>
          upload_file
        </span>
        <span className="text-label-md">Import Book</span>
      </button>

      <input 
        type="file" 
        ref={fileInputRef} 
        onChange={handleFileChange} 
        accept="application/pdf,.epub,application/epub+zip" 
        style={{ display: 'none' }} 
      />
    </>
  );
}
