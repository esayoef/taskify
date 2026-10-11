import jwt from 'jsonwebtoken';
import { HttpError } from './http.js';

export const COOKIE = 'tk_session';
const MAX_AGE_DAYS = 7;

function secret() {
  const s = process.env.JWT_SECRET;
  if (!s) throw new Error('JWT_SECRET belum diatur');
  return s;
}

export function setSession(res, userId) {
  const token = jwt.sign({ sub: String(userId) }, secret(), { expiresIn: `${MAX_AGE_DAYS}d` });
  res.cookie(COOKIE, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    maxAge: MAX_AGE_DAYS * 24 * 60 * 60 * 1000,
    path: '/',
  });
}

export function clearSession(res) {
  res.clearCookie(COOKIE, { path: '/' });
}

// Middleware: isi req.userId dari cookie, atau tolak dengan 401.
export function requireUser(req, res, next) {
  const token = req.cookies?.[COOKIE];
  try {
    if (!token) throw new Error();
    req.userId = Number(jwt.verify(token, secret()).sub);
    next();
  } catch {
    next(new HttpError(401, 'Silakan masuk dulu'));
  }
}
