import crypto from 'node:crypto';
export function verifyWebhookSignature(rawBody, signatureHeader, secret) {
  const match = /^sha256=([a-f0-9]{64})$/i.exec(signatureHeader || '');
  if (!match || !Buffer.isBuffer(rawBody) || !secret) return false;
  const expected = crypto.createHmac('sha256', secret).update(rawBody).digest();
  const received = Buffer.from(match[1], 'hex');
  return received.length === expected.length && crypto.timingSafeEqual(received, expected);
}
