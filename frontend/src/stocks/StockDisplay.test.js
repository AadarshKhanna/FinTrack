import { formatAmount } from './StockDisplay';

test('formats valid numeric values and handles absent or invalid data', () => {
  expect(formatAmount(3.2)).toBe('3.20');
  for (const value of [null, undefined, NaN, Infinity, '3']) {
    expect(formatAmount(value)).toBe('—');
  }
});
