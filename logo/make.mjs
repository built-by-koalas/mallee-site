// node logo/make.mjs: the site's logo files, and the koala inside public/index.html.
// Needs rsvg-convert and magick. Only for a changed logo; the site itself is served as it is.
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {readFileSync, writeFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {BOX, CELLS, DARK, STEP, TILE, big, small, svg} from './koala-set.mjs';

const pub = fileURLToPath(new URL('../public/', import.meta.url)), Q = '0 0 16 16';
const png = (body, w, f) => execFileSync('rsvg-convert', ['-w', w, '-o', f], {input:body});

writeFileSync(pub+'assets/koala-small.svg', svg(Q, small()));               // beside the word, always on black
writeFileSync(pub+'assets/favicon.svg', svg(Q, small({edge:.5})));          // a tab can be light: with its edge
const icos = [16,32,48].map(s => { const f = `/tmp/mallee-favicon-${s}.png`; png(svg(Q, small({edge:.5})), s, f); return f; });
execFileSync('magick', [...icos, pub+'favicon.ico']);
const at = (x, y, w) => `<svg x="${x}" y="${y}" width="${w}" height="${w}" viewBox="${BOX}">${big()}</svg>`;
png(svg('0 0 180 180', `<rect width="180" height="180" fill="${TILE}"/>${at(21,21,138)}`), 180, pub+'assets/apple-touch-icon.png');
const text = (y, size, weight, fill, s) => `<text x="540" y="${y}" font-family="Helvetica Neue, Arial" font-size="${size}" font-weight="${weight}" fill="${fill}">${s}</text>`;
png(svg('0 0 1200 630', `<rect width="1200" height="630" fill="#000"/>${at(90,125,380)}` + text(300,96,700,'#F4EFE6','mallee')
  + text(362,33,400,'#a3a3a3','Run many coding agents,') + text(406,33,400,'#a3a3a3','and see which one needs you.')), 1200, pub+'assets/social-card.png');

// The home page's koala: each tile knows how far the wave has to come, app.css moves it.
let i = 0;
const tiles = big().replaceAll('/>', () => {
  const [kind,c,r] = CELLS[i++];
  return ` class="t${kind === 'p' ? ' n' : ''}" style="--d:${(c+r)*STEP}ms"/>`;
});
assert.equal(i, CELLS.length);
const lids = [20,60].map(x => `<rect class="lid" x="${x}" y="30" width="8.4" height="8.4" rx="1.6" fill="${DARK.cream}"/>`).join('');
const page = readFileSync(pub+'index.html', 'utf8');
const next = page.replace(/<!--koala-->[^]*?<!--\/koala-->/, `<!--koala--><svg viewBox="-1.8 -1.8 92 72" aria-hidden="true">${tiles}${lids}</svg><!--/koala-->`);
assert.ok(next.includes('class="lid"'));
writeFileSync(pub+'index.html', next);
