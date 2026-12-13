export interface DeviceFingerprintMeta {
  fingerprint: string;
  timezone: string;
  screen: string;
}

let cachedMeta: DeviceFingerprintMeta | null = null;

function hashStringHex(input: string): string {
  let h1 = 0xdeadbeef;
  let h2 = 0x41c6ce57;
  for (let i = 0; i < input.length; i++) {
    const ch = input.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 2654435761);
    h2 = Math.imul(h2 ^ ch, 1597334677);
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  const p1 = (h1 >>> 0).toString(16).padStart(8, '0');
  const p2 = (h2 >>> 0).toString(16).padStart(8, '0');
  return `${p1}${p2}`;
}

export function getDeviceFingerprintMeta(): DeviceFingerprintMeta {
  if (cachedMeta) return cachedMeta;

  if (typeof window === 'undefined' || typeof navigator === 'undefined') {
    cachedMeta = {
      fingerprint: 'ssr_env',
      timezone: 'Asia/Riyadh',
      screen: '0x0',
    };
    return cachedMeta;
  }

  let timezone = 'Asia/Riyadh';
  try {
    timezone = Intl.DateTimeFormat().resolvedOptions().timeZone || 'Asia/Riyadh';
  } catch {
    // ignore
  }

  const screen = typeof window.screen !== 'undefined'
    ? `${window.screen.width}x${window.screen.height}x${window.screen.colorDepth}`
    : '0x0';

  let canvasSig = '';
  try {
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.textBaseline = 'top';
      ctx.font = '14px sans-serif';
      ctx.fillText('mihwar-fp-v1', 2, 2);
      canvasSig = canvas.toDataURL().slice(-48);
    }
  } catch {
    canvasSig = 'no-canvas';
  }

  const components = [
    navigator.userAgent || '',
    navigator.language || '',
    navigator.platform || '',
    String(navigator.hardwareConcurrency || 0),
    timezone,
    screen,
    canvasSig,
  ].join('|');

  cachedMeta = {
    fingerprint: `dev_${hashStringHex(components)}`,
    timezone,
    screen,
  };
  return cachedMeta;
}

export function getFingerprintHeaders(): Record<string, string> {
  const meta = getDeviceFingerprintMeta();
  return {
    'X-Requested-With': 'XMLHttpRequest',
    'X-Device-Fingerprint': meta.fingerprint,
    'X-Device-Timezone': meta.timezone,
    'X-Device-Screen': meta.screen,
  };
}
