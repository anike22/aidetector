import assert from 'node:assert/strict';
import test from 'node:test';
import { eligibleAnalyticsPage, safeReferrer, ANALYTICS_ORIGIN } from '../../src/lib/publicAnalytics.ts';

test('only explicitly reviewed production public routes can be measured', () => {
  for (const path of ['/', '/detector', '/content-studio', '/research/why-we-rejected-llm-only-ai-detection']) assert.equal(eligibleAnalyticsPage(ANALYTICS_ORIGIN, path, '', '', true), ANALYTICS_ORIGIN + path);
  for (const path of ['/dashboard', '/content-studio/workspace', '/content-studio/article-id', '/login', '/reports/shared', '/research/private-id', '/embed/widget']) assert.equal(eligibleAnalyticsPage(ANALYTICS_ORIGIN, path, '', '', true), null);
  assert.equal(eligibleAnalyticsPage('https://preview.vercel.app', '/', '', '', true), null);
  assert.equal(eligibleAnalyticsPage(ANALYTICS_ORIGIN, '/', '', '', false), null);
  assert.equal(eligibleAnalyticsPage(ANALYTICS_ORIGIN, '/', '?text=private', '', true), null);
  assert.equal(eligibleAnalyticsPage(ANALYTICS_ORIGIN, '/', '', '#private', true), null);
});
test('referrer is reduced to origin', () => {
  assert.equal(safeReferrer('https://www.google.com/search?q=private'), 'https://www.google.com/');
  assert.equal(safeReferrer('https://aidetector.cx/dashboard/user-id#token'), ANALYTICS_ORIGIN + '/');
  assert.equal(safeReferrer('javascript:alert(1)'), '');
  assert.equal(safeReferrer(''), '');
});
