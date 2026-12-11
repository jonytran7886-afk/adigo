import { test } from 'node:test';
import assert from 'node:assert/strict';
import worker from '../worker';
import { submitPreorder } from '../src/services/preorderService';

const env = {
  ASSETS: { fetch: async () => new Response('static asset') },
};
const values = {
  quantity: 1, customerName: 'Khách kiểm thử', phone: '0900000000',
  address: 'Địa chỉ kiểm thử', deliveryMethod: 'Giao hàng tận nơi' as const,
  note: '', privacyAccepted: true,
};
const payload = { ...values, requestId: 'adg_test_preorder_001' };
function post(body: unknown) {
  return new Request('https://example.test/api/preorders', {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body),
  });
}

test('Cloudflare routes return JSON instead of the SPA HTML', async () => {
  const health = await worker.fetch(new Request('https://example.test/api/preorders/health'), env);
  assert.deepEqual(await health.json(), { ok: true, configured: false });
  assert.equal(health.headers.get('Cache-Control'), 'no-store');
  assert.equal((await worker.fetch(new Request('https://example.test/api/preorders'), env)).status, 405);
  assert.equal((await worker.fetch(new Request('https://example.test/api/unknown'), env)).status, 404);
  assert.equal(await (await worker.fetch(new Request('https://example.test/'), env)).text(), 'static asset');
});

test('dynamic QR short links redirect to mobile preorder page with tracking params', async () => {
  const general = await worker.fetch(new Request('https://example.test/qr'), env);
  assert.equal(general.status, 302);
  assert.equal(general.headers.get('Cache-Control'), 'no-store');
  const generalLoc = new URL(general.headers.get('Location') || '');
  assert.equal(generalLoc.pathname, '/dat-mua');
  assert.equal(generalLoc.searchParams.get('entry'), 'qr_scan');
  assert.equal(generalLoc.searchParams.get('utm_source'), 'qr');
  assert.equal(generalLoc.searchParams.get('utm_campaign'), 'qr_general');

  const store = await worker.fetch(new Request('https://example.test/qr/diem-ban'), env);
  assert.equal(store.status, 302);
  const storeLoc = new URL(store.headers.get('Location') || '');
  assert.equal(storeLoc.pathname, '/dat-mua');
  assert.equal(storeLoc.searchParams.get('delivery'), 'store');
  assert.equal(storeLoc.searchParams.get('utm_campaign'), 'qr_diem_ban');

  const custom = await worker.fetch(new Request('https://example.test/qr/su-kien-t12'), env);
  assert.equal(custom.status, 302);
  const customLoc = new URL(custom.headers.get('Location') || '');
  assert.equal(customLoc.pathname, '/dat-mua');
  assert.equal(customLoc.searchParams.get('utm_campaign'), 'qr_su_kien_t12');
});

test('invalid, oversized and unconfigured requests fail without creating an order', async () => {
  assert.equal((await worker.fetch(post({}), env)).status, 400);
  assert.equal((await worker.fetch(post({ text: 'x'.repeat(17000) }), env)).status, 413);
  const result = await worker.fetch(post(payload), env);
  assert.equal(result.status, 503);
  assert.equal((await result.json()).error, 'GOOGLE_SHEETS_NOT_CONFIGURED');
});

test('confirmed sheet writes return an order code and retries do not write twice', async () => {
  const originalFetch = globalThis.fetch;
  let calls = 0;
  globalThis.fetch = async (_input, init) => {
    calls++;
    assert.equal(JSON.parse(String(init?.body)).webhookSecret, 'test-secret');
    return Response.json({ ok: true, orderCode: 'TEST-001', registeredAt: '2026-11-26', status: 'Chờ xác nhận' });
  };
  try {
    const configured = { ...env, GOOGLE_APPS_SCRIPT_WEBHOOK_URL: 'https://script.google.com/macros/s/test/exec', PREORDER_WEBHOOK_SECRET: 'test-secret' };
    const first = await worker.fetch(post(payload), configured);
    assert.equal(first.status, 200);
    assert.equal((await first.json()).orderCode, 'TEST-001');
    const retry = await worker.fetch(post(payload), configured);
    assert.equal((await retry.json()).duplicate, true);
    assert.equal(calls, 1);
  } finally { globalThis.fetch = originalFetch; }
});

test('frontend handles HTML fallback and does not accept an empty success response', async () => {
  const originalFetch = globalThis.fetch;
  try {
    globalThis.fetch = async () => new Response('<html>SPA</html>', { headers: { 'Content-Type': 'text/html' } });
    const html = await submitPreorder(values, 'adg_test_frontend');
    assert.equal(html.ok, false);
    if (!html.ok) assert.equal(html.error, 'API_UNAVAILABLE');
    globalThis.fetch = async () => Response.json({ ok: true });
    assert.equal((await submitPreorder(values, 'adg_test_frontend')).ok, false);
  } finally { globalThis.fetch = originalFetch; }
});

test('multi-format Gà Thiên Thảo preorder validates and forwards itemized spec summary', async () => {
  const { validatePreorderForm } = await import('../src/services/preorderService');
  const emptyOrder = {
    ...values,
    quantity: 0,
    variantQuantities: { whole: 0, half: 0, live: 0 },
  };
  assert.ok(validatePreorderForm(emptyOrder).quantity);

  const multiOrder = {
    ...values,
    quantity: 4,
    variantQuantities: { whole: 1, half: 2, live: 1 },
  };
  assert.deepEqual(validatePreorderForm(multiOrder), {});

  const originalFetch = globalThis.fetch;
  const capturedBodies: Record<string, unknown>[] = [];
  globalThis.fetch = async (_input, init) => {
    capturedBodies.push(JSON.parse(String(init?.body)) as Record<string, unknown>);
    return Response.json({ ok: true, orderCode: 'GTT-001', registeredAt: '2026-12-10', status: 'Chờ xác nhận' });
  };
  try {
    const res = await submitPreorder(multiOrder, 'adg_test_multi_001', 'hero_cta');
    assert.equal(res.ok, true);
    const capturedBody = capturedBodies[0];
    assert.ok(capturedBody);
    assert.equal(capturedBody.productName, 'Gà Thiên Thảo');
    assert.equal(
      capturedBody.productSpec,
      'Gà nguyên con (1 con), Gà 1/2 con (2 phần), Gà sống nguyên con (1 con)'
    );
    assert.equal(capturedBody.quantity, 4);
    assert.equal(capturedBody.unit, 'sản phẩm');
    assert.equal(Array.isArray(capturedBody.items), true);
    assert.equal((capturedBody.items as unknown[]).length, 3);
  } finally { globalThis.fetch = originalFetch; }
});
