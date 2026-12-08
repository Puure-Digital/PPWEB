// Cookie consent, and the Meta Pixel behind it.
// Nothing here contacts Meta until the visitor accepts: the pixel script is not even requested.
// Other modules report what happened through track(); they never touch fbq themselves.
// - The choice is kept in localStorage (strictly necessary: it remembers the answer).
// - Events raised before a choice wait in memory and go only if the visitor accepts on this page.
// - Withdrawing consent stops the pixel and removes Meta's cookies.
// Started by every page's entry module before boot(), so it runs even if the motion libraries fail.

const PIXEL_ID = '1724778272549319';
const KEY = 'pp-consent';
// Raise this when what the cookies are used for changes: everyone is asked again.
const VERSION = '1';

let granted = false, loaded = false, banner = null;
const waiting = [];

function readChoice() {
  try {
    const v = JSON.parse(localStorage.getItem(KEY) || 'null');
    return v && v.v === VERSION ? v.c : null;
  } catch (e) { return null; }
}

function writeChoice(c) {
  try { localStorage.setItem(KEY, JSON.stringify({ v: VERSION, c, t: Date.now() })); } catch (e) {}
}

// Meta's standard loader, unchanged, run only on consent.
function loadPixel() {
  if (loaded) return;
  loaded = true;
  /* eslint-disable */
  !function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?
  n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;
  n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;
  t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,
  document,'script','https://connect.facebook.net/en_US/fbevents.js');
  /* eslint-enable */
  // The pixel must not send a page view each time a page rewrites its own address.
  window.fbq.disablePushState = true;
  // No automatic button or page-metadata collection: only the events this site sends by name.
  window.fbq('set', 'autoConfig', false, PIXEL_ID);
  window.fbq('init', PIXEL_ID);
  window.fbq('track', 'PageView');
}

function send(name, params) {
  if (window.fbq) window.fbq('track', name, params || {});
}

// Once per browser session for events that must not repeat on a reload (the lead on thanks.html).
function seen(once) {
  if (!once) return false;
  try {
    if (sessionStorage.getItem('pp-ev-' + once)) return true;
    sessionStorage.setItem('pp-ev-' + once, '1');
  } catch (e) {}
  return false;
}

// What other modules call. name is a Meta standard event; params must never hold anything a
// visitor typed, or anything that identifies them.
export function track(name, params, once) {
  if (!granted) { waiting.push([name, params, once]); return; }
  if (seen(once)) return;
  send(name, params);
}

function grant() {
  granted = true;
  loadPixel();
  if (window.fbq) window.fbq('consent', 'grant');
  while (waiting.length) {
    const [name, params, once] = waiting.shift();
    if (!seen(once)) send(name, params);
  }
}

function clearMetaCookies() {
  const host = location.hostname, parts = host.split('.');
  const domains = ['', host, '.' + host];
  if (parts.length > 2) domains.push('.' + parts.slice(-3).join('.'), '.' + parts.slice(-2).join('.'));
  ['_fbp', '_fbc'].forEach((n) => domains.forEach((d) => {
    document.cookie = n + '=; Max-Age=0; path=/' + (d ? '; domain=' + d : '');
  }));
}

function revoke() {
  granted = false;
  waiting.length = 0;
  if (window.fbq) window.fbq('consent', 'revoke');
  clearMetaCookies();
}

// It fades and drops away (css/base.css .ck.is-out), then leaves the page; the timer covers a
// transition that never ends (reduced motion, a hidden tab).
function closeBanner() {
  if (!banner) return;
  const b = banner;
  banner = null;
  b.classList.add('is-out');
  const gone = () => b.remove();
  b.addEventListener('transitionend', gone, { once: true });
  setTimeout(gone, 320);
}

function openBanner(focus) {
  if (banner) { if (focus) banner.querySelector('button').focus(); return; }
  banner = document.createElement('div');
  banner.className = 'ck';
  banner.setAttribute('role', 'region');
  banner.setAttribute('aria-label', 'Cookie choices');
  // Both buttons are the same size and weight on purpose: rejecting is never the lesser option.
  banner.innerHTML =
    // Two blocks, each smaller than the hero's words, so the hero stays the page's largest paint.
    '<p class="ck__t"><span>We’d like to use cookies from Meta to measure visits and show our adverts to people who have been here.</span> ' +
    '<span>You can say no and the site works the same. <a href="/privacy#cookies">Privacy and cookies</a></span></p>' +
    '<div class="ck__a">' +
    '<button type="button" class="ck__b" data-ck="denied">Reject cookies</button>' +
    '<button type="button" class="ck__b" data-ck="granted">Accept cookies</button>' +
    '</div>';
  banner.addEventListener('click', (e) => {
    const b = e.target.closest('[data-ck]');
    if (!b) return;
    const c = b.dataset.ck;
    writeChoice(c);
    if (c === 'granted') grant(); else revoke();
    closeBanner();
  });
  document.body.appendChild(banner);
  if (focus) banner.querySelector('button').focus();
}

// A click on any link to the booking form, on any page: /book, /book?spend=…, or #book.
function watchBookLinks() {
  document.addEventListener('click', (e) => {
    const a = e.target.closest && e.target.closest('a[href]');
    if (!a) return;
    let u;
    try { u = new URL(a.href, location.href); } catch (err) { return; }
    if (u.origin !== location.origin) return;
    const toBook = u.pathname.replace(/\/$/, '') === '/book' || u.hash === '#book';
    if (toBook) track('InitiateCheckout', { content_name: 'Book a pilot' });
  }, true);
}

export function initConsent() {
  const choice = readChoice();
  if (choice === 'granted') grant();
  else if (choice !== 'denied') openBanner(false);
  // "Cookie settings" in the footer reopens the choice at any time.
  document.addEventListener('click', (e) => {
    const b = e.target.closest && e.target.closest('[data-cookie-settings]');
    if (!b) return;
    e.preventDefault();
    openBanner(true);
  });
  watchBookLinks();
}
