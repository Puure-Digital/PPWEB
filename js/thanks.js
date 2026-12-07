// PayRoll Protect · thank you (thanks.html), where both lead forms land.
import { boot } from './boot.js';
import { initConsent, track } from './consent.js';
import { initScroll } from './scroll.js';
import { initNav } from './nav.js';
import { initFx } from './fx.js';
import { initCursor } from './cursor.js';
import { initFoot } from './foot.js';
import { initFlow } from './flow.js';
import { initReveals } from './reveal.js';
import { initLive } from './engine.js';

initConsent();
// Both lead forms land here. Counted once per browser session, so a reload is not a second lead.
track('Lead', { content_name: 'Website enquiry' }, 'lead');
boot([initFx, initCursor, initScroll, initFlow, initNav, initFoot, initReveals, initLive]);
