const base = { fill: 'none', stroke: 'currentColor', strokeLinecap: 'round', 'aria-hidden': true, viewBox: '0 0 24 24' };

export const Arrow = ({ size = 18 }) => (
  <svg {...base} width={size} height={size} strokeWidth="2.4"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
);
export const Bell = ({ size = 13 }) => (
  <svg {...base} width={size} height={size} strokeWidth="2"><path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9M10 21h4" /></svg>
);
export const Mail = ({ size = 13 }) => (
  <svg {...base} width={size} height={size} strokeWidth="2"><rect x="3" y="5" width="18" height="14" rx="2" /><path d="M3 7l9 6 9-6" /></svg>
);
export const Send = ({ size = 13 }) => (
  <svg {...base} width={size} height={size} strokeWidth="2" strokeLinejoin="round"><path d="M21 3L3 10.5l7 2.5 2.5 7L21 3zM10 13l5-5" /></svg>
);
export const Check = ({ size = 13 }) => (
  <svg {...base} width={size} height={size} strokeWidth="2.4"><path d="M4 12l5 5L20 6" /></svg>
);
export const Clip = ({ size = 13 }) => (
  <svg {...base} width={size} height={size} strokeWidth="2"><path d="M21 12l-8.5 8.5a5 5 0 0 1-7-7L14 5a3.5 3.5 0 0 1 5 5l-8.5 8.5a2 2 0 0 1-3-3L15 8" /></svg>
);
export const Sun = ({ size = 14 }) => (
  <svg {...base} width={size} height={size} strokeWidth="2.2"><circle cx="12" cy="12" r="4" /><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" /></svg>
);
export const Moon = ({ size = 14 }) => (
  <svg {...base} width={size} height={size} strokeWidth="2.2"><path d="M20 14.5A8 8 0 0 1 9.5 4 8 8 0 1 0 20 14.5z" /></svg>
);
