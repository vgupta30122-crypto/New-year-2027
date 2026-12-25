import React from 'react';

export function LoadingVeil({ active }) {
  return (
    <div
      className={`pointer-events-none fixed inset-0 z-40 transition-opacity duration-500 ${
        active ? 'opacity-100' : 'opacity-0'
      }`}
      style={{
        background:
          'radial-gradient(circle at center, rgba(255,232,168,0.22) 0%, rgba(16,8,38,0.92) 48%, rgba(2,3,10,0.99) 100%)',
      }}
    />
  );
}
