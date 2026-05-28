import { useState, useRef, useCallback } from 'react';
import { createPortal } from 'react-dom';

/* ── Shared styles ────────────────────────────────────── */
const BRAND = () => (
  <div style={{ display:'flex', alignItems:'center', gap:'8px' }}>
    <span className="material-symbols-outlined" style={{ fontSize:'14px', color:'#6b5d52' }}>auto_stories</span>
    <span style={{ fontSize:'10px', letterSpacing:'0.15em', textTransform:'uppercase', color:'#6b5d52', fontFamily:"'Inter',sans-serif" }}>Editorial Journal</span>
  </div>
);

const ProgressBar = ({ progress, dark }) => (
  <div style={{ display:'flex', alignItems:'center', gap:'10px' }}>
    <div style={{ flex:1, height:'3px', background: dark ? 'rgba(255,255,255,0.1)' : 'rgba(44,30,22,0.06)', borderRadius:'2px' }}>
      <div style={{ width:`${progress}%`, height:'100%', background:'linear-gradient(90deg,#8b6f47,#c8b090)', borderRadius:'2px' }} />
    </div>
    <span style={{ fontSize:'12px', color: dark ? '#b5a89a' : '#6b5d52', fontFamily:"'Inter',sans-serif", fontWeight:600 }}>{progress}%</span>
  </div>
);

const trunc = (s, n) => s.length > n ? s.substring(0, n - 3) + '...' : s;

/* ── Card Templates ───────────────────────────────────── */

// 1. Dark moody
function Card1({ book, author, quote, progress, genre, pace, streak }) {
  return (
    <div style={{ width:'100%', aspectRatio:'9/16', borderRadius:'20px', background:'linear-gradient(165deg,#1a1210,#2c1e16 40%,#3d2b1f)', display:'flex', flexDirection:'column', justifyContent:'space-between', padding:'32px 28px', position:'relative', overflow:'hidden', color:'#fff' }}>
      <div style={{ position:'absolute', top:'-60px', right:'-40px', width:'200px', height:'200px', borderRadius:'50%', background:'rgba(200,180,160,0.08)' }} />
      <div style={{ position:'relative', zIndex:1 }}>
        <div style={{ fontSize:'10px', letterSpacing:'0.25em', textTransform:'uppercase', color:'#b5a89a', marginBottom:'8px' }}>Currently Reading</div>
        <div style={{ fontSize:'10px', letterSpacing:'0.15em', textTransform:'uppercase', color:'#8b7d6f', background:'rgba(200,180,160,0.1)', display:'inline-block', padding:'4px 10px', borderRadius:'20px' }}>{genre}</div>
      </div>
      <div style={{ position:'relative', zIndex:1, flex:1, display:'flex', flexDirection:'column', justifyContent:'center' }}>
        <div style={{ fontSize:'48px', fontFamily:"'Literata',serif", color:'#8b7d6f', lineHeight:0.8, marginBottom:'12px' }}>"</div>
        <p style={{ fontFamily:"'Literata',serif", fontSize:'16px', fontStyle:'italic', lineHeight:1.7, color:'#e8ddd0', margin:0 }}>{trunc(quote, 160)}</p>
      </div>
      <div style={{ position:'relative', zIndex:1 }}>
        <ProgressBar progress={progress} dark />
        {pace && <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'10px', margin:'14px 0' }}>
          <div style={{ textAlign:'center' }}>
            <div style={{ fontSize:'9px', letterSpacing:'0.12em', textTransform:'uppercase', color:'#8b7d6f', marginBottom:'2px' }}>Pace</div>
            <div style={{ fontSize:'16px', fontWeight:600, color:'#e8ddd0', fontFamily:"'Inter',sans-serif" }}>{pace}<span style={{ fontSize:'9px', color:'#8b7d6f' }}> min/pg</span></div>
          </div>
          <div style={{ textAlign:'center' }}>
            <div style={{ fontSize:'9px', letterSpacing:'0.12em', textTransform:'uppercase', color:'#8b7d6f', marginBottom:'2px' }}>Streak</div>
            <div style={{ fontSize:'16px', fontWeight:600, color:'#e8ddd0', fontFamily:"'Inter',sans-serif" }}>{streak}<span style={{ fontSize:'9px', color:'#8b7d6f' }}> days</span></div>
          </div>
        </div>}
        <h2 style={{ fontFamily:"'Literata',serif", fontSize:'22px', fontWeight:400, color:'#fff', margin:'16px 0 4px' }}>{book}</h2>
        <p style={{ fontSize:'13px', color:'#8b7d6f', margin:'0 0 20px' }}>{author}</p>
        <BRAND />
      </div>
    </div>
  );
}

// 2. Light editorial
function Card2({ book, author, quote, progress, genre, pace, streak }) {
  return (
    <div style={{ width:'100%', aspectRatio:'9/16', borderRadius:'20px', background:'linear-gradient(170deg,#fffdfa,#f5efe8 60%,#e8ddd0)', display:'flex', flexDirection:'column', justifyContent:'space-between', padding:'32px 28px', position:'relative', overflow:'hidden' }}>
      <div style={{ position:'absolute', top:'30px', right:'28px', fontSize:'120px', fontFamily:"'Literata',serif", color:'rgba(44,30,22,0.04)', lineHeight:1 }}>"</div>
      <div style={{ position:'relative', zIndex:1 }}>
        <div style={{ fontSize:'10px', letterSpacing:'0.25em', textTransform:'uppercase', color:'#8b7d6f', marginBottom:'12px' }}>A passage from</div>
        <h2 style={{ fontFamily:"'Literata',serif", fontSize:'26px', fontWeight:400, color:'#1a1210', margin:'0 0 6px' }}>{book}</h2>
        <p style={{ fontSize:'13px', color:'#6b5d52', margin:0 }}>{author}</p>
      </div>
      <div style={{ position:'relative', zIndex:1, flex:1, display:'flex', alignItems:'center', padding:'20px 0' }}>
        <blockquote style={{ fontFamily:"'Literata',serif", fontSize:'17px', fontStyle:'italic', lineHeight:1.8, color:'#2c1e16', margin:0, paddingLeft:'16px', borderLeft:'2px solid #c8b090' }}>{trunc(quote, 180)}</blockquote>
      </div>
      <div style={{ position:'relative', zIndex:1 }}>
        <div style={{ display:'flex', justifyContent:'space-between', marginBottom:'12px' }}>
          <span style={{ fontSize:'11px', color:'#8b7d6f', textTransform:'uppercase', letterSpacing:'0.1em' }}>{genre}</span>
          <span style={{ fontSize:'13px', color:'#6b5d52', fontWeight:600 }}>{progress}% read</span>
        </div>
        <ProgressBar progress={progress} />
        <div style={{ marginTop:'16px' }}><BRAND /></div>
      </div>
    </div>
  );
}

// 3. Navy circular
function Card3({ book, author, quote, progress, genre, pace, streak }) {
  const circ = 2 * Math.PI * 44;
  return (
    <div style={{ width:'100%', aspectRatio:'9/16', borderRadius:'20px', background:'linear-gradient(135deg,#2d3436,#1a1a2e 50%,#16213e)', display:'flex', flexDirection:'column', justifyContent:'center', alignItems:'center', padding:'40px 28px', position:'relative', overflow:'hidden', textAlign:'center' }}>
      <div style={{ position:'absolute', top:'50%', left:'50%', transform:'translate(-50%,-50%)', width:'300px', height:'300px', borderRadius:'50%', background:'radial-gradient(circle,rgba(200,176,144,0.12),transparent 70%)' }} />
      <div style={{ position:'relative', zIndex:1, display:'flex', flexDirection:'column', alignItems:'center', gap:'20px' }}>
        <div style={{ fontSize:'10px', letterSpacing:'0.3em', textTransform:'uppercase', color:'#8b7d6f' }}>{genre}</div>
        <div style={{ position:'relative', width:'100px', height:'100px' }}>
          <svg width="100" height="100" viewBox="0 0 100 100">
            <circle cx="50" cy="50" r="44" fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth="4" />
            <circle cx="50" cy="50" r="44" fill="none" stroke="#c8b090" strokeWidth="4" strokeDasharray={`${circ*progress/100} ${circ}`} strokeLinecap="round" transform="rotate(-90 50 50)" />
          </svg>
          <div style={{ position:'absolute', inset:0, display:'flex', alignItems:'center', justifyContent:'center' }}>
            <span style={{ fontSize:'22px', fontWeight:600, color:'#e8ddd0' }}>{progress}%</span>
          </div>
        </div>
        <h2 style={{ fontFamily:"'Literata',serif", fontSize:'24px', fontWeight:400, color:'#fff', margin:0 }}>{book}</h2>
        <p style={{ fontSize:'13px', color:'#8b7d6f', margin:0 }}>{author}</p>
        {pace && <div style={{ display:'flex', gap:'20px', justifyContent:'center', margin:'4px 0' }}>
          <div><div style={{ fontSize:'9px', letterSpacing:'0.12em', textTransform:'uppercase', color:'#8b7d6f', marginBottom:'2px' }}>Pace</div><div style={{ fontSize:'15px', fontWeight:600, color:'#e8ddd0' }}>{pace}<span style={{ fontSize:'9px', color:'#8b7d6f' }}> min/pg</span></div></div>
          <div><div style={{ fontSize:'9px', letterSpacing:'0.12em', textTransform:'uppercase', color:'#8b7d6f', marginBottom:'2px' }}>Streak</div><div style={{ fontSize:'15px', fontWeight:600, color:'#e8ddd0' }}>{streak}<span style={{ fontSize:'9px', color:'#8b7d6f' }}> days</span></div></div>
        </div>}
        <div style={{ width:'40px', height:'1px', background:'rgba(200,180,160,0.3)' }} />
        <p style={{ fontFamily:"'Literata',serif", fontSize:'14px', fontStyle:'italic', lineHeight:1.8, color:'rgba(232,221,208,0.8)', margin:0, maxWidth:'260px' }}>{trunc(quote, 120)}</p>
        <BRAND />
      </div>
    </div>
  );
}

// 4. Split band
function Card4({ book, author, quote, progress, genre, pace, streak }) {
  return (
    <div style={{ width:'100%', aspectRatio:'9/16', borderRadius:'20px', background:'#fffdfa', overflow:'hidden' }}>
      <div style={{ height:'40%', background:'linear-gradient(135deg,#c8b090,#8b6f47)', display:'flex', flexDirection:'column', justifyContent:'flex-end', padding:'28px' }}>
        <div style={{ fontSize:'10px', letterSpacing:'0.25em', textTransform:'uppercase', color:'rgba(255,255,255,0.6)', marginBottom:'8px' }}>{genre}</div>
        <h2 style={{ fontFamily:"'Literata',serif", fontSize:'28px', fontWeight:400, color:'#fff', margin:'0 0 4px' }}>{book}</h2>
        <p style={{ fontSize:'14px', color:'rgba(255,255,255,0.7)', margin:0 }}>{author}</p>
      </div>
      <div style={{ flex:1, padding:'24px 28px', display:'flex', flexDirection:'column', justifyContent:'space-between' }}>
        <blockquote style={{ fontFamily:"'Literata',serif", fontSize:'15px', fontStyle:'italic', lineHeight:1.8, color:'#2c1e16', margin:0 }}>{trunc(quote, 160)}</blockquote>
        <div>
        {pace && <div style={{ display:'flex', gap:'14px', marginBottom:'12px' }}>
          <div><span style={{ fontSize:'9px', color:'#8b7d6f', letterSpacing:'0.1em', textTransform:'uppercase' }}>Pace </span><span style={{ fontSize:'13px', fontWeight:600, color:'#2c1e16' }}>{pace}</span><span style={{ fontSize:'9px', color:'#8b7d6f' }}> min/pg</span></div>
          <div><span style={{ fontSize:'9px', color:'#8b7d6f', letterSpacing:'0.1em', textTransform:'uppercase' }}>Streak </span><span style={{ fontSize:'13px', fontWeight:600, color:'#2c1e16' }}>{streak}</span><span style={{ fontSize:'9px', color:'#8b7d6f' }}> days</span></div>
        </div>}
          <div style={{ display:'flex', justifyContent:'space-between', marginBottom:'8px' }}>
            <span style={{ fontSize:'12px', color:'#8b7d6f' }}>Reading Progress</span>
            <span style={{ fontSize:'14px', color:'#2c1e16', fontWeight:700 }}>{progress}%</span>
          </div>
          <ProgressBar progress={progress} />
          <div style={{ marginTop:'16px' }}><BRAND /></div>
        </div>
      </div>
    </div>
  );
}

// 5. TRANSPARENT — for Instagram Stories overlay
function Card5({ book, author, quote, progress, genre, pace, streak }) {
  return (
    <div style={{ width:'100%', aspectRatio:'9/16', borderRadius:'20px', display:'flex', flexDirection:'column', justifyContent:'space-between', padding:'32px 28px', position:'relative', overflow:'hidden' }}>
      {/* Checkerboard preview (only visible in modal, transparent in export) */}
      <div className="share-card-transparent-bg" style={{ position:'absolute', inset:0, zIndex:0 }} />
      {/* Transparent label */}
      <div style={{ position:'relative', zIndex:1 }}>
        <div style={{ display:'inline-block', padding:'4px 10px', borderRadius:'6px', border:'1.5px solid rgba(255,255,255,0.4)', fontSize:'9px', letterSpacing:'0.2em', textTransform:'uppercase', color:'#fff', fontWeight:700, backdropFilter:'blur(4px)', background:'rgba(0,0,0,0.2)' }}>Transparent</div>
      </div>
      {/* Stats */}
      <div style={{ position:'relative', zIndex:1, textAlign:'center' }}>
        <div style={{ fontSize:'11px', letterSpacing:'0.15em', textTransform:'uppercase', color:'rgba(255,255,255,0.7)', marginBottom:'4px' }}>Reading</div>
        <div style={{ fontSize:'36px', fontWeight:700, color:'#fff', fontFamily:"'Inter',sans-serif", lineHeight:1.1, textShadow:'0 2px 12px rgba(0,0,0,0.4)' }}>{progress}%</div>
        <div style={{ fontSize:'11px', color:'rgba(255,255,255,0.6)', marginTop:'2px', letterSpacing:'0.05em' }}>Complete</div>
        {pace && <div style={{ display:'flex', gap:'16px', justifyContent:'center', marginTop:'12px' }}>
          <div style={{ textShadow:'0 1px 6px rgba(0,0,0,0.4)' }}><span style={{ fontSize:'9px', letterSpacing:'0.1em', textTransform:'uppercase', color:'rgba(255,255,255,0.5)' }}>Pace </span><span style={{ fontSize:'14px', fontWeight:600, color:'#fff' }}>{pace}</span><span style={{ fontSize:'9px', color:'rgba(255,255,255,0.5)' }}> min/pg</span></div>
          <div style={{ textShadow:'0 1px 6px rgba(0,0,0,0.4)' }}><span style={{ fontSize:'9px', letterSpacing:'0.1em', textTransform:'uppercase', color:'rgba(255,255,255,0.5)' }}>Streak </span><span style={{ fontSize:'14px', fontWeight:600, color:'#fff' }}>{streak}</span><span style={{ fontSize:'9px', color:'rgba(255,255,255,0.5)' }}> days</span></div>
        </div>}
      </div>
      {/* Book & quote */}
      <div style={{ position:'relative', zIndex:1, textAlign:'center' }}>
        <p style={{ fontFamily:"'Literata',serif", fontSize:'14px', fontStyle:'italic', lineHeight:1.7, color:'rgba(255,255,255,0.9)', margin:'0 0 16px', textShadow:'0 1px 8px rgba(0,0,0,0.5)' }}>{trunc(quote, 100)}</p>
        <h2 style={{ fontFamily:"'Literata',serif", fontSize:'20px', fontWeight:400, color:'#fff', margin:'0 0 4px', textShadow:'0 2px 8px rgba(0,0,0,0.4)' }}>{book}</h2>
        <p style={{ fontSize:'12px', color:'rgba(255,255,255,0.7)', margin:'0 0 16px', textShadow:'0 1px 4px rgba(0,0,0,0.3)' }}>{author}</p>
        <div style={{ display:'flex', alignItems:'center', justifyContent:'center', gap:'6px' }}>
          <span className="material-symbols-outlined" style={{ fontSize:'14px', color:'rgba(255,255,255,0.5)' }}>auto_stories</span>
          <span style={{ fontSize:'9px', letterSpacing:'0.2em', textTransform:'uppercase', color:'rgba(255,255,255,0.5)' }}>Editorial Journal</span>
        </div>
      </div>
    </div>
  );
}

const TEMPLATES = [Card1, Card2, Card3, Card4, Card5];
const TEMPLATE_LABELS = ['Dark', 'Light', 'Minimal', 'Split', 'Story'];

/* ── Share Actions ────────────────────────────────────── */

function ShareActions({ cardRef, book, isTransparent }) {
  const [feedback, setFeedback] = useState(null);

  const captureCard = useCallback(async () => {
    if (!cardRef.current) return null;
    const { default: html2canvas } = await import('html2canvas');
    return await html2canvas(cardRef.current, { scale: 2, backgroundColor: isTransparent ? null : undefined, useCORS: true });
  }, [cardRef, isTransparent]);

  const showFeedback = (msg) => { setFeedback(msg); setTimeout(() => setFeedback(null), 2000); };

  const handleCopy = async () => {
    try {
      const canvas = await captureCard();
      canvas?.toBlob(async b => { await navigator.clipboard.write([new ClipboardItem({'image/png':b})]); showFeedback('Copied!'); });
    } catch(e) { console.error(e); }
  };

  const handleSave = async () => {
    try {
      const canvas = await captureCard();
      if (!canvas) return;
      const a = document.createElement('a');
      a.download = `${book.replace(/\s+/g,'_')}_share.png`;
      a.href = canvas.toDataURL('image/png');
      a.click();
      showFeedback('Saved!');
    } catch(e) { console.error(e); }
  };

  const handleShare = async () => {
    try {
      const canvas = await captureCard();
      canvas?.toBlob(async b => {
        const file = new File([b], `${book}_share.png`, { type:'image/png' });
        if (navigator.share) await navigator.share({ title:`Reading ${book}`, text:'Check out what I\'m reading on Editorial Journal!', files:[file] });
      });
    } catch(e) { console.error(e); }
  };

  const actions = [
    { icon:'content_copy', label:'Copy', onClick:handleCopy },
    { icon:'download', label:'Save', onClick:handleSave },
    { icon:'link', label:'Link', onClick:() => { navigator.clipboard.writeText(window.location.href); showFeedback('Link copied!'); }},
    { icon:'ios_share', label:'More', onClick:handleShare },
  ];

  return (
    <div style={{ position:'relative' }}>
      {/* Feedback toast */}
      {feedback && (
        <div style={{ position:'absolute', top:'-40px', left:'50%', transform:'translateX(-50%)', background:'#c8b090', color:'#1a1210', padding:'6px 16px', borderRadius:'20px', fontSize:'12px', fontWeight:600, fontFamily:"'Inter',sans-serif", animation:'fadeInUp 200ms ease', whiteSpace:'nowrap' }}>{feedback}</div>
      )}
      {/* Instagram Story button */}
      <div style={{ display:'flex', justifyContent:'center', marginBottom:'20px' }}>
        <button onClick={handleShare} style={{ display:'flex', alignItems:'center', gap:'10px', background:'linear-gradient(135deg,#833ab4,#fd1d1d,#fcb045)', border:'none', borderRadius:'16px', padding:'12px 24px', cursor:'pointer' }}>
          <span style={{ fontSize:'18px', color:'#fff' }}>📷</span>
          <span style={{ fontSize:'13px', fontWeight:600, color:'#fff', fontFamily:"'Inter',sans-serif" }}>Instagram Story</span>
        </button>
      </div>
      {/* Action buttons */}
      <div style={{ display:'flex', gap:'8px', justifyContent:'center' }}>
        {actions.map(a => (
          <button key={a.label} onClick={a.onClick} style={{ display:'flex', flexDirection:'column', alignItems:'center', gap:'6px', background:'none', border:'none', cursor:'pointer', padding:'8px 14px' }}>
            <div style={{ width:'50px', height:'50px', borderRadius:'50%', background:'rgba(255,255,255,0.08)', border:'1px solid rgba(255,255,255,0.06)', display:'flex', alignItems:'center', justifyContent:'center', transition:'all 150ms ease' }}>
              <span className="material-symbols-outlined" style={{ fontSize:'20px', color:'#e8ddd0' }}>{a.icon}</span>
            </div>
            <span style={{ fontSize:'10px', color:'#8b7d6f', fontFamily:"'Inter',sans-serif", letterSpacing:'0.02em' }}>{a.label}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

/* ── Main Modal ───────────────────────────────────────── */

export default function ShareCardModal({ item, onClose }) {
  const [active, setActive] = useState(0);
  const cardRef = useRef(null);
  const touchRef = useRef(null);

  if (!item) return null;

  const props = { book:item.book, author:item.author, quote:item.quote.replace(/^"|"$/g,''), progress:item.progress, genre:item.genre, pace:item.pace || '1.2', streak:item.streak || 14 };
  const ActiveCard = TEMPLATES[active];
  const isTransparent = active === 4;

  const handleSwipeStart = (e) => { touchRef.current = e.touches[0].clientX; };
  const handleSwipeEnd = (e) => {
    if (!touchRef.current) return;
    const diff = touchRef.current - e.changedTouches[0].clientX;
    if (Math.abs(diff) > 50) setActive(a => diff > 0 ? Math.min(a+1, TEMPLATES.length-1) : Math.max(a-1, 0));
    touchRef.current = null;
  };

  return createPortal(
    <div style={{ position:'fixed', inset:0, zIndex:9998, display:'flex', flexDirection:'column', justifyContent:'flex-end', animation:'shareModalIn 300ms ease forwards' }}>
      <style>{`
        @keyframes shareModalIn { from{opacity:0} to{opacity:1} }
        @keyframes shareSheetUp { from{transform:translateY(100%)} to{transform:translateY(0)} }
        @keyframes fadeInUp { from{opacity:0;transform:translateX(-50%) translateY(8px)} to{opacity:1;transform:translateX(-50%) translateY(0)} }
        .share-card-transparent-bg {
          background-image: linear-gradient(45deg, #3a3a3a 25%, transparent 25%), linear-gradient(-45deg, #3a3a3a 25%, transparent 25%), linear-gradient(45deg, transparent 75%, #3a3a3a 75%), linear-gradient(-45deg, transparent 75%, #3a3a3a 75%);
          background-size: 16px 16px;
          background-position: 0 0, 0 8px, 8px -8px, -8px 0px;
          background-color: #2a2a2a;
          border-radius: 20px;
        }
      `}</style>

      {/* Backdrop */}
      <div onClick={onClose} style={{ position:'absolute', inset:0, background:'rgba(0,0,0,0.88)', backdropFilter:'blur(12px)', WebkitBackdropFilter:'blur(12px)' }} />

      {/* Sheet */}
      <div style={{ position:'relative', zIndex:1, background:'linear-gradient(180deg,#1e1714,#151210)', borderRadius:'28px 28px 0 0', padding:'12px 16px 36px', maxHeight:'95dvh', display:'flex', flexDirection:'column', animation:'shareSheetUp 350ms cubic-bezier(0.16,1,0.3,1) forwards', boxShadow:'0 -8px 40px rgba(0,0,0,0.4)' }}>
        {/* Handle + Header */}
        <div style={{ display:'flex', flexDirection:'column', alignItems:'center', marginBottom:'12px' }}>
          <div style={{ width:'36px', height:'4px', borderRadius:'2px', background:'rgba(255,255,255,0.12)', marginBottom:'14px' }} />
          <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', width:'100%' }}>
            <button onClick={onClose} style={{ background:'none', border:'none', color:'#b5a89a', fontSize:'14px', fontFamily:"'Inter',sans-serif", cursor:'pointer', padding:'4px 8px' }}>Close</button>
            <span style={{ fontSize:'15px', fontWeight:600, color:'#e8ddd0', fontFamily:"'Inter',sans-serif", letterSpacing:'0.03em' }}>Share Activity</span>
            <div style={{ width:'50px' }} />
          </div>
        </div>

        {/* Card Preview */}
        <div onTouchStart={handleSwipeStart} onTouchEnd={handleSwipeEnd} style={{ flex:1, display:'flex', justifyContent:'center', alignItems:'center', padding:'0 20px', marginBottom:'12px', minHeight:0, overflow:'hidden' }}>
          <div ref={cardRef} style={{ width:'100%', maxWidth:'260px', transition:'all 300ms cubic-bezier(0.16,1,0.3,1)' }}>
            <ActiveCard {...props} />
          </div>
        </div>

        {/* Template Selector */}
        <div style={{ display:'flex', justifyContent:'center', gap:'6px', marginBottom:'20px' }}>
          {TEMPLATES.map((_, i) => (
            <button key={i} onClick={() => setActive(i)} style={{ display:'flex', flexDirection:'column', alignItems:'center', gap:'4px', background:'none', border:'none', cursor:'pointer', padding:'4px 6px', opacity: active===i ? 1 : 0.5, transition:'all 200ms ease' }}>
              <div style={{ width: active===i ? '20px' : '8px', height:'8px', borderRadius:'4px', background: active===i ? '#c8b090' : 'rgba(255,255,255,0.2)', transition:'all 250ms ease' }} />
              <span style={{ fontSize:'9px', color: active===i ? '#c8b090' : '#6b5d52', fontFamily:"'Inter',sans-serif", letterSpacing:'0.05em' }}>{TEMPLATE_LABELS[i]}</span>
            </button>
          ))}
        </div>

        {/* Share Actions */}
        <ShareActions cardRef={cardRef} book={item.book} isTransparent={isTransparent} />
      </div>
    </div>,
    document.body
  );
}
