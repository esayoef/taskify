const base = { fill: 'none', stroke: 'currentColor', strokeLinecap: 'round', 'aria-hidden': true, viewBox: '0 0 24 24' };

export const Arrow = ({ size = 18 }) => (
  <svg {...base} width={size} height={size} strokeWidth="2.4"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
);
export const Bell = ({ size = 13 }) => (
  <svg {...base} width={size} height={size} strokeWidth="2"><path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9M10 21h4" /></svg>
);
export const Check = ({ size = 13 }) => (
  <svg {...base} width={size} height={size} strokeWidth="2.4"><path d="M4 12l5 5L20 6" /></svg>
);
export const Clip = ({ size = 13 }) => (
  <svg {...base} width={size} height={size} strokeWidth="2"><path d="M21 12l-8.5 8.5a5 5 0 0 1-7-7L14 5a3.5 3.5 0 0 1 5 5l-8.5 8.5a2 2 0 0 1-3-3L15 8" /></svg>
);
