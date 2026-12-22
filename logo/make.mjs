// node logo/make.mjs: the site's logo files, and the koala inside public/index.html.
// Needs rsvg-convert and magick. Only for a changed logo; the site itself is served as it is.
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {readFileSync, writeFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {BOX, card, draw, favicon, icon, svg} from './koala-set.mjs';

const pub = fileURLToPath(new URL('../public/', import.meta.url));
const png = (body, w, f) => execFileSync('rsvg-convert', ['-w', w, '-o', f], {input:body});

writeFileSync(pub+'assets/koala-small.svg', svg(BOX.small, draw({shape:'small'})));   // beside the word, always on black
writeFileSync(pub+'assets/favicon.svg', favicon());
const icos = [16,32,48].map(s => { const f = `/tmp/mallee-favicon-${s}.png`; png(favicon(), s, f); return f; });
execFileSync('magick', [...icos, pub+'favicon.ico']);
png(icon(), 180, pub+'assets/apple-touch-icon.png');
png(card(), 1200, pub+'assets/social-card.png');

// The home page's koala: app.css moves its eyes and nose.
const page = readFileSync(pub+'index.html', 'utf8');
const next = page.replace(/<!--koala-->[^]*?<!--\/koala-->/, `<!--koala--><svg viewBox="0 0 31 31" aria-hidden="true">${draw({css:['open','shut']})}</svg><!--/koala-->`);
assert.ok(next.includes('class="shut"'));
writeFileSync(pub+'index.html', next);
