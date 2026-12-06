import { describe, expect, it } from 'vitest';
import vercelConfigRaw from '../../../vercel.json?raw';
import netlifyTomlRaw from '../../../netlify.toml?raw';
import redirectsRaw from '../../../public/_redirects?raw';

describe('Production hosting configuration (DEPLOY-03)', () => {
  it('configures Vercel Vite build, SPA fallback rewrite, and security headers', () => {
    const config = JSON.parse(vercelConfigRaw) as {
      framework?: string;
      buildCommand?: string;
      outputDirectory?: string;
      rewrites?: Array<{ source: string; destination: string }>;
      headers?: Array<{
        source: string;
        headers: Array<{ key: string; value: string }>;
      }>;
    };

    expect(config.framework).toBe('vite');
    expect(config.buildCommand).toBe('npm run build');
    expect(config.outputDirectory).toBe('dist');
    expect(config.rewrites).toEqual([
      {
        source: '/api/v1/:path*',
        destination: 'https://mercatoiq-api.onrender.com/api/v1/:path*',
      },
      {
        source: '/api/docs',
        destination: 'https://mercatoiq-api.onrender.com/api/docs',
      },
      {
        source: '/api/docs/:path*',
        destination: 'https://mercatoiq-api.onrender.com/api/docs/:path*',
      },
      {
        source: '/(.*)',
        destination: '/index.html',
      },
    ]);

    const globalHeaders =
      config.headers?.find((entry) => entry.source === '/(.*)')?.headers ?? [];
    expect(globalHeaders).toEqual(
      expect.arrayContaining([
        { key: 'X-Content-Type-Options', value: 'nosniff' },
        { key: 'X-Frame-Options', value: 'DENY' },
        { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
        { key: 'Cross-Origin-Opener-Policy', value: 'same-origin-allow-popups' },
      ]),
    );
  });

  it('configures Netlify build, SPA fallback redirect, and _redirects file', () => {
    expect(netlifyTomlRaw).toContain('command = "npm run build"');
    expect(netlifyTomlRaw).toContain('publish = "dist"');
    expect(netlifyTomlRaw).toContain('from = "/*"');
    expect(netlifyTomlRaw).toContain('to = "/index.html"');
    expect(netlifyTomlRaw).toContain('status = 200');
    expect(redirectsRaw.trim()).toBe('/* /index.html 200');
  });
});
