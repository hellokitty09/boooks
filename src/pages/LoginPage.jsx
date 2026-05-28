import { useState, useEffect } from 'react';

const DB_KEY = 'ej_users';
const SESSION_KEY = 'ej_session';

function getUsers() {
  try { return JSON.parse(localStorage.getItem(DB_KEY) || '[]'); } catch { return []; }
}
function saveUser(user) {
  const users = getUsers(); users.push(user);
  localStorage.setItem(DB_KEY, JSON.stringify(users));
}
function findUser(email) {
  return getUsers().find(u => u.email.toLowerCase() === email.toLowerCase());
}
function setSession(user) {
  localStorage.setItem(SESSION_KEY, JSON.stringify({ name: user.name, email: user.email, ts: Date.now() }));
}
export function getSession() {
  try { return JSON.parse(localStorage.getItem(SESSION_KEY)); } catch { return null; }
}
export function clearSession() { localStorage.removeItem(SESSION_KEY); }

export default function LoginPage({ onLogin }) {
  const [mounted, setMounted] = useState(false);
  const [mode, setMode] = useState('login');
  const [transitioning, setTransitioning] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [error, setError] = useState('');
  const [agreed, setAgreed] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setMounted(true), 100);
    const s = getSession(); if (s) onLogin(s);
    return () => clearTimeout(t);
  }, []);

  const switchMode = (m) => { setTransitioning(true); setError(''); setTimeout(() => { setMode(m); setPassword(''); setConfirmPassword(''); setTransitioning(false); }, 250); };

  const handleSubmit = (e) => {
    e.preventDefault(); setError('');
    if (mode === 'signup') {
      if (!name.trim()) return setError('Name is required');
      if (!email.trim()) return setError('Email is required');
      if (password.length < 6) return setError('Password must be at least 6 characters');
      if (password !== confirmPassword) return setError('Passwords do not match');
      if (!agreed) return setError('Please accept the terms');
      if (findUser(email)) return setError('Account already exists');
      const u = { name: name.trim(), email: email.trim().toLowerCase(), password };
      saveUser(u); setSession(u); onLogin({ name: u.name, email: u.email });
    } else {
      if (!email.trim() || !password.trim()) return setError('Please fill in all fields');
      const u = findUser(email);
      if (!u) return setError('No account found');
      if (u.password !== password) return setError('Incorrect password');
      setSession(u); onLogin({ name: u.name, email: u.email });
    }
  };

  const iS = { width: '100%', padding: '14px 16px', borderRadius: '12px', border: '1.5px solid rgba(200,180,160,0.3)', background: 'rgba(255,253,250,0.7)', backdropFilter: 'blur(4px)', WebkitBackdropFilter: 'blur(4px)', fontSize: '14px', fontFamily: "'Inter',sans-serif", color: '#1a1210', outline: 'none', transition: 'all 200ms ease', boxSizing: 'border-box' };
  const fP = { onFocus: (e) => { e.target.style.borderColor = '#c8b090'; e.target.style.boxShadow = '0 0 0 3px rgba(200,176,144,0.15)'; }, onBlur: (e) => { e.target.style.borderColor = 'rgba(200,180,160,0.3)'; e.target.style.boxShadow = 'none'; } };
  const ic = (name) => <span className="material-symbols-outlined" style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', fontSize: 18, color: '#b5a89a', pointerEvents: 'none' }}>{name}</span>;

  return (
    <div style={{ minHeight: '100dvh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16, position: 'relative', overflow: 'hidden', background: '#f5f0eb' }}>
      <style>{`
        @keyframes shimmer{0%{background-position:-200% center}100%{background-position:200% center}}
        @keyframes float{0%,100%{transform:translateY(0)}50%{transform:translateY(-8px)}}
        @keyframes pulse{0%,100%{opacity:0.3}50%{opacity:0.6}}
        @keyframes shake{0%,100%{transform:translateX(0)}20%,60%{transform:translateX(-6px)}40%,80%{transform:translateX(6px)}}
      `}</style>

      <div style={{ position: 'absolute', inset: 0, zIndex: 0, overflow: 'hidden' }}>
        <div style={{ position: 'absolute', top: '-10%', right: '-15%', width: 340, height: 340, borderRadius: '50%', background: 'radial-gradient(circle,rgba(200,176,144,0.15),transparent 70%)', animation: 'float 8s ease-in-out infinite' }} />
        <div style={{ position: 'absolute', bottom: '-10%', left: '-10%', width: 280, height: 280, borderRadius: '50%', background: 'radial-gradient(circle,rgba(139,111,71,0.1),transparent 70%)', animation: 'float 10s ease-in-out infinite 2s' }} />
        <div style={{ position: 'absolute', top: '40%', left: '50%', width: 180, height: 180, borderRadius: '50%', background: 'radial-gradient(circle,rgba(200,176,144,0.08),transparent 70%)', animation: 'pulse 6s ease-in-out infinite' }} />
      </div>
      <div className="paper-texture" />

      <div style={{ position: 'relative', zIndex: 10, width: '100%', maxWidth: 400, background: 'rgba(255,253,250,0.85)', backdropFilter: 'blur(20px)', WebkitBackdropFilter: 'blur(20px)', borderRadius: 24, padding: '36px 28px', boxShadow: '0 20px 60px -12px rgba(44,30,22,0.15),0 0 0 1px rgba(200,180,160,0.12)', opacity: mounted ? 1 : 0, transform: mounted ? 'translateY(0)' : 'translateY(30px)', transition: 'opacity 600ms ease, transform 600ms cubic-bezier(0.34,1.56,0.64,1)' }}>

        {/* Logo */}
        <div style={{ textAlign: 'center', marginBottom: 28 }}>
          <div style={{ width: 56, height: 56, borderRadius: 16, margin: '0 auto 16px', background: 'linear-gradient(135deg,#c8b090,#8b6f47)', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 4px 16px rgba(139,111,71,0.25)' }}>
            <span className="material-symbols-outlined" style={{ fontSize: 28, color: '#fff' }}>auto_stories</span>
          </div>
          <h1 style={{ fontFamily: "'Literata',Georgia,serif", fontSize: 28, fontWeight: 400, color: '#1a1210', margin: '0 0 6px', background: 'linear-gradient(90deg,#1a1210,#8b6f47,#1a1210)', backgroundSize: '200% auto', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', animation: 'shimmer 4s linear infinite' }}>Editorial Journal</h1>
          <p style={{ fontSize: 12, letterSpacing: '0.15em', textTransform: 'uppercase', color: '#8b7d6f', margin: 0, fontFamily: "'Inter',sans-serif" }}>
            {mode === 'login' ? 'Welcome back, reader' : 'Begin your reading journey'}
          </p>
        </div>

        {/* Form */}
        <div key={mode} style={{ opacity: transitioning ? 0 : 1, transform: transitioning ? 'translateY(8px)' : 'translateY(0)', transition: 'all 250ms ease' }}>
          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            {mode === 'signup' && <div style={{ position: 'relative' }}>{ic('person')}<input type="text" placeholder="Full name" value={name} onChange={e => setName(e.target.value)} style={{ ...iS, paddingLeft: 42 }} {...fP} /></div>}

            <div style={{ position: 'relative' }}>{ic('mail')}<input type="email" placeholder="Email address" value={email} onChange={e => setEmail(e.target.value)} style={{ ...iS, paddingLeft: 42 }} {...fP} required /></div>

            <div style={{ position: 'relative' }}>
              {ic('lock')}
              <input type={showPw ? 'text' : 'password'} placeholder="Password" value={password} onChange={e => setPassword(e.target.value)} style={{ ...iS, paddingLeft: 42, paddingRight: 42 }} {...fP} required />
              <button type="button" onClick={() => setShowPw(v => !v)} style={{ position: 'absolute', right: 10, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', padding: 4 }}>
                <span className="material-symbols-outlined" style={{ fontSize: 18, color: '#b5a89a' }}>{showPw ? 'visibility_off' : 'visibility'}</span>
              </button>
            </div>

            {mode === 'signup' && <div style={{ position: 'relative' }}>{ic('lock')}<input type={showPw ? 'text' : 'password'} placeholder="Confirm password" value={confirmPassword} onChange={e => setConfirmPassword(e.target.value)} style={{ ...iS, paddingLeft: 42 }} {...fP} required /></div>}

            {mode === 'signup' && password.length > 0 && (
              <div style={{ display: 'flex', gap: 4, alignItems: 'center' }}>
                {[1,2,3,4].map(i => <div key={i} style={{ flex: 1, height: 3, borderRadius: 2, background: password.length >= i * 3 ? (password.length >= 12 ? '#2d8a4e' : password.length >= 8 ? '#c8b090' : '#e07c3a') : 'rgba(200,180,160,0.2)', transition: 'background 200ms' }} />)}
                <span style={{ fontSize: 10, color: '#8b7d6f', marginLeft: 6, fontFamily: "'Inter',sans-serif" }}>
                  {password.length >= 12 ? 'Strong' : password.length >= 8 ? 'Good' : password.length >= 6 ? 'Fair' : 'Weak'}
                </span>
              </div>
            )}

            {mode === 'signup' && (
              <label style={{ display: 'flex', alignItems: 'flex-start', gap: 10, cursor: 'pointer' }}>
                <div onClick={e => { e.preventDefault(); setAgreed(v => !v); }} style={{ width: 20, height: 20, borderRadius: 6, flexShrink: 0, marginTop: 1, border: agreed ? '2px solid #8b6f47' : '2px solid rgba(200,180,160,0.4)', background: agreed ? 'linear-gradient(135deg,#c8b090,#8b6f47)' : 'transparent', display: 'flex', alignItems: 'center', justifyContent: 'center', transition: 'all 200ms', cursor: 'pointer' }}>
                  {agreed && <span className="material-symbols-outlined" style={{ fontSize: 14, color: '#fff' }}>check</span>}
                </div>
                <span style={{ fontSize: 12, color: '#6b5d52', lineHeight: 1.5, fontFamily: "'Inter',sans-serif" }}>
                  I agree to the <span style={{ color: '#8b6f47', fontWeight: 600 }}>Terms</span> and <span style={{ color: '#8b6f47', fontWeight: 600 }}>Privacy Policy</span>
                </span>
              </label>
            )}

            {error && <div style={{ padding: '10px 14px', borderRadius: 10, fontSize: 12, background: 'rgba(186,26,26,0.06)', border: '1px solid rgba(186,26,26,0.15)', color: '#ba1a1a', fontFamily: "'Inter',sans-serif", display: 'flex', alignItems: 'center', gap: 8, animation: 'shake 400ms ease' }}>
              <span className="material-symbols-outlined" style={{ fontSize: 16 }}>error</span>{error}
            </div>}

            <button type="submit" style={{ width: '100%', padding: 14, borderRadius: 14, border: 'none', background: 'linear-gradient(135deg,#8b6f47,#c8b090)', color: '#fff', fontSize: 15, fontWeight: 600, fontFamily: "'Inter',sans-serif", letterSpacing: '0.03em', cursor: 'pointer', marginTop: 4, boxShadow: '0 4px 16px rgba(139,111,71,0.25)', transition: 'all 200ms' }}
              onMouseDown={e => { e.currentTarget.style.transform = 'scale(0.98)'; }}
              onMouseUp={e => { e.currentTarget.style.transform = 'scale(1)'; }}
              onMouseLeave={e => { e.currentTarget.style.transform = 'scale(1)'; }}
            >{mode === 'login' ? 'Enter Journal' : 'Create Account'}</button>
          </form>

          <button onClick={() => onLogin({ name: 'Guest Reader', email: 'guest@editorial.app' })} style={{ width: '100%', padding: 12, marginTop: 12, borderRadius: 12, border: '1.5px solid rgba(200,180,160,0.3)', background: 'transparent', color: '#6b5d52', fontSize: 13, fontWeight: 500, fontFamily: "'Inter',sans-serif", cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
            <span className="material-symbols-outlined" style={{ fontSize: 16 }}>explore</span>Continue as Guest
          </button>
        </div>

        <div style={{ marginTop: 24, textAlign: 'center' }}>
          <span style={{ fontSize: 13, color: '#8b7d6f', fontFamily: "'Inter',sans-serif" }}>{mode === 'login' ? "Don't have an account? " : 'Already a reader? '}</span>
          <button onClick={() => switchMode(mode === 'login' ? 'signup' : 'login')} style={{ background: 'none', border: 'none', fontSize: 13, fontWeight: 600, color: '#8b6f47', fontFamily: "'Inter',sans-serif", cursor: 'pointer', textDecoration: 'underline', textUnderlineOffset: 3 }}>
            {mode === 'login' ? 'Sign up' : 'Log in'}
          </button>
        </div>
      </div>

      <div style={{ position: 'fixed', bottom: 16, left: '50%', transform: 'translateX(-50%)', display: 'flex', alignItems: 'center', gap: 6, zIndex: 10, opacity: mounted ? 0.4 : 0, transition: 'opacity 1s ease 800ms' }}>
        <span className="material-symbols-outlined" style={{ fontSize: 14, color: '#8b7d6f' }}>auto_stories</span>
        <span style={{ fontSize: 10, letterSpacing: '0.15em', textTransform: 'uppercase', color: '#8b7d6f', fontFamily: "'Inter',sans-serif" }}>A Social Reading Experience</span>
      </div>
    </div>
  );
}
