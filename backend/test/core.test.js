import test from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import { verifyWebhookSignature } from '../src/utils/webhookSignature.js';
const secret = 'secret_examen_2027';

test('HMAC accepte une signature correcte', () => {
  const body = Buffer.from('{"event":"payment.succeeded"}');
  const sig = crypto.createHmac('sha256', secret).update(body).digest('hex');
  assert.equal(verifyWebhookSignature(body, `sha256=${sig}`, secret), true);
});
test('HMAC refuse une signature falsifiée', () => {
  const body = Buffer.from('{"event":"payment.succeeded"}');
  assert.equal(verifyWebhookSignature(body, `sha256=${'0'.repeat(64)}`, secret), false);
});
test('HMAC refuse une signature absente ou mal formée', () => {
  assert.equal(verifyWebhookSignature(Buffer.from('{}'), '', secret), false);
  assert.equal(verifyWebhookSignature(Buffer.from('{}'), 'sha256=xyz', secret), false);
});
test('HMAC refuse un corps non brut', () => {
  assert.equal(verifyWebhookSignature('{"a":1}', `sha256=${'0'.repeat(64)}`, secret), false);
});
