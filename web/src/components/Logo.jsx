// Logo "Alur Node": tiga titik tersambung membentuk centang.
export function LogoMark({ size = 24 }) {
  return (
    <svg viewBox="0 0 48 48" width={size} height={size} aria-hidden="true">
      <defs>
        <linearGradient id="taskify-logo" x1="0" y1="1" x2="1" y2="0">
          <stop offset="0" stopColor="#60B1FF" />
          <stop offset="1" stopColor="#0066E0" />
        </linearGradient>
      </defs>
      <path d="M8 25L19 36L40 12" fill="none" stroke="url(#taskify-logo)" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="8" cy="25" r="5" fill="#60B1FF" />
      <circle cx="19" cy="36" r="5.5" fill="#2F8FFF" />
      <circle cx="40" cy="12" r="6.5" fill="#0066E0" />
    </svg>
  );
}

// bare: tanpa pembungkus font, dipakai di dalam .brand yang sudah bergaya.
export function Logo({ bare = false }) {
  const content = (
    <>
      <span className="logo-mark"><LogoMark /></span>
      Taskify
    </>
  );
  return bare ? content : <span className="brand">{content}</span>;
}
