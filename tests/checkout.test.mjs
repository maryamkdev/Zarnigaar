import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import ts from 'typescript';
import { checkoutSchema, placeOrderSchema } from '../lib/validation/checkout.ts';
import { calculateDiscountAmount, calculateShipping } from '../lib/pricing.ts';
import { formatAdvancePaymentOrder } from '../lib/format.ts';
import { signOrderReceipt, verifyOrderReceipt, RECEIPT_MAX_AGE } from '../lib/order-receipt.ts';
import { advanceProvider } from '../lib/payments/advance.ts';
import { codProvider } from '../lib/payments/cod.ts';
import { INSTAGRAM_DM_URL, INSTAGRAM_PROFILE_URL, FACEBOOK_DM_URL, FACEBOOK_PROFILE_URL, ADVANCE_PAYMENT_CHANNELS } from '../lib/social-ordering.ts';

const customer = { name: 'Test Customer', email: 'customer@example.com', phone: '03001234567', address: '123 Test Street', city: 'Lahore', province: 'Punjab', postalCode: '54000', paymentMethod: 'cod' };
const product = { id: '11111111-1111-4111-8111-111111111111', name: 'Solid 01', price: 5000, sale_price: 4500, stock: 10, status: 'active' };
const cart = [{ productId: product.id, name: 'Client name', image: '', price: 1, size: 'M', color: 'Black', quantity: 2 }];
const orderNumber = 'ZN-20261206-1234';
const secret = 'test-only-receipt-secret';

// Run the real server modules with only their framework/database boundaries replaced.
function loadServerModule(path, modules) {
  const source = readFileSync(new URL(path, import.meta.url), 'utf8');
  const { outputText } = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } });
  const exports = {};
  new Function('require', 'exports', outputText)((name) => {
    assert.ok(Object.hasOwn(modules, name), `Unexpected dependency: ${name}`);
    return modules[name];
  }, exports);
  return exports;
}

function mockDatabase({ itemsFail = false, stock = 10, receiptOrder = null } = {}) {
  const writes = [];
  return {
    writes,
    from(table) {
      let operation = 'select';
      let values;
      const query = {
        select() { return query; }, in() { return query; }, eq() { return query; },
        single() { return query; }, maybeSingle() { return query; },
        insert(value) { operation = 'insert'; values = value; return query; },
        update(value) { operation = 'update'; values = value; return query; },
        delete() { operation = 'delete'; return query; },
        then(resolve, reject) {
          if (operation !== 'select') writes.push({ table, operation, values });
          const result = table === 'products' && operation === 'select'
            ? { data: [{ ...product, stock }], error: null }
            : table === 'orders' && operation === 'insert'
              ? { data: { id: 'order-id' }, error: null }
              : table === 'orders' && operation === 'select'
                ? { data: receiptOrder, error: null }
                : { data: null, error: itemsFail && table === 'order_items' ? { message: 'Test failure' } : null };
          return Promise.resolve(result).then(resolve, reject);
        },
      };
      return query;
    },
  };
}

function checkoutWithDatabase(database, cookies, invalidations = []) {
  return loadServerModule('../actions/checkout.ts', {
    '@/lib/supabase/server': { createClient: async () => ({ auth: { getUser: async () => ({ data: { user: null } }) } }) },
    '@/lib/supabase/admin': { createAdminClient: () => database },
    '@/lib/validation/checkout': { placeOrderSchema },
    '@/lib/pricing': { calculateDiscountAmount, calculateShipping },
    '@/lib/format': { generateOrderNumber: () => orderNumber },
    '@/lib/payments': { getPaymentProvider: id => id === 'cod' ? codProvider : advanceProvider },
    'next/headers': { cookies: async () => ({ set: (...args) => cookies.push(args) }) },
    'next/cache': { revalidatePath: (...args) => invalidations.push(args) },
    '@/lib/order-receipt': { RECEIPT_MAX_AGE, signOrderReceipt },
  }).placeOrder;
}

test('both checkout methods save complete customer information and authoritative totals as unpaid', async () => {
  const previousSecret = process.env.SUPABASE_SERVICE_ROLE_KEY;
  process.env.SUPABASE_SERVICE_ROLE_KEY = secret;
  try {
    for (const paymentMethod of ['cod', 'online']) {
      const database = mockDatabase();
      const cookies = [];
      const invalidations = [];
      const placeOrder = checkoutWithDatabase(database, cookies, invalidations);
      const result = await placeOrder({ ...customer, paymentMethod }, cart, null);
      assert.deepEqual(result, { ok: true, orderNumber });
      const order = database.writes.find(write => write.table === 'orders').values;
      for (const [field, value] of Object.entries({ customer_name: customer.name, customer_email: customer.email, customer_phone: customer.phone, address: customer.address, city: customer.city, province: customer.province, postal_code: customer.postalCode })) assert.equal(order[field], value);
      assert.equal(order.payment_method, paymentMethod);
      assert.equal(order.payment_status, 'pending');
      assert.equal(order.subtotal, 9000);
      assert.equal(order.total, 9000 + calculateShipping(9000));
      const items = database.writes.find(write => write.table === 'order_items').values;
      assert.equal(items[0].name, product.name);
      assert.equal(items[0].price, 4500);
      assert.equal(items[0].size, 'M');
      assert.equal(items[0].quantity, 2);
      assert.equal(cookies[0][0], `order_receipt_${orderNumber}`);
      assert.equal(cookies[0][2].httpOnly, true);
      assert.equal(cookies[0][2].path, `/order-confirmation/${orderNumber}`);
      assert.ok(verifyOrderReceipt(orderNumber, cookies[0][1], secret));
      assert.deepEqual(invalidations, [['/', 'layout']], 'stock changes invalidate the public catalog');
    }
  } finally {
    if (previousSecret === undefined) delete process.env.SUPABASE_SERVICE_ROLE_KEY;
    else process.env.SUPABASE_SERVICE_ROLE_KEY = previousSecret;
  }
});

test('checkout rejects unavailable stock and rolls back incomplete orders without issuing receipts', async () => {
  for (const options of [{ stock: 1 }, { itemsFail: true }]) {
    const database = mockDatabase(options);
    const cookies = [];
    const placeOrder = checkoutWithDatabase(database, cookies);
    assert.equal((await placeOrder({ ...customer, paymentMethod: 'online' }, cart, null)).ok, false);
    assert.equal(cookies.length, 0);
    if (options.itemsFail) assert.ok(database.writes.some(write => write.table === 'orders' && write.operation === 'delete'));
    else assert.equal(database.writes.length, 0);
  }
});

test('receipt signatures reject other orders, tampering, wrong keys and expired receipts', () => {
  const now = 1000000;
  const token = signOrderReceipt(orderNumber, secret, now);
  assert.equal(verifyOrderReceipt(orderNumber, token, secret, now), true);
  assert.equal(verifyOrderReceipt('ZN-20261206-9999', token, secret, now), false);
  assert.equal(verifyOrderReceipt(orderNumber, `${token.slice(0, -1)}x`, secret, now), false);
  assert.equal(verifyOrderReceipt(orderNumber, token, 'different-secret', now), false);
  assert.equal(verifyOrderReceipt(orderNumber, token, secret, now + RECEIPT_MAX_AGE * 1000), false);
  assert.equal(verifyOrderReceipt(orderNumber, undefined, secret, now), false);
});

test('guest receipt reads use privileged access only after verifying the browser receipt', async () => {
  const previousSecret = process.env.SUPABASE_SERVICE_ROLE_KEY;
  process.env.SUPABASE_SERVICE_ROLE_KEY = secret;
  try {
    for (const valid of [true, false]) {
      let adminCalls = 0;
      const savedOrder = { order_number: orderNumber };
      const { getOrderForConfirmation } = loadServerModule('../data/orders.ts', {
        'server-only': {},
        '@/lib/supabase/server': { createClient: async () => mockDatabase() },
        '@/lib/supabase/admin': { createAdminClient: () => { adminCalls++; return mockDatabase({ receiptOrder: savedOrder }); } },
        'next/headers': { cookies: async () => ({ get: () => ({ value: valid ? signOrderReceipt(orderNumber, secret) : 'forged' }) }) },
        '@/lib/order-receipt': { verifyOrderReceipt },
      });
      assert.deepEqual(await getOrderForConfirmation(orderNumber), valid ? savedOrder : null);
      assert.equal(adminCalls, valid ? 1 : 0);
    }
  } finally {
    if (previousSecret === undefined) delete process.env.SUPABASE_SERVICE_ROLE_KEY;
    else process.env.SUPABASE_SERVICE_ROLE_KEY = previousSecret;
  }
});

test('advance-payment message includes complete delivery, item variants and final totals without claiming payment', () => {
  const message = formatAdvancePaymentOrder({ order_number: orderNumber, customer_name: customer.name, customer_email: customer.email, customer_phone: customer.phone, address: customer.address, city: customer.city, province: customer.province, postal_code: customer.postalCode, subtotal: 9000, shipping: 0, discount_total: 500, discount_code: 'SAVE500', total: 8500, order_items: [{ name: 'Solid 01', size: 'M', color: 'Black', quantity: 2, line_total: 9000 }] });
  for (const expected of [orderNumber, customer.name, customer.email, customer.phone, customer.address, customer.city, customer.province, customer.postalCode, 'Solid 01 (M / Black) x 2', 'Shipping: Free', 'SAVE500', '8,500', 'awaiting payment instructions']) assert.ok(message.includes(expected), expected);
  assert.equal(INSTAGRAM_DM_URL, 'https://ig.me/m/zarnigaarofficial');
  assert.equal(INSTAGRAM_PROFILE_URL, 'https://www.instagram.com/zarnigaarofficial/');
  assert.equal(FACEBOOK_DM_URL, 'https://m.me/61596042146660');
  assert.equal(FACEBOOK_PROFILE_URL, 'https://www.facebook.com/people/Zarnigaar/61596042146660/');
  assert.deepEqual(ADVANCE_PAYMENT_CHANNELS.map(channel => channel.chatUrl), [INSTAGRAM_DM_URL, FACEBOOK_DM_URL]);
});

test('checkout accepts only the two configured methods', () => {
  for (const paymentMethod of ['cod', 'online']) assert.equal(checkoutSchema.safeParse({ ...customer, paymentMethod }).success, true);
  assert.equal(checkoutSchema.safeParse({ ...customer, paymentMethod: 'paid' }).success, false);
});
