import React, { lazy, Suspense } from 'react';

const ParticleLayer = lazy(() => import('./ParticleLayer.jsx'));

export default function ParticlesBackdrop({ className = '' }) {
  return (
    <div aria-hidden="true" className={className}>
      <Suspense fallback={null}>
        <ParticleLayer />
      </Suspense>
    </div>
  );
}
