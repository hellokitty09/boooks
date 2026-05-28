import { useState, useEffect, useRef, useCallback } from 'react';
import BookCover from '../components/BookCover';
import { useCountUp } from '../hooks/useAnimateOnView';

/* ── Reusable Bits ──────────────────────────────────────── */
const trunc = (s, n) => s.length > n ? s.slice(0, n - 3) + '…' : s;

const BRAND = ({ light }) => (
  <div style={{ display:'flex', alignItems:'center', gap:'6px', justifyContent:'center' }}>
    <span className="material-symbols-outlined" style={{ fontSize:'13px', color: light ? '#6b5d52' : 'rgba(255,255,255,0.4)' }}>auto_stories</span>
    <span style={{ fontSize:'9px', letterSpacing:'0.18em', textTransform:'uppercase', color: light ? '#6b5d52' : 'rgba(255,255,255,0.4)', fontFamily:"'Inter',sans-serif" }}>Editorial Journal</span>
  </div>
);

/* ── 5 Templates ────────────────────────────────────────── */
function TemplateDark({ data }) {
  const { book, author, quote, progress, genre, pace, streak } = data;
  return (
    <div style={{ width:'100%', aspectRatio:'9/16', borderRadius:'24px', background:'linear-gradient(165deg,#1a1210,#2c1e16 40%,#3d2b1f)', display:'flex', flexDirection:'column', justifyContent:'space-between', padding:'32px 24px', position:'relative', overflow:'hidden' }}>
      <div style={{ position:'absolute', top:'-60px', right:'-40px', width:'200px', height:'200px', borderRadius:'50%', background:'rgba(200,180,160,0.08)' }} />
      <div style={{ position:'absolute', bottom:'-80px', left:'-60px', width:'250px', height:'250px', borderRadius:'50%', background:'rgba(200,180,160,0.05)' }} />
      <div style={{ position:'relative', zIndex:1 }}>
        <div style={{ fontSize:'9px', letterSpacing:'0.25em', textTransform:'uppercase', color:'#b5a89a', marginBottom:'8px' }}>Currently Reading</div>
        <div style={{ fontSize:'9px', letterSpacing:'0.15em', textTransform:'uppercase', color:'#8b7d6f', background:'rgba(200,180,160,0.1)', display:'inline-block', padding:'4px 10px', borderRadius:'20px' }}>{genre}</div>
      </div>
      <div style={{ position:'relative', zIndex:1, flex:1, display:'flex', flexDirection:'column', justifyContent:'center' }}>
        <div style={{ fontSize:'42px', fontFamily:"'Literata',serif", color:'#8b7d6f', lineHeight:0.8, marginBottom:'10px' }}>"</div>
        <p style={{ fontFamily:"'Literata',serif", fontSize:'14px', fontStyle:'italic', lineHeight:1.7, color:'#e8ddd0', margin:0 }}>{trunc(quote, 140)}</p>
      </div>
      <div style={{ position:'relative', zIndex:1 }}>
        {pace && <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'12px', marginBottom:'14px' }}>
          <div style={{ textAlign:'center' }}>
            <div style={{ fontSize:'9px', letterSpacing:'0.15em', textTransform:'uppercase', color:'#8b7d6f', marginBottom:'2px' }}>Pace</div>
            <div style={{ fontSize:'18px', fontWeight:600, color:'#e8ddd0', fontFamily:"'Inter',sans-serif" }}>{pace}<span style={{ fontSize:'10px', color:'#8b7d6f' }}> min/pg</span></div>
          </div>
          <div style={{ textAlign:'center' }}>
            <div style={{ fontSize:'9px', letterSpacing:'0.15em', textTransform:'uppercase', color:'#8b7d6f', marginBottom:'2px' }}>Streak</div>
            <div style={{ fontSize:'18px', fontWeight:600, color:'#e8ddd0', fontFamily:"'Inter',sans-serif" }}>{streak}<span style={{ fontSize:'10px', color:'#8b7d6f' }}> days</span></div>
          </div>
        </div>}
        <div style={{ display:'flex', alignItems:'center', gap:'10px', marginBottom:'14px' }}>
          <div style={{ flex:1, height:'3px', background:'rgba(255,255,255,0.1)', borderRadius:'2px' }}>
            <div style={{ width:`${progress}%`, height:'100%', background:'linear-gradient(90deg,#c8b090,#e8d5c4)', borderRadius:'2px' }} />
          </div>
          <span style={{ fontSize:'11px', color:'#b5a89a', fontWeight:600 }}>{progress}%</span>
        </div>
        <h2 style={{ fontFamily:"'Literata',serif", fontSize:'20px', fontWeight:400, color:'#fff', margin:'0 0 4px' }}>{book}</h2>
        <p style={{ fontSize:'12px', color:'#8b7d6f', margin:'0 0 16px' }}>{author}</p>
        <BRAND />
      </div>
    </div>
  );
}

function TemplateLight({ data }) {
  const { book, author, quote, progress, genre, pace, streak } = data;
  return (
    <div style={{ width:'100%', aspectRatio:'9/16', borderRadius:'24px', background:'linear-gradient(170deg,#fffdfa,#f5efe8 60%,#e8ddd0)', display:'flex', flexDirection:'column', justifyContent:'space-between', padding:'32px 24px', position:'relative', overflow:'hidden' }}>
      <div style={{ position:'absolute', top:'30px', right:'24px', fontSize:'100px', fontFamily:"'Literata',serif", color:'rgba(44,30,22,0.04)', lineHeight:1 }}>"</div>
      <div>
        <div style={{ fontSize:'9px', letterSpacing:'0.25em', textTransform:'uppercase', color:'#8b7d6f', marginBottom:'10px' }}>A passage from</div>
        <h2 style={{ fontFamily:"'Literata',serif", fontSize:'22px', fontWeight:400, color:'#1a1210', margin:'0 0 4px' }}>{book}</h2>
        <p style={{ fontSize:'12px', color:'#6b5d52', margin:0 }}>{author}</p>
      </div>
      <div style={{ flex:1, display:'flex', alignItems:'center', padding:'16px 0' }}>
        <blockquote style={{ fontFamily:"'Literata',serif", fontSize:'15px', fontStyle:'italic', lineHeight:1.8, color:'#2c1e16', margin:0, paddingLeft:'14px', borderLeft:'2px solid #c8b090' }}>{trunc(quote, 160)}</blockquote>
      </div>
      <div>
        {pace && <div style={{ display:'flex', gap:'16px', marginBottom:'14px' }}>
          <div><span style={{ fontSize:'9px', color:'#8b7d6f', letterSpacing:'0.1em', textTransform:'uppercase' }}>Pace </span><span style={{ fontSize:'14px', fontWeight:600, color:'#2c1e16' }}>{pace}</span><span style={{ fontSize:'10px', color:'#8b7d6f' }}> min/pg</span></div>
          <div><span style={{ fontSize:'9px', color:'#8b7d6f', letterSpacing:'0.1em', textTransform:'uppercase' }}>Streak </span><span style={{ fontSize:'14px', fontWeight:600, color:'#2c1e16' }}>{streak}</span><span style={{ fontSize:'10px', color:'#8b7d6f' }}> days</span></div>
        </div>}
        <div style={{ display:'flex', justifyContent:'space-between', marginBottom:'8px' }}>
          <span style={{ fontSize:'10px', color:'#8b7d6f', textTransform:'uppercase', letterSpacing:'0.1em' }}>{genre}</span>
          <span style={{ fontSize:'12px', color:'#6b5d52', fontWeight:600 }}>{progress}% read</span>
        </div>
        <div style={{ height:'4px', background:'rgba(44,30,22,0.06)', borderRadius:'2px', marginBottom:'14px' }}>
          <div style={{ width:`${progress}%`, height:'100%', background:'linear-gradient(90deg,#8b6f47,#c8b090)', borderRadius:'2px' }} />
        </div>
        <BRAND light />
      </div>
    </div>
  );
}

function TemplateMinimal({ data }) {
  const { book, author, quote, progress, genre, pace, streak } = data;
  const circ = 2 * Math.PI * 44;
  return (
    <div style={{ width:'100%', aspectRatio:'9/16', borderRadius:'24px', background:'linear-gradient(135deg,#2d3436,#1a1a2e 50%,#16213e)', display:'flex', flexDirection:'column', justifyContent:'center', alignItems:'center', padding:'36px 24px', position:'relative', overflow:'hidden', textAlign:'center' }}>
      <div style={{ position:'absolute', top:'50%', left:'50%', transform:'translate(-50%,-50%)', width:'300px', height:'300px', borderRadius:'50%', background:'radial-gradient(circle,rgba(200,176,144,0.12),transparent 70%)' }} />
      <div style={{ position:'relative', zIndex:1, display:'flex', flexDirection:'column', alignItems:'center', gap:'16px' }}>
        <div style={{ fontSize:'9px', letterSpacing:'0.3em', textTransform:'uppercase', color:'#8b7d6f' }}>{genre}</div>
        <div style={{ position:'relative', width:'90px', height:'90px' }}>
          <svg width="90" height="90" viewBox="0 0 100 100">
            <circle cx="50" cy="50" r="44" fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth="4" />
            <circle cx="50" cy="50" r="44" fill="none" stroke="#c8b090" strokeWidth="4" strokeDasharray={`${circ*progress/100} ${circ}`} strokeLinecap="round" transform="rotate(-90 50 50)" />
          </svg>
          <div style={{ position:'absolute', inset:0, display:'flex', alignItems:'center', justifyContent:'center' }}>
            <span style={{ fontSize:'20px', fontWeight:600, color:'#e8ddd0' }}>{progress}%</span>
          </div>
        </div>
        <h2 style={{ fontFamily:"'Literata',serif", fontSize:'22px', fontWeight:400, color:'#fff', margin:0 }}>{book}</h2>
        <p style={{ fontSize:'12px', color:'#8b7d6f', margin:0 }}>{author}</p>
        {pace && <div style={{ display:'flex', gap:'20px', justifyContent:'center', margin:'4px 0' }}>
          <div><div style={{ fontSize:'9px', letterSpacing:'0.12em', textTransform:'uppercase', color:'#8b7d6f', marginBottom:'2px' }}>Pace</div><div style={{ fontSize:'15px', fontWeight:600, color:'#e8ddd0' }}>{pace}<span style={{ fontSize:'9px', color:'#8b7d6f' }}> min/pg</span></div></div>
          <div><div style={{ fontSize:'9px', letterSpacing:'0.12em', textTransform:'uppercase', color:'#8b7d6f', marginBottom:'2px' }}>Streak</div><div style={{ fontSize:'15px', fontWeight:600, color:'#e8ddd0' }}>{streak}<span style={{ fontSize:'9px', color:'#8b7d6f' }}> days</span></div></div>
        </div>}
        <div style={{ width:'40px', height:'1px', background:'rgba(200,180,160,0.3)' }} />
        <p style={{ fontFamily:"'Literata',serif", fontSize:'13px', fontStyle:'italic', lineHeight:1.7, color:'rgba(232,221,208,0.8)', margin:0, maxWidth:'240px' }}>{trunc(quote, 110)}</p>
        <BRAND />
      </div>
    </div>
  );
}

function TemplateSplit({ data }) {
  const { book, author, quote, progress, genre, pace, streak } = data;
  return (
    <div style={{ width:'100%', aspectRatio:'9/16', borderRadius:'24px', background:'#fffdfa', overflow:'hidden', display:'flex', flexDirection:'column' }}>
      <div style={{ height:'38%', background:'linear-gradient(135deg,#c8b090,#8b6f47)', display:'flex', flexDirection:'column', justifyContent:'flex-end', padding:'24px' }}>
        <div style={{ fontSize:'9px', letterSpacing:'0.25em', textTransform:'uppercase', color:'rgba(255,255,255,0.6)', marginBottom:'6px' }}>{genre}</div>
        <h2 style={{ fontFamily:"'Literata',serif", fontSize:'24px', fontWeight:400, color:'#fff', margin:'0 0 4px' }}>{book}</h2>
        <p style={{ fontSize:'13px', color:'rgba(255,255,255,0.7)', margin:0 }}>{author}</p>
      </div>
      <div style={{ flex:1, padding:'20px 24px', display:'flex', flexDirection:'column', justifyContent:'space-between' }}>
        <blockquote style={{ fontFamily:"'Literata',serif", fontSize:'14px', fontStyle:'italic', lineHeight:1.8, color:'#2c1e16', margin:0 }}>{trunc(quote, 140)}</blockquote>
        <div>
          {pace && <div style={{ display:'flex', gap:'14px', marginBottom:'10px' }}>
            <div><span style={{ fontSize:'9px', color:'#8b7d6f', letterSpacing:'0.1em', textTransform:'uppercase' }}>Pace </span><span style={{ fontSize:'13px', fontWeight:600, color:'#2c1e16' }}>{pace}</span><span style={{ fontSize:'9px', color:'#8b7d6f' }}> min/pg</span></div>
            <div><span style={{ fontSize:'9px', color:'#8b7d6f', letterSpacing:'0.1em', textTransform:'uppercase' }}>Streak </span><span style={{ fontSize:'13px', fontWeight:600, color:'#2c1e16' }}>{streak}</span><span style={{ fontSize:'9px', color:'#8b7d6f' }}> days</span></div>
          </div>}
          <div style={{ display:'flex', justifyContent:'space-between', marginBottom:'6px' }}>
            <span style={{ fontSize:'11px', color:'#8b7d6f' }}>Progress</span>
            <span style={{ fontSize:'13px', color:'#2c1e16', fontWeight:700 }}>{progress}%</span>
          </div>
          <div style={{ height:'5px', background:'#f0e8df', borderRadius:'3px', marginBottom:'12px' }}>
            <div style={{ width:`${progress}%`, height:'100%', background:'linear-gradient(90deg,#8b6f47,#c8b090)', borderRadius:'3px' }} />
          </div>
          <BRAND light />
        </div>
      </div>
    </div>
  );
}

function TemplateTransparent({ data }) {
  const { book, author, quote, progress, pace, streak } = data;
  return (
    <div style={{ width:'100%', aspectRatio:'9/16', borderRadius:'24px', display:'flex', flexDirection:'column', justifyContent:'space-between', padding:'32px 24px', position:'relative', overflow:'hidden' }}>
      <div className="share-card-transparent-bg" style={{ position:'absolute', inset:0, zIndex:0 }} />
      <div style={{ position:'relative', zIndex:1 }}>
        <div style={{ display:'inline-block', padding:'4px 10px', borderRadius:'6px', border:'1.5px solid rgba(255,255,255,0.4)', fontSize:'8px', letterSpacing:'0.2em', textTransform:'uppercase', color:'#fff', fontWeight:700, backdropFilter:'blur(4px)', background:'rgba(0,0,0,0.2)' }}>Transparent</div>
      </div>
      <div style={{ position:'relative', zIndex:1, textAlign:'center' }}>
        <div style={{ fontSize:'10px', letterSpacing:'0.15em', textTransform:'uppercase', color:'rgba(255,255,255,0.7)', marginBottom:'4px' }}>Reading</div>
        <div style={{ fontSize:'34px', fontWeight:700, color:'#fff', fontFamily:"'Inter',sans-serif", lineHeight:1, textShadow:'0 2px 12px rgba(0,0,0,0.5)' }}>{progress}%</div>
        <div style={{ fontSize:'10px', color:'rgba(255,255,255,0.5)', marginTop:'2px' }}>Complete</div>
        {pace && <div style={{ display:'flex', gap:'16px', justifyContent:'center', marginTop:'12px' }}>
          <div style={{ textShadow:'0 1px 6px rgba(0,0,0,0.4)' }}><span style={{ fontSize:'9px', letterSpacing:'0.1em', textTransform:'uppercase', color:'rgba(255,255,255,0.5)' }}>Pace </span><span style={{ fontSize:'14px', fontWeight:600, color:'#fff' }}>{pace}</span><span style={{ fontSize:'9px', color:'rgba(255,255,255,0.5)' }}> min/pg</span></div>
          <div style={{ textShadow:'0 1px 6px rgba(0,0,0,0.4)' }}><span style={{ fontSize:'9px', letterSpacing:'0.1em', textTransform:'uppercase', color:'rgba(255,255,255,0.5)' }}>Streak </span><span style={{ fontSize:'14px', fontWeight:600, color:'#fff' }}>{streak}</span><span style={{ fontSize:'9px', color:'rgba(255,255,255,0.5)' }}> days</span></div>
        </div>}
      </div>
      <div style={{ position:'relative', zIndex:1, textAlign:'center' }}>
        <p style={{ fontFamily:"'Literata',serif", fontSize:'13px', fontStyle:'italic', lineHeight:1.7, color:'rgba(255,255,255,0.9)', margin:'0 0 14px', textShadow:'0 1px 8px rgba(0,0,0,0.5)' }}>{trunc(quote, 90)}</p>
        <h2 style={{ fontFamily:"'Literata',serif", fontSize:'18px', fontWeight:400, color:'#fff', margin:'0 0 4px', textShadow:'0 2px 8px rgba(0,0,0,0.4)' }}>{book}</h2>
        <p style={{ fontSize:'11px', color:'rgba(255,255,255,0.7)', margin:'0 0 12px' }}>{author}</p>
        <BRAND />
      </div>
    </div>
  );
}

const TEMPLATES = [TemplateDark, TemplateLight, TemplateMinimal, TemplateSplit, TemplateTransparent];
const LABELS = ['Dark', 'Light', 'Minimal', 'Split', 'Story'];

/* ── Share Page ─────────────────────────────────────────── */
export default function SharePage() {
  const [mounted, setMounted] = useState(false);
  const [active, setActive] = useState(0);
  const [feedback, setFeedback] = useState(null);
  const cardRef = useRef(null);
  const touchRef = useRef(null);
  const [pace, triggerPace] = useCountUp(1.2 * 10, 1500, 0);
  const [streak, triggerStreak] = useCountUp(14, 1500, 0);

  useEffect(() => {
    const t = setTimeout(() => { setMounted(true); triggerPace(); triggerStreak(); }, 100);
    return () => clearTimeout(t);
  }, []);

  const data = {
    book: 'The Great Gatsby',
    author: 'F. Scott Fitzgerald',
    quote: '"So we beat on, boats against the current, borne back ceaselessly into the past."',
    progress: 72,
    genre: 'CLASSIC',
    pace: (pace / 10).toFixed(1),
    streak,
  };

  const ActiveCard = TEMPLATES[active];
  const isTransparent = active === 4;

  const captureCard = useCallback(async () => {
    if (!cardRef.current) return null;
    const { default: html2canvas } = await import('html2canvas');
    return await html2canvas(cardRef.current, { scale: 2, backgroundColor: isTransparent ? null : undefined, useCORS: true });
  }, [isTransparent]);

  const showFeedback = (msg) => { setFeedback(msg); setTimeout(() => setFeedback(null), 2000); };

  const handleCopy = async () => {
    try {
      const c = await captureCard();
      c?.toBlob(async b => { await navigator.clipboard.write([new ClipboardItem({'image/png': b})]); showFeedback('Copied to clipboard!'); });
    } catch(e) { console.error(e); }
  };
  const handleSave = async () => {
    try {
      const c = await captureCard();
      if (!c) return;
      const a = document.createElement('a');
      a.download = 'editorial_journal_share.png';
      a.href = c.toDataURL('image/png');
      a.click();
      showFeedback('Saved!');
    } catch(e) { console.error(e); }
  };
  const handleShare = async () => {
    try {
      const c = await captureCard();
      c?.toBlob(async b => {
        const file = new File([b], 'share.png', { type:'image/png' });
        if (navigator.share) await navigator.share({ title:'My Reading Activity', text:'Check out what I\'m reading!', files:[file] });
      });
    } catch(e) { console.error(e); }
  };

  const onSwipeStart = (e) => { touchRef.current = e.touches[0].clientX; };
  const onSwipeEnd = (e) => {
    if (!touchRef.current) return;
    const d = touchRef.current - e.changedTouches[0].clientX;
    if (Math.abs(d) > 50) setActive(a => d > 0 ? Math.min(a+1, 4) : Math.max(a-1, 0));
    touchRef.current = null;
  };

  return (
    <div style={{ minHeight:'100dvh', display:'flex', flexDirection:'column', alignItems:'center', padding:'12px 16px 24px', position:'relative', overflow:'hidden', background:'var(--color-surface)' }}>
      <style>{`
        @keyframes fadeInUp { from{opacity:0;transform:translateY(12px)} to{opacity:1;transform:translateY(0)} }
        @keyframes toastIn { from{opacity:0;transform:translateX(-50%) translateY(8px)} to{opacity:1;transform:translateX(-50%) translateY(0)} }
        .share-card-transparent-bg {
          background-image: linear-gradient(45deg,#3a3a3a 25%,transparent 25%),linear-gradient(-45deg,#3a3a3a 25%,transparent 25%),linear-gradient(45deg,transparent 75%,#3a3a3a 75%),linear-gradient(-45deg,transparent 75%,#3a3a3a 75%);
          background-size:16px 16px; background-position:0 0,0 8px,8px -8px,-8px 0; background-color:#2a2a2a; border-radius:24px;
        }
      `}</style>

      {/* Feedback Toast */}
      {feedback && (
        <div style={{ position:'fixed', top:'20px', left:'50%', transform:'translateX(-50%)', background:'#c8b090', color:'#1a1210', padding:'8px 20px', borderRadius:'24px', fontSize:'13px', fontWeight:600, fontFamily:"'Inter',sans-serif", zIndex:999, animation:'toastIn 200ms ease', boxShadow:'0 4px 20px rgba(0,0,0,0.3)' }}>{feedback}</div>
      )}

      {/* Header */}
      <div style={{ width:'100%', textAlign:'center', marginBottom:'16px', opacity:mounted?1:0, transform:mounted?'translateY(0)':'translateY(-10px)', transition:'all 600ms cubic-bezier(0.16,1,0.3,1)' }}>
        <h1 style={{ fontFamily:"'Literata',serif", fontSize:'20px', fontWeight:400, color:'var(--color-on-surface)', margin:'8px 0 4px' }}>Share Your Reading</h1>
        <p style={{ fontSize:'12px', color:'var(--color-on-surface-variant)', margin:0, letterSpacing:'0.03em' }}>Choose a style & share your progress</p>
      </div>

      {/* Card Preview — swipeable */}
      <div
        onTouchStart={onSwipeStart}
        onTouchEnd={onSwipeEnd}
        style={{ flex:1, display:'flex', justifyContent:'center', alignItems:'center', width:'100%', maxWidth:'300px', marginBottom:'16px', opacity:mounted?1:0, transform:mounted?'scale(1)':'scale(0.95)', transition:'all 800ms cubic-bezier(0.34,1.56,0.64,1) 200ms' }}
      >
        <div ref={cardRef} style={{ width:'100%', transition:'all 300ms cubic-bezier(0.16,1,0.3,1)' }}>
          <ActiveCard data={data} />
        </div>
      </div>

      {/* Template Selector */}
      <div style={{ display:'flex', justifyContent:'center', gap:'6px', marginBottom:'20px', opacity:mounted?1:0, transition:'opacity 600ms ease 400ms' }}>
        {LABELS.map((label, i) => (
          <button key={i} onClick={() => setActive(i)} style={{ display:'flex', flexDirection:'column', alignItems:'center', gap:'4px', background:'none', border:'none', cursor:'pointer', padding:'4px 8px', opacity:active===i?1:0.45, transition:'all 200ms ease' }}>
            <div style={{ width:active===i?'20px':'8px', height:'8px', borderRadius:'4px', background:active===i?'#c8b090':'rgba(var(--color-on-surface-rgb,0,0,0),0.15)', transition:'all 250ms ease' }} />
            <span style={{ fontSize:'9px', color:active===i?'var(--color-on-surface)':'var(--color-on-surface-variant)', fontFamily:"'Inter',sans-serif", letterSpacing:'0.05em', fontWeight:active===i?600:400 }}>{label}</span>
          </button>
        ))}
      </div>

      {/* Instagram Story Button */}
      <div style={{ marginBottom:'16px', opacity:mounted?1:0, transition:'opacity 600ms ease 500ms' }}>
        <button onClick={handleShare} style={{ display:'flex', alignItems:'center', gap:'10px', background:'linear-gradient(135deg,#833ab4,#fd1d1d,#fcb045)', border:'none', borderRadius:'16px', padding:'12px 28px', cursor:'pointer', boxShadow:'0 4px 20px rgba(253,29,29,0.25)' }}>
          <span style={{ fontSize:'16px' }}>📷</span>
          <span style={{ fontSize:'13px', fontWeight:600, color:'#fff', fontFamily:"'Inter',sans-serif", letterSpacing:'0.02em' }}>Share to Instagram</span>
        </button>
      </div>

      {/* Action Row */}
      <div style={{ display:'flex', gap:'8px', justifyContent:'center', opacity:mounted?1:0, transition:'opacity 600ms ease 600ms' }}>
        {[
          { icon:'content_copy', label:'Copy', fn:handleCopy },
          { icon:'download', label:'Save', fn:handleSave },
          { icon:'link', label:'Link', fn:() => { navigator.clipboard.writeText(window.location.href); showFeedback('Link copied!'); }},
          { icon:'ios_share', label:'More', fn:handleShare },
        ].map(a => (
          <button key={a.label} onClick={a.fn} style={{ display:'flex', flexDirection:'column', alignItems:'center', gap:'5px', background:'none', border:'none', cursor:'pointer', padding:'8px 12px' }}>
            <div style={{ width:'48px', height:'48px', borderRadius:'50%', background:'var(--color-surface-container-high)', display:'flex', alignItems:'center', justifyContent:'center', transition:'transform 150ms ease' }}>
              <span className="material-symbols-outlined" style={{ fontSize:'20px', color:'var(--color-on-surface)' }}>{a.icon}</span>
            </div>
            <span style={{ fontSize:'10px', color:'var(--color-on-surface-variant)', fontFamily:"'Inter',sans-serif" }}>{a.label}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
