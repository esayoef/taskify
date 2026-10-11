import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';

// Dialog kaca dengan animasi masuk/keluar, dirender di body supaya di atas saklar tema. Esc dan klik latar menutup; fokus kembali ke elemen asal.
export function Modal({ onClose, children, label }) {
  const [closing, setClosing] = useState(false);
  const box = useRef(null);
  const close = useRef(null);

  close.current = () => {
    if (closing) return;
    setClosing(true);
    setTimeout(onClose, matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 200);
  };

  useEffect(() => {
    const origin = document.activeElement;
    box.current?.querySelector('input, textarea, select, button')?.focus();
    const onKey = (e) => e.key === 'Escape' && close.current();
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('keydown', onKey);
      origin?.focus?.();
    };
  }, []);

  return createPortal(
    <div className={`backdrop${closing ? ' closing' : ''}`} onMouseDown={(e) => e.target === e.currentTarget && close.current()}>
      <div className="modal panel" role="dialog" aria-modal="true" aria-label={label} ref={box}>
        {children(() => close.current())}
      </div>
    </div>,
    document.body,
  );
}
