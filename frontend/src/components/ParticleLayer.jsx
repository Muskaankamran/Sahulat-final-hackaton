import React from 'react';
import Particles, { ParticlesProvider } from '@tsparticles/react';
import { loadSlim } from '@tsparticles/slim';

const prefersReducedMotion =
  typeof window !== 'undefined' &&
  window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

const options = {
  fullScreen: { enable: false },
  background: { color: { value: 'transparent' } },
  fpsLimit: 30,
  particles: {
    color: { value: ['#873a67', '#c17da1', '#481d39'] },
    links: { enable: true, color: '#a14f7b', distance: 140, opacity: 0.12, width: 1 },
    move: {
      enable: !prefersReducedMotion,
      direction: 'none',
      outModes: { default: 'out' },
      speed: 0.35,
    },
    number: { value: 38, density: { enable: true } },
    opacity: { value: 0.24 },
    size: { value: { min: 1, max: 2.5 } },
  },
  detectRetina: true,
};

export default function ParticleLayer() {
  return (
    <ParticlesProvider init={loadSlim}>
      <Particles id="sahulat-particles" className="h-full w-full" options={options} />
    </ParticlesProvider>
  );
}
