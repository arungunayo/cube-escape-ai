import React from 'react';

export function CubeLogo({ size = 48, animated = false }) {
  return (
    <div style={{ position: 'relative', width: size, height: size, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      {animated && (
        <>
          {[1, 2, 3].map(i => (
            <div key={i} style={{
              position: 'absolute',
              width: size,
              height: size,
              borderRadius: '30%',
              border: '1.5px solid rgba(99,102,241,0.6)',
              animation: `pulse-ring ${1.8 + i * 0.6}s cubic-bezier(0.2,0.6,0.4,1) ${i * 0.4}s infinite`,
            }} />
          ))}
        </>
      )}
      <svg
        width={size * 0.72}
        height={size * 0.72}
        viewBox="0 0 36 36"
        fill="none"
        style={animated ? { animation: 'float 3s ease-in-out infinite' } : {}}
      >
        {/* Cube wireframe */}
        <polygon points="18,3 33,11 33,25 18,33 3,25 3,11" fill="rgba(99,102,241,0.15)" stroke="#6366F1" strokeWidth="1.5" strokeLinejoin="round"/>
        <polygon points="18,3 33,11 18,19 3,11" fill="rgba(99,102,241,0.25)" stroke="#6366F1" strokeWidth="1.2" strokeLinejoin="round"/>
        <line x1="18" y1="19" x2="18" y2="33" stroke="#22D3EE" strokeWidth="1.4"/>
        <line x1="18" y1="3" x2="18" y2="19" stroke="#818CF8" strokeWidth="1.2"/>
        {/* Search dot */}
        <circle cx="18" cy="19" r="2.5" fill="#22D3EE" opacity="0.9"/>
      </svg>
    </div>
  );
}
