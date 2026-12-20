import test from 'node:test';
import assert from 'node:assert/strict';
import { createMarketingDescription } from '../src/services/ai.js';

test('IA retourne 503 lorsque les variables de configuration sont absentes', async () => {
  const previous = { key: process.env.OPENAI_API_KEY, base: process.env.OPENAI_BASE_URL, model: process.env.OPENAI_MODEL };
  delete process.env.OPENAI_API_KEY; delete process.env.OPENAI_BASE_URL; delete process.env.OPENAI_MODEL;
  try {
    await assert.rejects(() => createMarketingDescription({title:'Test',duration_hours:2},{specialty:'Web'}), error => error.status === 503);
  } finally {
    if (previous.key !== undefined) process.env.OPENAI_API_KEY = previous.key;
    if (previous.base !== undefined) process.env.OPENAI_BASE_URL = previous.base;
    if (previous.model !== undefined) process.env.OPENAI_MODEL = previous.model;
  }
});
