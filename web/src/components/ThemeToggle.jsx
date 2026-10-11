import { Moon, Sun } from './Icons.jsx';

// Saklar tema di pojok kanan atas: kenop bergeser ke ikon bulan saat gelap.
export function ThemeToggle({ dark, onToggle }) {
  return (
    <button
      className={`theme-toggle${dark ? ' on' : ''}`}
      type="button"
      role="switch"
      aria-checked={dark}
      aria-label="Tema gelap"
      title={dark ? 'Ganti ke tema terang' : 'Ganti ke tema gelap'}
      onClick={onToggle}
    >
      <span className="tt-icon sun"><Sun /></span>
      <span className="tt-icon moon"><Moon /></span>
      <span className="tt-knob" aria-hidden="true">{dark ? <Moon size={13} /> : <Sun size={13} />}</span>
    </button>
  );
}
