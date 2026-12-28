import test from 'node:test';
import assert from 'node:assert/strict';
import { SAREE_PRODUCTS } from '../data/products';
import {
  buildOrder,
  calculateCartTotals,
  estimateDeliveryWindow,
  filterAndSortProducts,
  formatINR,
  validateShippingForm,
} from './store';

test('formatINR formats Indian currency cleanly', () => {
  assert.equal(formatINR(38500), '₹38,500');
  assert.equal(formatINR(125000), '₹1,25,000');
  assert.equal(formatINR(0), '₹0');
});

test('calculateCartTotals handles empty cart', () => {
  const totals = calculateCartTotals([]);
  assert.equal(totals.itemCount, 0);
  assert.equal(totals.subtotal, 0);
  assert.equal(totals.shippingFee, 0);
  assert.equal(totals.total, 0);
});

test('calculateCartTotals applies tailoring, promo code PEACOCK10, and free shipping threshold', () => {
  const totals = calculateCartTotals(
    [
      {
        key: 'k1',
        productId: 'yb-03',
        variantId: 'sage-bronze',
        variantLabel: 'Misty Sage & Bronze',
        blouseOption: 'Custom Tailored (+₹1,800)',
        fallAndPico: true,
        quantity: 1,
        unitPrice: 14200,
      },
    ],
    'peacock10'
  );
  // subtotal = 14200, discount 10% = 1420, discounted base = 12780 (< 15000 -> shipping 350)
  // tailoring = 450 + 1800 = 2250
  assert.equal(totals.subtotal, 14200);
  assert.equal(totals.discount, 1420);
  assert.equal(totals.appliedPromo, 'PEACOCK10');
  assert.equal(totals.tailoringTotal, 2250);
  assert.equal(totals.shippingFee, 350);
  assert.equal(totals.total, 12780 + 2250 + 350);
});

test('calculateCartTotals waives shipping fee above threshold', () => {
  const totals = calculateCartTotals([
    {
      key: 'k2',
      productId: 'yb-01',
      variantId: 'cobalt-gold',
      variantLabel: 'Cobalt & Antique Gold',
      blouseOption: 'Unstitched (Included)',
      fallAndPico: false,
      quantity: 1,
      unitPrice: 38500,
    },
  ]);
  assert.equal(totals.shippingFee, 0);
  assert.equal(totals.freeShippingRemaining, 0);
  assert.equal(totals.total, 38500);
});

test('filterAndSortProducts filters by category, search, and sorts by price', () => {
  const filtered = filterAndSortProducts(SAREE_PRODUCTS, {
    category: 'Bridal',
    occasion: 'All',
    color: 'All',
    search: '',
    sort: 'price-asc',
  });
  assert.equal(filtered.length, 2);
  assert.equal(filtered[0].price <= filtered[1].price, true);

  const searched = filterAndSortProducts(SAREE_PRODUCTS, {
    category: 'All',
    occasion: 'All',
    color: 'All',
    search: 'chanderi',
    sort: 'featured',
  });
  assert.equal(searched.length >= 1, true);
  assert.equal(searched[0].category, 'Chanderi');
});

test('validateShippingForm rejects invalid inputs and accepts valid details', () => {
  const invalid = validateShippingForm({
    fullName: '',
    email: 'bad-email',
    phone: '123',
    address: 'short',
    city: '',
    state: '',
    pincode: '1100',
  });
  assert.equal(invalid.valid, false);
  assert.ok(invalid.errors.fullName);
  assert.ok(invalid.errors.email);
  assert.ok(invalid.errors.pincode);

  const valid = validateShippingForm({
    fullName: 'Ananya Rao',
    email: 'ananya@example.com',
    phone: '9876543210',
    address: '14 Mehrauli Heritage Lane, South Delhi',
    city: 'New Delhi',
    state: 'Delhi',
    pincode: '110030',
  });
  assert.equal(valid.valid, true);
  assert.deepEqual(valid.errors, {});
});

test('estimateDeliveryWindow distinguishes NCR metro and invalid pincodes', () => {
  assert.equal(estimateDeliveryWindow('110030').daysRange, '2–3 business days');
  assert.equal(estimateDeliveryWindow('560001').daysRange, '3–5 business days');
  assert.equal(estimateDeliveryWindow('440001').daysRange, '5–7 business days');
  assert.equal(estimateDeliveryWindow('123').valid, false);
});

test('buildOrder creates confirmed order summary with ID and totals', () => {
  const order = buildOrder(
    [
      {
        key: 'k3',
        productId: 'yb-02',
        variantId: 'emerald-antique',
        variantLabel: 'Emerald & Antique Gold',
        blouseOption: 'Unstitched (Included)',
        fallAndPico: true,
        quantity: 1,
        unitPrice: 34900,
      },
    ],
    SAREE_PRODUCTS,
    {
      fullName: 'Priya Menon',
      email: 'priya@example.com',
      phone: '9988776655',
      address: '22 Defence Colony, Block C',
      city: 'New Delhi',
      state: 'Delhi',
      pincode: '110024',
    },
    'UPI',
    'PEACOCK10',
    2
  );

  assert.equal(order.id, 'YB-1042');
  assert.equal(order.status, 'Confirmed');
  assert.equal(order.discount, 3490);
  assert.equal(order.tailoringTotal, 450);
  assert.equal(order.total, 34900 - 3490 + 450);
  assert.equal(order.items[0].name, 'Aranya Emerald Banarasi');
});
