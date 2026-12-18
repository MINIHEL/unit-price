const assert = require('node:assert/strict');
const { parseNum, unitPrice, compare } = require('./calc.js');

const close = (a, b, eps = 1e-6) => assert.ok(Math.abs(a - b) < eps, `${a} !~ ${b}`);

// parseNum
assert.equal(parseNum('۱٬۲۰۰'), 1200);
assert.equal(parseNum('1,200'), 1200);
assert.equal(parseNum('۱٫۵'), 1.5);
assert.equal(parseNum('١٢٣'), 123);
assert.ok(Number.isNaN(parseNum('abc')));
assert.ok(Number.isNaN(parseNum('')));

// unitPrice
close(unitPrice({ price: '90000', qty: '1', unit: 'kg' }).perRef, 90000);
close(unitPrice({ price: '50000', qty: '500', unit: 'g' }).perRef, 100000);
close(unitPrice({ price: '120000', qty: '330', unit: 'ml', packs: '6' }).perRef, 120000 / 1.98);
assert.equal(unitPrice({ price: '', qty: '1', unit: 'kg' }), null);
assert.equal(unitPrice({ price: '10', qty: '0', unit: 'kg' }), null);

// compare: گروه‌بندی و ترتیب
const { groups } = compare([
  { id: 'a', name: 'الف', price: '50000', qty: '500', unit: 'g', packs: '1' },
  { id: 'b', name: 'ب', price: '90000', qty: '1', unit: 'kg', packs: '1' },
  { id: 'c', name: 'ج', price: '120000', qty: '330', unit: 'ml', packs: '6' },
  { id: 'd', name: 'ناقص', price: '', qty: '1', unit: 'kg', packs: '1' },
]);
assert.equal(groups.length, 2);
const weight = groups.find((g) => g.dim === 'weight');
assert.deepEqual(weight.rows.map((r) => r.id), ['b', 'a']);
assert.equal(weight.rows[0].isBest, true);
close(weight.rows[1].extraPct, (100000 / 90000 - 1) * 100);
assert.equal(groups.find((g) => g.dim === 'volume').rows.length, 1);

console.log('all tests passed');
