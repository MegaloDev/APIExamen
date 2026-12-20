export const ok = (res, data, message = 'Opération réussie', status = 200) =>
  res.status(status).json({ success: true, data, message });
export const fail = (res, status, message, details) =>
  res.status(status).json({ success: false, data: null, message, ...(details ? { details } : {}) });
