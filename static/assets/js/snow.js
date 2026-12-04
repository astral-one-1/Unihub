/* UniHub winter ambience: decorative, lightweight and non-interactive. */
(() => {
  'use strict';

  if (document.getElementById('unihub-snow-layer')) return;

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const style = document.createElement('style');
  style.textContent = `
    #unihub-snow-layer {
      position: fixed;
      inset: 0;
      z-index: 9998;
      overflow: hidden;
      pointer-events: none;
      contain: strict;
    }
    #unihub-snow-layer .snowflake {
      position: absolute;
      top: -12px;
      left: var(--snow-left);
      color: var(--snow-color);
      opacity: var(--snow-opacity);
      font-size: var(--snow-size);
      line-height: 1;
      text-shadow: 0 0 8px rgba(160, 205, 255, .38);
      user-select: none;
      will-change: transform;
      animation: unihub-snow-fall var(--snow-duration) var(--snow-delay) linear infinite;
    }
    @keyframes unihub-snow-fall {
      0% { transform: translate3d(0, -12px, 0) rotate(0deg); }
      50% { transform: translate3d(var(--snow-drift), 50vh, 0) rotate(180deg); }
      100% { transform: translate3d(0, 105vh, 0) rotate(360deg); }
    }

    /* Small Santa hat on the UniHub graduation-cap logo, across all roles. */
    .brand-logo .brand-icon,
    .auth-banner .flex-center > div { position: relative; overflow: visible; }
    .brand-logo .brand-icon::before,
    .auth-banner .flex-center > div::before {
      content: '';
      position: absolute;
      z-index: 2;
      width: 17px;
      height: 16px;
      top: -8px;
      right: -4px;
      background: #dc2626;
      clip-path: polygon(8% 100%, 100% 100%, 68% 0);
      transform: rotate(8deg);
      filter: drop-shadow(0 1px 1px rgba(0,0,0,.18));
      pointer-events: none;
    }
    .brand-logo .brand-icon::after,
    .auth-banner .flex-center > div::after {
      content: '';
      position: absolute;
      z-index: 3;
      width: 17px;
      height: 5px;
      top: 5px;
      right: -5px;
      border-radius: 5px;
      background: #fff;
      box-shadow: 9px -11px 0 -1px #fff;
      transform: rotate(-14deg);
      pointer-events: none;
    }
    @media (max-width: 600px) {
      #unihub-snow-layer .snowflake { text-shadow: 0 0 5px rgba(160, 205, 255, .28); }
    }
  `;

  const layer = document.createElement('div');
  layer.id = 'unihub-snow-layer';
  layer.setAttribute('aria-hidden', 'true');
  const count = reducedMotion ? 10 : (window.innerWidth < 600 ? 22 : 42);
  const fragment = document.createDocumentFragment();

  for (let i = 0; i < count; i += 1) {
    const flake = document.createElement('span');
    flake.className = 'snowflake';
    flake.textContent = Math.random() > 0.72 ? '✦' : '•';
    flake.style.setProperty('--snow-left', `${Math.random() * 100}%`);
    flake.style.setProperty('--snow-size', `${3 + Math.random() * 7}px`);
    flake.style.setProperty('--snow-duration', `${reducedMotion ? 40 + Math.random() * 15 : 12 + Math.random() * 18}s`);
    flake.style.setProperty('--snow-delay', `${-Math.random() * 28}s`);
    flake.style.setProperty('--snow-drift', `${reducedMotion ? -8 + Math.random() * 16 : -35 + Math.random() * 70}px`);
    flake.style.setProperty('--snow-opacity', `${0.25 + Math.random() * 0.55}`);
    flake.style.setProperty('--snow-color', Math.random() > 0.5 ? '#d9edff' : '#ffffff');
    fragment.appendChild(flake);
  }

  layer.appendChild(fragment);
  document.head.appendChild(style);
  // Keep the layer outside <body>: UI.renderShell() replaces body.innerHTML
  // after asynchronous dashboard data loads, which previously removed the snow.
  document.documentElement.appendChild(layer);
})();
