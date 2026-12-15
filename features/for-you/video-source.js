export const R2_BASE = 'https://pub-efd22aef4ebc46349788bdcd93a262eb.r2.dev/';
export function resolveVideoSource(raw) {
  const u = (raw || '').trim();
  if (!u) return { kind: 'none', src: '' };
  if (!u.startsWith('http')) return { kind: 'direct', src: R2_BASE + encodeURI(u) };
  return { kind: 'direct', src: u };
}