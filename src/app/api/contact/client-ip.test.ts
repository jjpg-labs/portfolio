/**
 * @jest-environment node
 */
import { rateLimitKey, resolveClientIp } from './client-ip';

const h = (init: Record<string, string>) => new Headers(init);

describe('resolveClientIp', () => {
  it('uses CF-Connecting-IP when the peer is a Cloudflare IPv4', () => {
    expect(
      resolveClientIp(
        h({
          'x-forwarded-for': '173.245.48.10',
          'cf-connecting-ip': '198.51.100.7',
        }),
      ),
    ).toEqual({ ip: '198.51.100.7', source: 'cf-connecting-ip' });
  });

  it('uses CF-Connecting-IP when the peer is a Cloudflare IPv6', () => {
    expect(
      resolveClientIp(
        h({
          'x-forwarded-for': '2606:4700::1',
          'cf-connecting-ip': '198.51.100.7',
        }),
      ),
    ).toEqual({ ip: '198.51.100.7', source: 'cf-connecting-ip' });
  });

  it('ignores CF-Connecting-IP when the peer is not Cloudflare', () => {
    expect(
      resolveClientIp(
        h({
          'x-forwarded-for': '203.0.113.5',
          'cf-connecting-ip': '198.51.100.7',
        }),
      ),
    ).toEqual({ ip: '203.0.113.5', source: 'x-forwarded-for' });
  });

  it('returns unknown without proxy headers', () => {
    expect(resolveClientIp(h({}))).toEqual({
      ip: 'unknown',
      source: 'unknown',
    });
  });

  it.each(['not-an-ip', '1.1.1.1, 2.2.2.2'])(
    'falls back to the peer when CF-Connecting-IP is invalid (%s)',
    (cf) => {
      expect(
        resolveClientIp(
          h({ 'x-forwarded-for': '173.245.48.10', 'cf-connecting-ip': cf }),
        ),
      ).toEqual({ ip: '173.245.48.10', source: 'x-forwarded-for' });
    },
  );

  it('recognises an IPv4-mapped Cloudflare peer', () => {
    expect(
      resolveClientIp(
        h({
          'x-forwarded-for': '::ffff:173.245.48.10',
          'cf-connecting-ip': '198.51.100.7',
        }),
      ),
    ).toEqual({ ip: '198.51.100.7', source: 'cf-connecting-ip' });
  });

  it.each([undefined, '198.51.100.7'])(
    'falls back to the X-Forwarded-For key when the peer is not an IP (CF-Connecting-IP: %s)',
    (cf) => {
      const init: Record<string, string> = { 'x-forwarded-for': 'basura' };
      if (cf) init['cf-connecting-ip'] = cf;
      expect(resolveClientIp(h(init))).toEqual({
        ip: 'basura',
        source: 'x-forwarded-for',
      });
    },
  );

  it.each(['::FFFF:173.245.48.10'])(
    'recognises an uppercase IPv4-mapped Cloudflare peer (%s)',
    (peer) => {
      expect(
        resolveClientIp(
          h({ 'x-forwarded-for': peer, 'cf-connecting-ip': '198.51.100.7' }),
        ),
      ).toEqual({ ip: '198.51.100.7', source: 'cf-connecting-ip' });
    },
  );

  it('takes the peer from the last X-Forwarded-For value', () => {
    const xff = '203.0.113.5, 173.245.48.10';
    expect(
      resolveClientIp(
        h({ 'x-forwarded-for': xff, 'cf-connecting-ip': '198.51.100.7' }),
      ),
    ).toEqual({ ip: '198.51.100.7', source: 'cf-connecting-ip' });
    expect(resolveClientIp(h({ 'x-forwarded-for': xff }))).toEqual({
      ip: '203.0.113.5',
      source: 'x-forwarded-for',
    });
  });
});

describe('rateLimitKey', () => {
  it('groups IPv6 addresses by their /64', () => {
    const key = rateLimitKey('2001:db8:1:2::a');
    expect(key).toBe('2001:db8:1:2::/64');
    expect(rateLimitKey('2001:0db8:0001:0002:ffff::1')).toBe(key);
    expect(rateLimitKey('2001:DB8:1:2:0:0:0:9')).toBe(key);
    expect(rateLimitKey('2001:db8:1:3::a')).not.toBe(key);
  });

  it.each([
    ['::1', '0:0:0:0::/64'],
    ['2001:db8:1:2::', '2001:db8:1:2::/64'],
    ['2001:db8::5', '2001:db8:0:0::/64'],
    ['::ffff:0:1.2.3.4', '0:0:0:0::/64'],
    ['2001:db8:1:2::203.0.113.1', '2001:db8:1:2::/64'],
    ['2001:db8:1:2:3:4:203.0.113.1', '2001:db8:1:2::/64'],
    ['fe80::1%eth0', 'fe80:0:0:0::/64'],
  ])('handles the compressed/embedded form %s', (ip, key) => {
    expect(rateLimitKey(ip)).toBe(key);
  });

  it('returns IPv4 and non-IP values unchanged', () => {
    expect(rateLimitKey('203.0.113.1')).toBe('203.0.113.1');
    expect(rateLimitKey('unknown')).toBe('unknown');
    expect(rateLimitKey('basura')).toBe('basura');
  });

  it('turns an IPv4-mapped IPv6 into the plain IPv4', () => {
    expect(rateLimitKey('::ffff:203.0.113.1')).toBe('203.0.113.1');
    expect(rateLimitKey('::FFFF:203.0.113.1')).toBe('203.0.113.1');
  });
});
