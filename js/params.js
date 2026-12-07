// The page's own answers in the address (a shared estimate, or what the home page passes to the
// booking page) are read once here, then taken out of the address, before anything else runs.
// The Meta Pixel reports the address of the page it is on: this keeps the figures out of it.
// Other parameters (utm_…, fbclid, motion=reduce) are left exactly as they came.
// Every entry module that reads answers imports this first, so it runs before initConsent().
// workers, company, ih, in and if are /start's answers (the plan's figures, the company name the
// visitor types, and the invoice check's totals).
const OWN = ['spend', 'sites', 'hourly', 'rate', 'method', 'risk', 'open', 'workers', 'company', 'ih', 'in', 'if'];

const url = new URL(location.href);
const own = new URLSearchParams();
OWN.forEach((k) => {
  if (!url.searchParams.has(k)) return;
  own.set(k, url.searchParams.get(k));
  url.searchParams.delete(k);
});
if (Array.from(own.keys()).length) {
  try { history.replaceState(history.state, '', url.pathname + url.search + url.hash); } catch (e) {}
}

// What the address held when the page opened. Read this, never location.search.
export const PARAMS = own;

// A page's answers for this tab, so a reload opens on the same figures now that the address no
// longer keeps them. Session storage only: nothing leaves the browser.
export function remember(key, query) {
  try { sessionStorage.setItem('pp-' + key, query); } catch (e) {}
}
export function recall(key) {
  try { return new URLSearchParams(sessionStorage.getItem('pp-' + key) || ''); } catch (e) { return new URLSearchParams(); }
}
