import { useEffect, useRef } from 'react';

export default function BgScene() {
  const starsRef = useRef(null);

  useEffect(() => {
    const layer = starsRef.current;
    if (!layer) return;
    layer.innerHTML = '';
    for (let i = 0; i < 120; i++) {
      const s = document.createElement('div');
      s.className = 'star';
      const sz = Math.random() * 2.5 + 0.5;
      const d = 2 + Math.random() * 5;
      const delay = Math.random() * 6;
      const op1 = 0.1 + Math.random() * 0.3;
      const op2 = 0.6 + Math.random() * 0.4;
      s.style.cssText = `width:${sz}px;height:${sz}px;top:${Math.random()*70}%;left:${Math.random()*100}%;--d:${d}s;--delay:${delay}s;--op1:${op1};--op2:${op2}`;
      layer.appendChild(s);
    }
  }, []);

  return (
    <div className="bg-scene">
      <div className="moon">
        <div className="moon-crater" style={{ width: 18, height: 18, top: '20%', left: '60%' }} />
        <div className="moon-crater" style={{ width: 10, height: 10, top: '55%', left: '25%' }} />
        <div className="moon-crater" style={{ width: 8,  height: 8,  top: '35%', left: '40%' }} />
      </div>
      <div className="stars-layer" ref={starsRef} />
      <div className="ocean">
        <div className="wave"  style={{ '--ws': '10s', opacity: .7 }} />
        <div className="wave wave2" style={{ '--ws': '14s' }} />
      </div>
      <svg className="ship" width="180" height="110" viewBox="0 0 180 110" fill="rgba(10,30,80,0.9)">
        <path d="M20 90 Q90 70 160 90 L155 100 Q90 85 25 100 Z"/>
        <path d="M80 90 L78 20 L82 20 Z"/>
        <path d="M78 20 L78 65 L115 40 Z"/>
        <path d="M82 22 L82 60 L55 42 Z"/>
        <path d="M100 90 L98 45 L102 45 Z"/>
        <path d="M98 45 L98 80 L125 60 Z"/>
        <path d="M15 95 L25 100 L155 100 L165 95 L165 92 Q90 80 15 92 Z"/>
        <rect x="70" y="16" width="24" height="4" rx="2"/>
      </svg>
    </div>
  );
}
