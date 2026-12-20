import mongoose from 'mongoose';
import { fail } from '../utils/response.js';
export function notFound(req, res) { return fail(res, 404, 'Route introuvable'); }
export function errorHandler(err, req, res, next) {
  if (err instanceof mongoose.Error.ValidationError) return fail(res, 422, 'Données invalides', Object.values(err.errors).map(e => ({ field: e.path, message: e.message })));
  if (err?.code === 11000) return fail(res, 409, 'Une ressource avec cette valeur existe déjà', err.keyValue);
  if (err instanceof mongoose.Error.CastError) return fail(res, 422, 'Identifiant invalide');
  console.error(err);
  return fail(res, err.status || 500, err.message || 'Erreur serveur');
}
