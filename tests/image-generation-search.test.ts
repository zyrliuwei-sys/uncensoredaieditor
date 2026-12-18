import assert from 'node:assert/strict';
import { test } from 'node:test';

import { imageGenerationSearchSchema } from '../src/lib/image-generation-search';

test('numeric and boolean draft links do not crash the editor', () => {
  for (const prompt of [123, 0, true, false]) {
    assert.equal(
      imageGenerationSearchSchema.parse({ prompt }).prompt,
      String(prompt)
    );
  }
});

test('normal prompts survive checkout and login return links', () => {
  const prompt = 'A portrait & soft light / 柔和光线';
  assert.deepEqual(imageGenerationSearchSchema.parse({ prompt, paywall: 1 }), {
    prompt,
    paywall: '1',
  });
  assert.equal(
    imageGenerationSearchSchema.parse({ paywall: '1' }).paywall,
    '1'
  );
});

test('oversized and malformed draft links remain usable', () => {
  assert.equal(
    imageGenerationSearchSchema.parse({ prompt: 'a'.repeat(4001) }).prompt
      ?.length,
    4000
  );
  for (const prompt of [null, undefined, {}, []]) {
    assert.equal(
      imageGenerationSearchSchema.parse({ prompt }).prompt,
      undefined
    );
  }
  for (const paywall of [null, 'invalid', {}, []]) {
    assert.equal(
      imageGenerationSearchSchema.parse({ paywall }).paywall,
      undefined
    );
  }
});
