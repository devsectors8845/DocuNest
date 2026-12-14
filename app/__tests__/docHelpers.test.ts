import { expiryStatusFor, maskDocNumber } from '../src/utils/docHelpers';

describe('expiryStatusFor', () => {
  it('returns none for null', () => {
    expect(expiryStatusFor(null)).toBe('none');
  });
  it('returns expired for past date', () => {
    expect(expiryStatusFor(Date.now() - 86_400_000)).toBe('expired');
  });
  it('returns expiring within 30 days', () => {
    expect(expiryStatusFor(Date.now() + 10 * 86_400_000)).toBe('expiring');
  });
  it('returns ok beyond 30 days', () => {
    expect(expiryStatusFor(Date.now() + 60 * 86_400_000)).toBe('ok');
  });
});

describe('maskDocNumber', () => {
  it('returns empty for null', () => {
    expect(maskDocNumber(null)).toBe('');
  });
  it('masks short numbers fully', () => {
    expect(maskDocNumber('12345')).toBe('*****');
  });
  it('masks long numbers keeping first 5 and last 1', () => {
    expect(maskDocNumber('AB1234567')).toBe('AB123-******-7');
  });
});
