import { isTransientDbError } from '../db.js';
import { isR2NotFoundError } from '../lib/storage.js';

/* Consistent JSON errors for every unmatched route and thrown error. */
export function notFound(req, res) {
  res.status(404).json({ error: 'Not found', path: req.path });
}

export function classifyError(err) {
  if (!err) return { status: 500, safeMessage: 'Internal server error' };
  const explicit = err.status || err.statusCode;
  if (explicit && Number.isInteger(explicit)) {
    return { status: explicit, safeMessage: err.message || 'Request failed' };
  }
  if (err.name === 'ValidationError') {
    return { status: 400, safeMessage: err.message || 'Invalid request' };
  }
  if (err.type === 'entity.parse.failed') {
    return { status: 400, safeMessage: 'Malformed JSON request body' };
  }
  if (err.type === 'entity.too.large') {
    return { status: 413, safeMessage: 'Request payload is too large' };
  }
  // PostgreSQL input/syntax errors (e.g. invalid UUID) -> 400 instead of 500
  if (err.code === '22P02' || err.code === '22003') {
    return { status: 400, safeMessage: 'Invalid identifier or input format' };
  }
  if (err.code === '23505') {
    return { status: 409, safeMessage: 'Resource already exists' };
  }
  if (err.code === '23503') {
    return { status: 400, safeMessage: 'Referenced record does not exist' };
  }
  if (isR2NotFoundError(err)) {
    return { status: 404, safeMessage: 'File not found in storage' };
  }
  if (isTransientDbError(err)) {
    return { status: 503, safeMessage: 'Database temporarily unavailable — please retry.' };
  }
  return { status: 500, safeMessage: err.message || 'Internal server error' };
}

export function formatErrorMessage(err, status, isProd = process.env.NODE_ENV === 'production') {
  if (status === 503) {
    if (err?.status === 503 && err?.message) return err.message;
    return 'Database temporarily unavailable — please retry.';
  }
  if (status >= 500 && isProd) return 'Internal server error';
  return err?.message || 'Internal server error';
}

export function errorHandler(err, req, res, _next) {
  if (res.headersSent) return;
  const { status, safeMessage } = classifyError(err);
  if (status >= 500) {
    const label = `${req?.method || 'REQ'} ${req?.originalUrl || req?.path || ''}`.trim();
    console.error(`[api] ${label} -> ${status} (${err?.code || err?.name || 'Error'}):`, err?.stack || err?.message || err);
  }
  const message = status >= 500
    ? formatErrorMessage(err, status)
    : safeMessage;
  res.status(status).json({ error: message });
}

export function httpError(status, message) {
  const e = new Error(message);
  e.status = status;
  return e;
}
