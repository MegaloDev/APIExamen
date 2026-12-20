import jwt from 'jsonwebtoken';
import { fail } from '../utils/response.js';
export function authenticate(req, res, next) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;
  if (!token) return fail(res, 401, 'Token Bearer manquant');
  try { req.user = jwt.verify(token, process.env.JWT_SECRET); next(); }
  catch { return fail(res, 401, 'Token invalide ou expiré'); }
}
