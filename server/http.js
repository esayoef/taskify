// Error dengan status HTTP; pesannya aman ditampilkan ke pengguna.
export class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
    this.expose = true;
  }
}

// Membungkus handler async supaya error diteruskan ke error handler Express.
export const wrap = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);

export function text(value, field, { max = 200, required = true } = {}) {
  if (value === undefined && !required) return undefined;
  if (typeof value !== 'string' || !value.trim()) throw new HttpError(400, `${field} wajib diisi`);
  if (value.length > max) throw new HttpError(400, `${field} maksimal ${max} karakter`);
  return value.trim();
}

export function id(value) {
  const n = Number(value);
  if (!Number.isSafeInteger(n) || n <= 0) throw new HttpError(404, 'Data tidak ditemukan');
  return n;
}
