import assert from 'node:assert/strict';
import test from 'node:test';
import { compareVendorServices, normalizeVendorService } from './vendor-services.ts';

test('normalizes new services and preserves established category names', () => {
  assert.equal(normalizeVendorService('  WEDDING   cake-making  '), 'Wedding Cake-Making');
  assert.equal(normalizeVendorService('djs AND entertainment'), 'DJs and Entertainment');
  assert.equal(normalizeVendorService('  '), '');
});

test('sorts established categories first and new categories alphabetically', () => {
  assert.deepEqual(
    ['Wedding Cakes', 'Florist', 'Catering', 'Audio Rental', 'Other'].sort(compareVendorServices),
    ['Catering', 'Florist', 'Other', 'Audio Rental', 'Wedding Cakes'],
  );
});
