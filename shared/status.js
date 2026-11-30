// Genuinely observed HTTP status for the current page. Never hardcode a green tick.
export async function getObservedStatus() {
  const checkedAt = new Date().toISOString();
  try {
    const nav = performance.getEntriesByType('navigation')[0];
    if (nav && typeof nav.responseStatus === 'number' && nav.responseStatus > 0) {
      return { status: nav.responseStatus, source: 'navigation timing', checkedAt };
    }
  } catch { /* fall through */ }
  try {
    const r = await fetch(location.href, { method: 'HEAD', cache: 'no-store' });
    return { status: r.status, source: 'HEAD request', checkedAt };
  } catch (error) {
    return { status: null, source: 'failed', error: String(error), checkedAt };
  }
}
