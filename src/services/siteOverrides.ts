// Sitewide Admin Inline Edit Mode & Cloud Content Overrides (/api/site-overrides)

const ADMIN_MODE_EVENT = 'exile:admin-inline-mode';
const OVERRIDES_EVENT = 'exile:site-overrides-updated';

let cachedOverrides: Record<string, any> = {};
let overridesLoaded = false;
let adminEditEnabled = false;

export function isAdminInlineEditEnabled(): boolean {
  return adminEditEnabled;
}

export function setAdminInlineEditEnabled(next: boolean): void {
  adminEditEnabled = next;
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(ADMIN_MODE_EVENT, { detail: next }));
  }
}

export function subscribeAdminInlineEdit(cb: (enabled: boolean) => void): () => void {
  if (typeof window === 'undefined') return () => {};
  const handler = (e: Event) => cb(Boolean((e as CustomEvent).detail));
  window.addEventListener(ADMIN_MODE_EVENT, handler);
  return () => window.removeEventListener(ADMIN_MODE_EVENT, handler);
}

export async function fetchSiteOverrides(force = false): Promise<Record<string, any>> {
  if (overridesLoaded && !force) return cachedOverrides;
  try {
    const res = await fetch(`/api/site-overrides?_t=${Date.now()}`, { cache: 'no-store' });
    if (!res.ok) return cachedOverrides;
    const json: any = await res.json();
    if (json?.status === 'ok' && json.overrides && typeof json.overrides === 'object') {
      cachedOverrides = json.overrides;
      overridesLoaded = true;
      if (typeof window !== 'undefined') {
        window.dispatchEvent(new CustomEvent(OVERRIDES_EVENT, { detail: cachedOverrides }));
      }
    }
  } catch {}
  return cachedOverrides;
}

export function getCachedSiteOverrides(): Record<string, any> {
  return cachedOverrides;
}

export function subscribeSiteOverrides(cb: (overrides: Record<string, any>) => void): () => void {
  if (typeof window === 'undefined') return () => {};
  const handler = (e: Event) => cb(((e as CustomEvent).detail || cachedOverrides) as Record<string, any>);
  window.addEventListener(OVERRIDES_EVENT, handler);
  return () => window.removeEventListener(OVERRIDES_EVENT, handler);
}

export async function saveSiteOverride(key: string, value: any): Promise<boolean> {
  try {
    const res = await fetch('/api/admin/site-overrides', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({ key, value })
    });
    if (!res.ok) return false;
    cachedOverrides = { ...cachedOverrides, [key]: value };
    overridesLoaded = true;
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent(OVERRIDES_EVENT, { detail: cachedOverrides }));
    }
    return true;
  } catch {
    return false;
  }
}

export async function removeSiteOverride(key: string): Promise<boolean> {
  try {
    const res = await fetch('/api/admin/site-overrides', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({ key, remove: true })
    });
    if (!res.ok) return false;
    const next = { ...cachedOverrides };
    delete next[key];
    cachedOverrides = next;
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent(OVERRIDES_EVENT, { detail: cachedOverrides }));
    }
    return true;
  } catch {
    return false;
  }
}
