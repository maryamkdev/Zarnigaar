import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import ts from 'typescript';

function loadServerModule(path, modules) {
  const source = readFileSync(new URL(path, import.meta.url), 'utf8');
  const { outputText } = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS } });
  const exports = {};
  new Function('require', 'exports', outputText)(name => {
    assert.ok(Object.hasOwn(modules, name), `Unexpected dependency: ${name}`);
    return modules[name];
  }, exports);
  return exports;
}

test('cacheable catalog client uses only the public key and cannot retain a customer session', () => {
  const calls = [];
  const { createPublicClient } = loadServerModule('../lib/supabase/public.ts', {
    'server-only': {},
    '@supabase/supabase-js': { createClient: (...args) => { calls.push(args); return {}; } },
  });
  createPublicClient();
  assert.equal(calls.length, 1);
  assert.equal(calls[0][0], process.env.NEXT_PUBLIC_SUPABASE_URL);
  assert.equal(calls[0][1], process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);
  assert.deepEqual(calls[0][2], {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
  });
});

test('public category queries retain active/category filtering, limits and product ratings', async () => {
  const filters = [];
  const query = {
    select() { return query; },
    eq(...args) { filters.push(['eq', ...args]); return query; },
    order() { return query; },
    limit(value) { filters.push(['limit', value]); return query; },
    then(resolve) { return Promise.resolve({ data: [{ id: 'p1', category: 'clothing' }], error: null }).then(resolve); },
  };
  const { getProductsByCategory } = loadServerModule('../data/products.ts', {
    'server-only': {},
    '@/lib/supabase/public': { createPublicClient: () => ({ from: table => { assert.equal(table, 'products'); return query; } }) },
    '@/lib/mappers': { mapProduct: row => row },
    '@/data/reviews': { getProductRatingSummaries: async ids => {
      assert.deepEqual(ids, ['p1']);
      return new Map([['p1', { averageRating: 4.5, reviewCount: 2 }]]);
    } },
  });
  assert.deepEqual(await getProductsByCategory('clothing', 12), [{ id: 'p1', category: 'clothing', averageRating: 4.5, reviewCount: 2 }]);
  assert.deepEqual(filters, [['eq', 'status', 'active'], ['eq', 'categories.slug', 'clothing'], ['limit', 12]]);
});
