// PayRoll Protect · installation page.
import { boot } from './boot.js';
import { initConsent } from './consent.js';
import { initScroll } from './scroll.js';
import { initNav } from './nav.js';
import { initSat } from './sat.js';
import { initFaq } from './faq.js';
import { initFx } from './fx.js';
import { initCursor } from './cursor.js';
import { initFoot } from './foot.js';
import { initFlow } from './flow.js';
import { initReveals } from './reveal.js';
import { initLive } from './engine.js';

initConsent();
boot([initFx, initCursor, initScroll, initFlow, initSat, initFaq, initFoot, initNav, initReveals, initLive]);
