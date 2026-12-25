// Every stem bears a window. One sentence is typed at the root, and each of its parts shoots up as a stem with an agent of its own. The agent's work is written
// into its window; when it is done, the lines leave the window and become that stem's leaves. One window stops and opens with its question; only the visitor answers.
// A click on a branch opens its window and the koala climbs there. On scroll the same stems become the rows of mallee's sidebar: that depends on the scroll place alone.
(() => {
const {shape, bez, dot, leaf, lerp, root, rnd} = Tree, S = shape(), $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)], calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const cv = $('#tree'), app = $('#app'), ask = $('#ask'), choices = [...ask.querySelectorAll('button')], shop = $('#shop'), pause = $('#pause'), words = $('.words'), list = $('#names'), stage = $('#stage'), first = $('#first');
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), ease = t => { t = clamp(t); return t < .5 ? 4*t*t*t : 1-Math.pow(-2*t+2, 3)/2; }, soft = t => { t = clamp(t); return t*t*(3-2*t); }, out = t => 1-Math.pow(1-clamp(t), 3), px = (x, y) => `translate(${Math.round(x)}px,${Math.round(y)}px)`;
// K: CSS px in one pixel of the drawing. sc: the tree's scale, wide: how much wider than high it is drawn
let dead = 0 /* px a finger may slip before the tree lies down, on a phone */, UP /* how far up its stem the koala goes, of 80 */, hangs, K, W, H, sc, wide, rx, ry, small, col, sheet, spots, over, leaves, game, now = 0, last = 0, drawn = 0, paused = false, asked = Infinity, state = 'work', wipe = 0, focus, hover, led = false, rested = false, again = false, it, round, seat, waved, turn = {p:0, q:0, y:0};
const X = x => (rx+x*sc*wide)/K, Y = y => (ry-y*sc)/K;

// WORK: seconds of writing each work takes. Not more than two write at once, so the eye can follow; cart-check and clean-build go first
const WORK = [1.7, 5, 7.6, 6.4, .9], OPEN = .55, LEAF = 2.1, STOP = .55;
const ENDS = ['The build passes.', 'Search works.', 'The page is there.', 'The docs are there.', 'The cart adds up.'];
const STEPS = [['Read package.json', 'Read build.log', 'Ran rm -rf build', 'Ran npm run build'], ['Read search.js', 'Read empty.js', 'Edited empty.js', 'Edited search.js', 'Ran npm test'], ['Read list.css', 'Edited results.js', 'Edited list.css', 'Ran npm test'], ['Ran ls docs', 'Read search.js', 'Edited search.md', 'Edited index.md'], ['Read cart.js', 'Read tax.js', 'Ran npm test']];

// ---- what is written in the windows: bars [x, y, w, h, colour], in the order they are written. Each kind of work has its own look
function writing(i, w, h) { const r = rnd(500+i*77), R = [], bar = (x, y, l, c = 'leaf', t = 2) => { const n = Math.round(Math.min(l, w-x)); if (n > 0) R.push([Math.round(x), y, n, t, c]); };
  if (i === 4) { for (let y = 1; y+4 <= h; y += 7) for (let x = 1; x+4 <= w; x += 7) R.push([x, y, 4, 4, 'leaf', 1]); return R; }                                                 // tests: a field of points that fills
  if (i === 2) { bar(0, 0, w, 'ink', 6); for (let y = 10; y+9 <= h; y += 14) { R.push([0, y, Math.round(w*.2), 9, 'leaf']); bar(w*.27, y, w*(.4+r()*.2), 'ink'); bar(w*.27, y+4, w*.7); bar(w*.27, y+8, w*(.3+r()*.4)); } return R; }   // a page
  for (let n = 0, y = 0; n < (i ? 30 : 26); n++, y += 5) {
    if (i === 1) { const k = n%7, add = k > 3, del = k === 2 || k === 3, d = [0, 6, 12, 12, 12, 12, 6][k]; if (add || del) bar(0, y, 3, 'ink'); if (add) R.push([1, y-1, 1, 4, 'ink']); bar(7+d, y, w*(.25+r()*.42), add ? 'ink' : del ? 'quiet' : 'leaf', add ? 3 : 2); if (!del && r() > .5) bar(w*.8, y, w*.14); }   // a change: lines out, lines in
    if (i === 3) { if (n%8 === 0) { bar(0, y, w*(.35+r()*.2), 'ink', 4); y += 2; } else if (n%8 < 7) for (let x = 0; x < w-6;) { const l = 5+r()*12; bar(x, y, l); x += l+3; if (n%8 === 6 && x > w*.5) break; } }   // prose
    if (!i) { if (n%6 === 0) { bar(0, y, 3, 'ink', 3); bar(6, y, w*(.3+r()*.2), 'ink', 3); } else bar(6, y, w*(.2+r()*.6), 'leaf'); } }                                               // a log
  return R; }

// ---- places
const extra = (tag, cls) => { const e = document.createElement(tag); e.className = cls; stage.insertBefore(e, ask); return e; };
S.forEach((s, n) => Object.assign(s, {n, row:$$('.side .row')[n], tag:list.children[n], sign:list.children[n].querySelector('.st'), who:list.children[n].querySelector('.who'), name:list.children[n].querySelector('b').textContent, agent:list.children[n].querySelector('.who').textContent, un:0, open:0, wrote:0, roll:0, state:'work', doneAt:Infinity, beat:0, rest:0, writes:false, r:rnd(900+n)})); S.forEach((s, n) => Grow.ready(s, n));
const sky = $('#sky');
function refreshSky() { paintSky(sky, W, ry, col.ground); }
setInterval(() => { if (!document.hidden) refreshSky(); }, 60000);
document.addEventListener('visibilitychange', () => { if (!document.hidden) refreshSky(); });
function size() { words.style.transform = ''; W = document.documentElement.clientWidth; H = innerHeight; small = W <= 980; UP = small ? 45 : 52; K = W >= 1700 ? 3 : W > 600 ? 2 : Math.max(1, Math.round(1.35*devicePixelRatio))/devicePixelRatio;
  cv.width = Math.ceil(W/K); over = Math.max(0, first.offsetHeight-H); cv.height = Math.ceil((H+over)/K); cv.style.width = cv.width*K+'px'; cv.style.height = cv.height*K+'px'; sheet = Grow.sheet(cv); { const s = $('#turn'), pin = $('.pin'); leaves = s.offsetTop+s.offsetHeight-pin.offsetHeight; }   /* where mallee's screen scrolls on: from the layout, as 100vh is more than innerHeight under a phone's toolbar */
  pause.style.position = small && over > 0 ? 'absolute' : '';
  dead = small ? 90 : 0; document.documentElement.classList.toggle('fits', small && !over);
  ry = small ? parseFloat(getComputedStyle(first).paddingTop) : words.offsetTop-32; sc = (ry-(small ? 52 : 66))/812; wide = Math.min(1.6, Grow.fit(S, (W*(small ? .94 : .87))/K)*K/sc);   /* the whole crown stands inside the page */ rx = W/2;
  refreshSky();
  const f = small ? W/390*62/K : Math.min(208*sc/.766, W*(W > 1240 ? .145 : .12))/K, w = Math.round(f), h = Math.round(f*(small ? .72 : .64)), pad = small ? 4 : 5, away = small ? [-30, -20, -1, 18, 30] : W > 1240 ? [-14, -6, -4, 46, 66] : [-14, -6, -4, 56, 56];
  for (const s of S) { const e = s.line[80], tx = Math.round(X(e[0])), ty = Math.round(Y(e[1])), x = Math.round(tx-w/2+away[s.n]*(small ? W/390 : 1)/K); s.tip = [tx, ty]; s.win = [x, ty-h, w, h]; s.pad = pad; s.ink = writing(s.n, w-2*pad, h-2*pad); s.sum = s.ink.reduce((a, b) => a+b[2]+1, 0); s.from = undefined;
    const lh = parseFloat(getComputedStyle(list).lineHeight); const by = s.line.filter(l => Y(l[1])*K > ty*K-4 && Y(l[1])*K < ty*K+30+lh*1.6).map(l => X(l[0])*K+(s.n ? 1 : -1)*l[2]*sc/2); s.place = small ? [42, ry+26+s.n*28] : s.n ? [Math.max(...by)+13, ty*K+12] : [Math.min(...by)-13-lh*.39*20-lh*1.13, ty*K+14]; s.tag.style.transform = px(...s.place); s.lh = lh; }
  const a = S[0], range = document.createRange(); range.selectNodeContents(choices[1]); const tw = range.getBoundingClientRect().width, aw = Math.ceil((tw+52)/K), ah = Math.ceil((ask.offsetHeight+26)/K);
  a.big = small ? a.win : [Math.max(Math.round(12/K), Math.min(a.tip[0]+4, a.win[0]+a.win[2])-aw), a.tip[1]-ah, aw, ah];
  for (const s of S) { const bw = Math.round(Math.min(parseFloat(getComputedStyle(list).fontSize)*25.4, W-40)/K), bh = Math.round((s.panel.offsetHeight+26)/K); if (s.n) s.big = small ? s.win : [Math.round(clamp(s.win[0]+s.win[2]/2-bw/2, 12/K, (W-12)/K-bw)), s.tip[1]-bh, bw, bh];
    s.panel.style.transform = small ? px(...a.place) : px(s.big[0]*K+34, s.big[1]*K+13); box(s); }
  hangs = undefined; shop.style.transform = px(rx+118*sc, ry-parseFloat(getComputedStyle(list).lineHeight)/2-2);
  if (it) it.k = K; measure(); }
function colours() { const c = getComputedStyle(document.body); col = Object.fromEntries(['ink', 'leaf', 'ask', 'ground', 'quiet'].map(n => [n, c.getPropertyValue('--'+n).trim()])); }

// what the keyboard, a finger and a screen reader take hold of: the window, and when that has become leaves, the name
function box(s) { const [x, y, w, h] = s.state === 'done' && !small ? [s.place[0]-4, s.place[1]-4, s.lh*8, s.lh*2+8] : s.win.map(v => v*K), bx = Math.max(w, 44), by = Math.max(h, 44); Object.assign(s.button.style, {transform:px(x+w/2-bx/2, y+h/2-by/2), width:bx+'px', height:by+'px'}); }
// where the rows are, read from the real screen
function measure() { const keep = app.style.transform; app.style.transform = 'none'; const pin = $('.pin').getBoundingClientRect(), a = app.getBoundingClientRect(), pipe = S[0].row.querySelector('.pipe').getBoundingClientRect(), r0 = S[0].row.getBoundingClientRect().top-a.top, r4 = S[4].row.getBoundingClientRect().bottom-a.top, Z = clamp((H/2-a.top+pin.top)/((r0+r4)/2), 1, small ? 1.45 : 3);   // the rows lie in the middle and the frame's upper edge is where it stays
  spots = {Z, top:r0, mid:(r0+r4)/2, x:a.left-pin.left, y:a.top-pin.top, h:a.height, fs:parseFloat(getComputedStyle(list).fontSize), pipe:pipe.left+pipe.width/2-a.left, root:$('.side .sel').getBoundingClientRect().bottom-a.top,
    rows:S.map(s => { const r = s.row.getBoundingClientRect(), css = getComputedStyle(s.row), t = [...s.row.querySelectorAll('.st')].find(e => e.offsetWidth).getBoundingClientRect(); return {m:(r.top+r.bottom)/2-a.top, name:s.tag.querySelector('.n').offsetWidth/parseFloat(getComputedStyle(list).fontSize), b:r.bottom-a.top, sx:t.left-a.left, sy:r.top-a.top+(r.height-parseFloat(css.lineHeight))/2, size:parseFloat(css.fontSize)}; })};
  app.style.transform = keep; }
function colours() { const c = getComputedStyle(document.body); col = Object.fromEntries(['ink', 'leaf', 'ask', 'ground', 'quiet'].map(n => [n, c.getPropertyValue('--'+n).trim()])); }

// ---- drawing
const age = s => s.state === 'done' && now > s.doneAt ? (now-s.doneAt)/LEAF : 0, g = {set fillStyle(c) { sheet.fillStyle = c; }, fillRect(x, y, w, h) { sheet.fillRect(x, y, w, h); }, clear() { sheet.clear(); }, put() { sheet.put(); }};
// a window hangs with its stem
const sink = s => { const [x, y] = s.line[80], [a, b] = Grow.bent(s, x, y); return [Math.round(X(a)-X(x))+(s.shake || 0), Math.round(Y(b)-Y(y))]; }, hung = (s, [x, y, w, h]) => { const [a, b] = sink(s), r = [x+a, y+b, w, h]; r.tip = s.tip[0]+a; return r; };
// the window's frame is a shoot too: it leaves the stem's tip both ways and closes at the top, and goes back the same way
function frameOf([x, y, w, h], tip, u, c) { if (u <= 0) return; g.fillStyle = c; const b = y+h, side = (dir, wide) => { let left = Math.round(u*(wide+h+w/2+1)); const take = n => { const t = Math.min(left, n); left -= t; return t; }; let n = take(wide); g.fillRect(dir > 0 ? tip : tip-n, b, n+1, 1); if (!left) return; const ex = tip+dir*wide; n = take(h); g.fillRect(ex, b-n, 1, n); if (!left) return; n = take(Math.ceil(w/2)+1+Math.abs(tip-x-w/2)); g.fillRect(dir > 0 ? Math.max(x+Math.round(w/2), ex-n) : ex, y, dir > 0 ? Math.min(n, ex-x-Math.round(w/2))+1 : Math.min(n, Math.round(w/2)), 1); };
  side(-1, tip-x); side(1, x+w-tip); }
const rowsOf = s => { let n = s.wrote*s.sum; const o = []; for (const b of s.ink) { const l = Math.min(b[2], Math.floor(n)); if (n <= 0) break; if (l > 0) o.push([b[0], b[1], l, b[3], b[4]]); n -= b[2]+1; } return o; };
// an open window with the keyboard on it has a double frame
const ring = (s, [x, y, w, h], u, tip, c) => { if (s.button.matches(':focus-visible')) frameOf([x+1, y+1, w-2, h-2], tip, u, c); };
// A cut gem at the calling branch. The bar below it counts down.
function gem(x, y, left) {
  const radius = Math.max(6, Math.round(Math.min(W/25, 18)/K));
  for (let j = -radius; j <= radius; j++) {
    const d = radius-Math.abs(j);
    g.fillStyle = '#332040';
    g.fillRect(x-d-1, y+j, 2*d+3, 1);
    g.fillStyle = j < 0 ? '#fff4af' : '#ffb045';
    g.fillRect(x-d, y+j, d+1, 1);
    g.fillStyle = j < 0 ? '#ffbf52' : '#f46a46';
    g.fillRect(x+1, y+j, d, 1);
  }
  g.fillStyle = '#ffffff';
  g.fillRect(x-3, y-2, 5, 1);
  g.fillRect(x-1, y-4, 1, 5);
  if (left === undefined) return;
  g.fillStyle = col.ground;
  g.fillRect(x-radius-2, y+radius+2, radius*2+4, 4);
  g.fillStyle = left < .25 ? '#ff685e' : '#ffe58e';
  g.fillRect(x-radius-1, y+radius+3, Math.ceil((radius*2+2)*left), 2);
}
function windowOf(s) { const back = small && s.un > 0 && age(s) > 0, fold = turn.p > 0 ? clamp(1-turn.p*9) : 1, a = back ? 0 : age(s), big = small || focus === undefined ? 0 : ease(s.un), R = big ? hung(s, s.win.map((v, i) => Math.round(lerp(v, s.big[i], big)))) : hung(s, s.win), tip = R.tip, red = game ? s.left !== undefined : !s.n && wipe > .02, c = red ? col.ask : col.ink, [x, y, w, h] = R, P = s.pad;
  if (red && !big && fold > 0 && (game || state === 'ask')) {
    gem(tip, y+h-Math.round(28/K), s.left);
    return;
  }
  if (game) {
    if (s.open > 0 && fold > 0) game.bud(g, s, tip, y+h, col);
    return;
  }
  if (red && !big && !fold) return;
  if (a >= .42 || a && big) { if (big) { g.fillStyle = col.ground; if (big > .5) g.fillRect(...R); frameOf(R, tip, big*fold, c); ring(s, R, big, tip, c); } return; } if (s.open <= 0) return; if (!a && s.open >= 1 && (!back || s.un > .5)) { g.fillStyle = col.ground; g.fillRect(x, y, w, h); }
  frameOf(R, tip, a ? 1-ease((a-.08)/.3) : (back ? s.un : out(s.open))*fold*(s.left ?? 1), c); if (s.open < 1 || back && s.un < 1 || fold < 1) return;
  if (!big && (hover === s.n || small && focus === s.n)) frameOf([x+1, y+1, w-2, h-2], tip, a ? 0 : 1, c);
  if (big) ring(s, R, big, tip, c); if (big === 1 && s.panel.dataset.in) return;                                                                                        // the question stands here, in real letters
  const bars = rowsOf(s), end = bars.at(-1), low = end ? end[1]+end[3] : 0, room = h-2*P, want = Math.max(0, low-room); s.roll = want;
  if (s.n === 4 && !a) { g.fillStyle = col.quiet; for (const b of s.ink) g.fillRect(x+P+b[0]+1, y+P+b[1]+1, 1, 1); }
  for (const b of bars) { const t = b[1]-want; if (t < 0 || a && a > lift(b[1]-want, room)) continue; g.fillStyle = red ? col.ask : col[b[4]]; g.fillRect(x+P+b[0], y+P+t, b[2], b[3]); }
  if (!a && end && s.n !== 4 && s.n !== 2) { g.fillStyle = c; if (s.state === 'work' || now%1 < .5) g.fillRect(x+P+Math.min(end[0]+end[2]+1, w-2*P-2), y+P+end[1]-want-1, 2, 4); }
}
// a line leaves the window, the upper ones first
const lift = (y, room) => .1+.24*clamp(y/room);
function sources(s) { const [x, y, w, h] = hung(s, s.win), P = s.pad, room = h-2*P, bars = rowsOf(s).map(b => [b[0], b[1]-s.roll, b[2], b[3], b[4]]).filter(b => b[1] >= 0), r = rnd(40+s.n), all = bars.reduce((n, b) => n+b[2], 0);
  s.from = s.leaves.map(() => { let n = r()*all, b = bars[0] || [0, 0, 1, 1, 'ink']; for (const q of bars) { if (n < q[2]) { b = q; break; } n -= q[2]; } return [x+P+b[0]+n%b[2], y+P+b[1], lift(b[1], room)+r()*.12, r()*2-1, col[b[4]]]; }); }
function draw() { if (turn.p > 0) return bend(); const top = Math.max(0, Y(830)), high = Y(0)+4-top, h = Math.round(high*wipe), y = state === 'ask' ? top : top+high-h; S[0].red = h > 0 ? [Math.round(y), Math.round(y+h)] : undefined; if (game) for (const s of S) s.red = s.left === undefined ? undefined : [0, sheet.H]; g.clear();
  const view = {x:X(0), y:Y(0), sx:sc*wide/K, sy:sc/K, now, ink:'#19132e', green:col.leaf, ask:col.ask, wind:calm ? 0 : 1}; for (const part of ['leaves', 'wood']) for (const n of [4, 1, 3, 2, 0]) Grow.paint(sheet, S[n], view, part);
  g.fillStyle = view.ink; root(g, X(0), Y(0), sc/K); for (const s of [...S].sort((a, b) => a.un-b.un)) windowOf(s); if (game) game.over(g, col); g.put(); }

const thick = (l, j) => l[2]*(j < 9 ? 1.45-j*.05 : 1), leafLong = len => Math.max(4, len*sc/K*1.25);
const between = (p, v) => { const j = Math.min(p.length-2, Math.floor(v)), a = p[j], b = p[j+1]; return [lerp(a[0], b[0], v-j), lerp(a[1], b[1], v-j)]; };
// ---- the turn. p: the tree lies down into large rows. q: mallee's screen opens round them and draws back
// A stem ends as a line at the height of its row's name, joined to the root by the row's own pipe
// y: on the drawing, which stands `over` higher than mallee's screen once a first page taller than the phone has gone
function parts() { const {p, q} = turn, far = soft(q/.52); return {lie:ease((p-.05)/.82), row:ease((p-.16)/.78), root:ease(p/.74), twig:1-ease(p/.46), z:lerp(spots.Z, 1, far), y:over+lerp(H/2-spots.mid*spots.Z, spots.y, far), gap:soft((p-.58)/.11), shown:soft((q-.28)/.07)}; }
function lies(i, x, y, u, P) { const R = spots.rows[i], a = P.lie*Math.PI/2, c = Math.cos(a), s = Math.sin(a), hx = x*sc*lerp(wide, 1, P.root), hy = -y*sc, x0 = spots.x+spots.pipe*P.z, y0 = P.y+spots.root*P.z, down = (R.m-spots.root)*P.z, d = u*(down+(W-(small ? 20 : 72)-x0));
  return [lerp(lerp(rx, x0, P.root)+hx*c-hy*s, x0+Math.max(0, d-down), P.row), lerp(lerp(ry, y0, P.root)+hx*s+hy*c, y0+Math.min(d, down), P.row)]; }
function bend() { const g = sheet, {p, q} = turn, P = parts(), f = sc/K, a = P.lie*Math.PI/2, c = Math.cos(a), sn = Math.sin(a), ink = col.ink; if (P.shown === 1) return; g.clear();
  for (const i of [1, 2, 3, 4, 0]) { const s = S[i], red = !i && wipe > .5, E = s.line[80], up = s.g.sag*(1-soft(p/.2)), place = v => lies(i, ...Grow.bent(s, ...between(s.line, Math.min(v, 80)), up), v/80, P), tip = place(80), thin = small ? 4 : 6, R = spots.rows[i], x0 = spots.x+spots.pipe*P.z, down = (R.m-spots.root)*P.z, sign = 80*(down+spots.x+R.sx*P.z-x0)/(down+W-(small ? 20 : 72)-x0);
    // the line makes room for the row's sign and name, which stand at its own height
    const g0 = spots.x+(R.sx-.7*R.size)*P.z, g1 = lerp(g0, spots.x+(R.sx+(R.name+.5)*R.size)*P.z, P.gap), clear = p => p[0] < g0 || p[0] > g1;
    const twig = (x, y) => { const dx = (x-E[0])*sc*wide*P.twig, dy = (E[1]-y)*sc*P.twig; return [tip[0]+dx*c-dy*sn, tip[1]+dx*sn+dy*c]; };
    // the leaves run down their stem and gather where the row has its sign
    if (p < .9) { g.fillStyle = red ? col.ask : col.leaf; const to = small ? 5 : 8, near = u => to*(1-.75*u), some = lerp(1, .06, ease(p/.5))*clamp((.9-p)*6); for (const [x, y, lean, len, z, k] of s.leaves) if (z < some*s.at[Math.round(k*s.ends.length)]) { const u = ease((p-.14-z*.6)/.5), a = twig(x, y), b = place(lerp(80, sign, u)); leaf(g, lerp(a[0], b[0]+lerp(0, R.size*P.z*.3, u)+Math.cos(z*997)*(z*97%1)*near(u), Math.min(1, u*4))/K, lerp(a[1], b[1]+Math.sin(z*997)*(z*97%1)*near(u), Math.min(1, u*4))/K, lean, leafLong(len)*lerp(1, .3, u)); } }
    g.fillStyle = red ? col.ask : ink; if (P.twig > .01) for (const [i2, t] of s.twigs.entries()) if (s.need[i2]) for (let j = 0; j <= 60; j++) { const [x, y] = bez(t.p, j/60), a = twig(x, y); dot(g, a[0]/K, a[1]/K, lerp(t.w0, t.w1, j/60)*f*Math.min(1, P.twig*2)); }
    let was; for (let j = 0; j <= 80*clamp(s.grown/.42); j++) { const [x, y] = place(j), w = lerp(thick(s.line[j], j)*sc, thin, P.row)/K; if (was) { const n = Math.max(1, Math.ceil(Math.hypot(x-was[0], y-was[1])/K)); for (let e = 1; e <= n; e++) { const o = [lerp(was[0], x, e/n), lerp(was[1], y, e/n)]; if (clear(o)) dot(g, o[0]/K, o[1]/K, w); } } was = [x, y]; }
  }
  const k = 1-ease((p-.1)/.6); if (k > 0) { g.fillStyle = col.ink; root(g, lerp(rx, spots.x+spots.pipe*P.z, P.root)/K, lerp(ry, P.y+spots.root*P.z, P.root)/K, f*k); }
  if (p < .11) for (const s of S) windowOf(s); g.put(); }

// how much of a name is seen: it comes with its window, and goes while an open window lies there; on a phone it comes with mallee's screen
const seen = s => { const open = S.filter(s => s.un > .02), [x, y] = s.place, f = spots.fs/13; if (small || open.some(o => o === s || x+150*f > o.big[0]*K && x-20 < (o.big[0]+o.big[2])*K && y+48*f > o.big[1]*K && y < (o.big[1]+o.big[3])*K+(o.n ? 0 : 30))) return 0; return clamp(s.open*2); };
function scrolled() { let y = Math.max(0, scrollY); /* an iPhone goes below 0 when pulled down at the top */ if (game && y > over+(dead || H*.3)) stop(); if (calm) y = y > H/2 ? Math.max(y, over+2.2*H) : 0; turn = {p:clamp((y-over-dead)/(H-dead)), q:clamp((y-over-H)/H), y}; const {p, q} = turn, P = parts(), T = spots, lift = px(0, -Math.min(y, over));
  S.forEach((s, i) => { const R = T.rows[i], [x, y, k] = p < .5 ? [...s.place, 1] : [T.x+(R.sx-.18*R.size)*P.z, P.y+R.sy*P.z, R.size*P.z/T.fs]; s.tag.style.transform = `translate(${x}px,${y}px) scale(${k})`; s.shown = s.hung = hangs = undefined; if (p) s.tag.style.translate = ''; s.tag.style.opacity = p < .5 ? clamp(1-p*9)*seen(s) : soft((p-.65)/.12); s.tag.lastElementChild.style.display = p < .5 ? '' : 'none'; });
  // the lines go, the frame comes, the names stay; each name is there once, first the diagram's, then mallee's own
  const swapped = P.shown === 1; list.style.visibility = swapped ? 'hidden' : ''; list.style.setProperty('--lit', 100*soft((P.shown-.42)/.1)+'%'); app.classList.toggle('early', !swapped); stage.style.zIndex = q > 0 ? 4 : ''; cv.style.opacity = 1-soft((q-.14)/.16); cv.style.visibility = swapped ? 'hidden' : '';
  sky.style.opacity = 1-soft(p/.65);
  sky.style.transform = cv.style.transform = stage.style.transform = lift; cv.style.zIndex = p > 0 ? 4 : '';
  words.style.transform = small && !over ? '' : px(0, Math.max(0, y-over)); words.style.opacity = shop.style.opacity = clamp(1-p*7); words.style.visibility = p > .15 ? 'hidden' : ''; ask.style.opacity = p ? clamp(1-p*9) : ''; ask.style.display = p > .11 ? 'none' : '';
  app.style.transform = q < 1 ? `translate(0,${P.y-over-T.y}px) scale(${P.z})` : 'none'; app.style.visibility = P.shown ? '' : 'hidden'; app.style.opacity = P.shown; app.style.clipPath = q < 1 ? `inset(${(edgeOf(P)-P.y)/P.z}px 0 0 0)` : '';
  app.parentElement.classList.toggle('ready', q === 1); pause.classList.toggle('up', q === 1); pause.style.visibility = y > leaves || q > 0 && (small || q < 1) || p > 0 && small && over > 0 ? 'hidden' : ''; stage.classList.toggle('off', p > 0); if (p && focus !== undefined) focus = undefined; ride(P); if (paused && !p) tags(); draw(); }

// ---- the koala: round.js knows how it goes, this page only says where
const wood = n => S[n].line.map(([x, y]) => { const [a, b] = Grow.bent(S[n], x, y); return [X(a), Y(b)]; }), sideOf = n => n > 2 ? 1 : -1, thickOf = () => Math.max(2, Math.round(12*sc/K));
// where it belongs when nothing else is said: with the question, else at the root; asleep there before the question and when all is done
const allDone = () => S.every(s => s.state === 'done'), settle = () => { if (game) game.place(); else if (focus !== undefined) round.place(focus, UP); else if (state === 'ask') round.place(0, UP); else round.place(); };
// mallee's upper edge comes up under the koala and carries it to the top
const edgeOf = P => lerp(P.y+spots.top*P.z, P.y, soft((turn.q-.26)/.36));
function ride(P) { const {p, q} = turn, T = spots; if (!p) { if (seat) { seat = undefined; settle(); } return it.paint(); }
  if (!seat) { let best = [1e9, 0, 3]; if (it.mode !== 'sleep') for (const s of S) s.line.forEach((l, j) => { const d = Math.hypot(X(l[0])-it.pos.x, Y(l[1])-it.pos.y); if (d < best[0]) best = [d, s.n, j]; }); seat = {n:best[1], j:Math.max(3, best[2])}; round.place(seat.n, seat.j); it.drop(); it.held = undefined; it.onStem = false; it.lean = [0, 0]; it.tilt = ''; it.curled = false; it.still('sit'); it.rest('sit'); }
  const x0 = T.x+T.pipe*T.Z, u = lerp(seat.j/80, (W*(small ? .8 : .62)-x0)/(W-(small ? 20 : 72)-x0), soft(p/.92)), [x, y] = lies(seat.n, ...between(S[seat.n].line, u*80), u, P);
  it.pos = {x:x/K, y:lerp(y, edgeOf(P), soft((q-.24)/.12))/K, space:'world'}; it.paint(); if (q < .6) waved = false; if (q === 1 && !waved && !calm) { waved = true; it.do('wave', {now:true, times:2}).then(ok => ok && it.do('sit')).then(ok => ok && it.rest('sit')); } }

// ---- the same five agents in mallee's own screen: their signs and words go with the tree's
const rows = S.map(s => [...app.querySelectorAll('.r')].filter(r => r.querySelector('.st') && !r.closest('.card,.slot') && r.textContent.includes(s.name)));
function mark(s) { if (s.place) box(s); const t = s.state, sign = {work:'●', ask:'◆', done:'✓'}[t]; s.sign.textContent = sign; s.sign.className = 'st'; s.who.textContent = t === 'done' ? s.reply || ENDS[s.n] : s.agent; s.tag.classList.toggle('asks', t === 'ask');
  if (s.n) for (const r of rows[s.n]) { const i = r.querySelector('.st'); i.textContent = sign; i.className = t === 'done' ? 'st ok' : 'st dot'; if (r.closest('.agents')) r.nextElementSibling.innerHTML = `&nbsp; &nbsp; ${t === 'done' ? 'replied' : 'working'}`; }
  const n = t => S.filter(s => s.state === t).length, some = (t, w) => n(t) ? [`${n(t)} ${w}`] : []; $('#count').innerHTML = [...(n('ask') ? ['<span class="dia">1 asks</span>'] : []), ...some('work', 'working'), ...(n('ask') ? [] : some('done', 'done'))].join(' · ');
  s.button.setAttribute('aria-label', `${s.name}, ${s.agent}, ${{work:'working', ask:'asks: rm -rf build. Run this command?', done:'done. '+(s.reply || ENDS[s.n])}[t]}`); }

// what a window says when one looks into it: the last steps, the one it is at, the result
function tell(s) { const all = STEPS[s.n].filter(t => !(s.no && /rm -rf|run build/.test(t))), n = Math.min(all.length, 1+Math.floor(s.wrote*all.length)), done = s.state === 'done', o = all.slice(0, n).map((t, i) => done || i < n-1 ? t : t.replace(/^Read/, 'Reading').replace(/^Edited/, 'Editing').replace(/^Ran/, 'Running'));
  const text = [s.sign.textContent, ...o, done && (s.reply || ENDS[s.n])].join('|'); if (text === s.told) return; s.told = text; s.panel.replaceChildren(...[s.name, ...o, done ? s.reply || ENDS[s.n] : ''].filter(Boolean).map((t, i, l) => { const p = document.createElement('p'), last = i === l.length-1; if (!i) { const q = document.createElement('i'); q.textContent = s.sign.textContent; p.append(q); } p.append(t); p.className = !i ? 'h' : last ? 'now' : ''; return p; })); }
const wants = s => !game && !turn.p && (focus === s.n || focus === undefined && !s.n && state === 'ask');
function tags() { if (turn.p) { ask.classList.remove('in'); return; } for (const s of S) { const asksHere = !s.n && state === 'ask', o = seen(s), on = !small && s.un >= 1 && wants(s); if (s.shown !== o) s.tag.style.opacity = s.shown = o; if (s.un > 0) tell(s); s.panel.classList.toggle('in', on && !asksHere); s.panel.dataset.in = on ? 1 : ''; s.button.setAttribute('aria-expanded', !small && focus === s.n && wants(s)); }
  const [dx, dy] = sink(S[0]), at = small ? px(...S[0].place) : px((S[0].big[0]+dx)*K+34, (S[0].big[1]+dy)*K+13); if (at+dx+dy !== hangs) { hangs = at+dx+dy; ask.style.transform = at; }
  for (const s of S) { const [x, y] = sink(s), to = `${x*K}px ${y*K}px`, tag = small ? '' : to; if (s.hung !== to+tag) { s.hung = to+tag; s.button.style.translate = to; s.tag.style.translate = tag; } }   // a name and what can be clicked hang with their stem
  ask.classList.toggle('in', focus === 0 && !small && state === 'ask' && S[0].un >= 1 && wants(S[0])); }

// ---- to a branch and back. The windows only know where they want to be, so a new click turns a running move round
function visit(n) { if (game) return game.toward(n); if (turn.p || n !== undefined && S[n].open < 1) return; led = true; focus = n; if (n !== undefined) $('#live').textContent = `${S[n].button.getAttribute('aria-label')}`;
  if (calm || paused) { for (const s of S) s.un = wants(s) ? 1 : 0; settle(); tags(); draw(); return; }
  if (n !== undefined) { rested = false; round.visit(n, UP); } else if (state === 'ask') round.visit(0, UP); else if (!allDone()) round.home(); }

// ---- time
function turnTo(s) { state = s; document.body.dataset.s = s; $('#live').textContent = {ask:'clean-build asks: rm -rf build. Run this command?', work:'', done:'clean-build is done.'}[s]; }
function finish(s) { s.state = 'done'; s.wrote = 1; s.writes = false; s.doneAt = Infinity; mark(s); if (!s.n) { turnTo('done'); $('#reply2').textContent = s.no ? 'Nothing was deleted. The build folder stays as it is.' : 'The build folder is clean, and the build passes.'; if (again) { again = false; $('#once').focus({preventScroll:true}); } } if (calm) { s.doneAt = now-LEAF*2; Grow.full(s); } }
// the lines leave the window. While one looks at it, they wait until it closes
let flew = -9; function flies(s) { s.doneAt = flew = now; sources(s); Grow.fly(s, s.from); }
function asks() { const s = S[0]; if (s.state === 'done') { s.goal = 0; Grow.ready(s, 0); Grow.full(s, 0); s.wrote = STOP; s.doneAt = Infinity; }   /* asked again: its crown is work still to do */ s.state = 'ask'; s.waits = true; s.writes = false; s.go = 0; s.quick = 0; s.no = false; s.reply = undefined; asked = now; rested = false; choices.forEach(b => b.classList.remove('on')); ask.classList.remove('sent'); turnTo('ask'); mark(s); if (calm) { Grow.full(s, 0); wipe = 1; } else if (!turn.p && !focus) round.ask(0, UP); }
function answer(n) { const s = S[0]; if (state !== 'ask' || ask.classList.contains('sent') || !turn.p && s.un < 1) return; ask.classList.add('sent'); choices[n].classList.add('on'); s.no = n === 3; s.reply = s.no ? 'Nothing was deleted.' : ENDS[0]; s.go = now+(turn.p ? 0 : .4); if (calm) { s.waits = false; wipe = 0; finish(s); for (const o of S) o.un = wants(o) ? 1 : 0; settle(); if (turn.p) { seat = undefined; } scrolled(); tags(); draw(); } }
// a turn of writing: half a second or so, then the next one
function writes(s, dt) { if (!s.writes) return; s.wrote = Math.min(1, s.wrote+dt/WORK[s.n]*(s.quick || 1)); if (now > s.beat) { s.writes = false; s.rest = now; } }
function step(dt) { now += dt; if (game) { if (!turn.p) { game.step(dt); round.follow(); } for (const s of S) Grow.tick(s, dt); tags(); return true; } let live = false;
  for (const s of S) { if (Grow.tick(s, dt)) live = true; if (s.grown === 1 && s.open < 1) { s.open = clamp(s.open+dt/OPEN); live = true; }
    if (s.state === 'done') { if (s.doneAt === Infinity && focus !== s.n && !s.un && now-flew > 1.3) flies(s); if (age(s) < 1) live = true; continue; } live = true; if (s.open < 1 || s.state === 'ask') continue;
    writes(s, dt); if (!s.n && !s.quick && s.wrote >= STOP) asks(); else if (s.wrote >= 1) finish(s); }
  const busy = S.filter(s => s.writes).length, free = S.filter(s => s.open >= 1 && s.state === 'work' && !s.writes && now-s.rest > .12).sort((a, b) => (b.quick || 0)-(a.quick || 0) || (b.n%4 === 0)-(a.n%4 === 0) || a.rest-b.rest);
  if (busy < 2 && free[0]) { const s = free[0]; s.writes = true; s.beat = now+.45+s.r()*.6; }
  const s = S[0]; if (s.go && now >= s.go) { s.go = 0; s.state = 'work'; s.waits = false; s.quick = 1; s.rest = 0; turnTo('work'); mark(s); if (!turn.p) round.answered(focus === 0); else it.do('pleased', {now:true, times:1}).then(ok => ok && it.do('sit')).then(ok => ok && it.rest('sit')); }
  const t = state === 'ask' ? 1 : 0; if (wipe !== t) wipe = clamp(wipe+Math.sign(t-wipe)*dt/.5); for (const s of S) { const t = wants(s) ? 1 : 0; if (s.un !== t) { s.un = clamp(s.un+Math.sign(t-s.un)*dt/.45); live = true; } }
  if (!rested && focus === undefined && !turn.p && S.every(s => s.state === 'done' && age(s) > .8)) { rested = true; round.rest(); }
  if (!turn.p) round.follow(); tags(); return live; }
// while only the wind moves, thirty pictures a second are enough
function frame(t) { if (calm && !game) return; requestAnimationFrame(frame); const dt = Math.min(.05, (t-last)/1000); last = t; if (document.hidden || paused) return; if ((step(dt) || t-drawn > 30) && turn.q < 1) { drawn = t; draw(); } }

// ---- the game (game.js) takes the same tree. It comes once the page stands; afterwards the page stands where its story was
let coming; const play = $('#play'), quit = $('#stop'), sign = (s, c) => { s.sign.textContent = c; s.sign.className = 'st'; s.who.textContent = s.agent; s.tag.classList.toggle('asks', c === '◆'); };
const go = () => { if (paused) pause.click(); };
const load = () => coming ||= new Promise((ok, no) => document.head.append(Object.assign(document.createElement('script'), {src:play.dataset.src, onload:ok, onerror:() => { coming = undefined; no(); }})));
addEventListener('load', () => setTimeout(() => load().catch(() => {}), 300));
async function start() { if (game) return; if (scrollY) { scrollTo({top:0, behavior:'instant'}); scrolled(); }   /* on a small phone Play lies below the tree */ await load(); if (game || turn.p) return; go();
  focus = undefined; wipe = 0; S.forEach(s => { s.un = 0; s.from = undefined; }); game = Game({S, it, round, calm, X, Y, win:s => hung(s, s.win), up:() => UP, low:() => ry+26-Math.min(turn.y, over), paused:() => paused || !!turn.p, tag:sign, box, go, stop}); tags(); if (calm) requestAnimationFrame(t => { last = t; frame(t); }); }
function stop() { if (!game) return; go(); game.close(); game = undefined; rested = false;
  for (const s of S) { s.left = s.lost = s.red = undefined; s.waits = s.writes = false; s.open = 1; s.wrote = 1; s.state = 'done'; s.doneAt = now-LEAF*2; Grow.full(s); mark(s); } if (S[0].reply === undefined) { asks(); Grow.full(S[0]); } else if (state !== 'done') { finish(S[0]); S[0].doneAt = now-LEAF*2; }   /* who has answered isn't asked again */
  if (calm || paused) { wipe = S[0].un = state === 'ask' ? 1 : 0; if (!turn.p) settle(); scrolled(); tags(); draw(); } }
play.onclick = e => {
  e.stopPropagation();
  if (game) return game.again();
  start().catch(() => {
    play.textContent = 'Retry';
    $('#live').textContent = 'Game unavailable. Press Retry to load it again.';
  });
};
quit.onclick = e => { e.stopPropagation(); const kept = quit === document.activeElement; stop(); if (kept) play.focus({preventScroll:true}); };

// ---- hands
choices.forEach((b, i) => { b.onclick = () => answer(i); });
const card = $('#card'), opts = [...card.querySelectorAll('.opt')]; let picked = -1;
function pick(n) { picked = n; opts.forEach((o, i) => o.setAttribute('aria-pressed', i === n)); $('#hint').textContent = n < 0 ? 'Tab or click to answer' : '↑↓ or number · Esc message box'; }
function send() { if (picked < 0) return; again = true; answer(picked); pick(-1); }
opts.forEach((o, i) => { o.tabIndex = -1; o.onclick = () => { if (picked === i) return send(); card.focus({preventScroll:true}); pick(i); }; });
card.onkeydown = e => { const k = e.key; if (k === 'Enter') send(); else if (k === 'ArrowDown') pick(Math.min(picked+1, 3)); else if (k === 'ArrowUp') pick(Math.max(picked-1, 0)); else if (/^[1-4]$/.test(k)) pick(k-1); else if (k === 'Escape') { pick(-1); card.blur(); } else return; e.preventDefault(); };
$('#once').onclick = () => { asks(); card.focus({preventScroll:true}); };
addEventListener('keydown', e => { if (!game && focus === 0 && !turn.p && /^[1-4]$/.test(e.key) && !e.metaKey && !e.ctrlKey && !e.altKey) answer(e.key-1); });
$('#copy').onclick = async e => {
  const button = e.currentTarget, cmd = $('#cmd');
  try {
    await navigator.clipboard.writeText(cmd.textContent);
    button.textContent = 'Copied';
  } catch {
    getSelection().selectAllChildren(cmd);
    $('#live').textContent = 'Copy unavailable. The install command is selected for manual copying.';
    return;
  }
  setTimeout(() => { button.textContent = 'Copy'; }, 1500);
};
pause.onclick = () => { paused = !paused; pause.setAttribute('aria-pressed', paused); document.dispatchEvent(new CustomEvent('mallee:pause', {detail:{on:paused}})); };
// Safari on an iPhone zooms and jumps at two quick taps, whatever touch-action says. So a short tap that stayed in its place is kept from it and handed on as a click; pinching, scrolling, a long press and links stay Safari's
let tap; addEventListener('touchstart', e => { const t = e.touches[0]; tap = e.touches.length > 1 || e.target.closest?.('a') ? undefined : {x:t.clientX, y:t.clientY, at:e.timeStamp}; }, {passive:true});
document.addEventListener('touchend', e => { const t = e.changedTouches[0], still = tap && Math.hypot(t.clientX-tap.x, t.clientY-tap.y) < 10; if (!tap || !e.cancelable || e.timeStamp-tap.at > 500) return; e.preventDefault(); if (still) e.target.dispatchEvent(new MouseEvent('click', {bubbles:true, cancelable:true, detail:1, clientX:t.clientX, clientY:t.clientY})); }, {passive:false});
// a stem can be taken anywhere but near the root, where they lie together: the nearest one within 22 px
function hit(x, y) { y += Math.min(turn.y, over); let m = [22]; for (const s of S) { if (s.open < 1) continue; const [a, b] = s.place; if (x > a-20 && x < a+130 && y > b-4 && y < b+(small ? 24 : 42) && !small) return s.n; for (const l of s.line) if (l[1]*sc > (small ? 60 : 110)) { const d = Math.hypot(X(l[0])*K-x, Y(l[1])*K-y); if (d < m[0]) m = [d, s.n]; } } return m[1]; }
addEventListener('click', e => { if (game || turn.p || it.el.contains(e.target) || e.target.closest('a,button,#ask,.look.in,.install,h1')) return; const n = hit(e.clientX, e.clientY); if (n !== undefined || focus !== undefined) visit(n); });
addEventListener('pointermove', e => { if (e.pointerType === 'touch') return; if (game || turn.p) { hover = undefined; document.documentElement.style.cursor = ''; return; } const b = e.target.closest?.('.win'), n = e.target.closest?.('a,#ask,.look.in') ? undefined : b ? S.findIndex(s => s.button === b) : hit(e.clientX, e.clientY); if (n === hover) return; hover = n; if (n !== undefined && !calm && S[n].open >= 1 && !S[n].g.runs.length) Grow.send(S[n], 0, 0);   /* the stem answers */ document.documentElement.style.cursor = n === undefined ? '' : 'pointer'; draw(); }, {passive:true});
addEventListener('keydown', e => { if (turn.p) return; const b = S.findIndex(s => s.button === document.activeElement), at = focus ?? (b < 0 ? undefined : b); if (e.key === 'Escape' && focus !== undefined) visit(); else if (/^Arrow(Left|Right)$/.test(e.key) && at !== undefined && !e.metaKey && !e.altKey) { const n = (at+(e.key === 'ArrowLeft' ? 4 : 1))%5; visit(n); S[n].button.focus({preventScroll:true}); e.preventDefault(); } });
matchMedia('(prefers-color-scheme:dark)').addEventListener('change', () => { colours(); draw(); });
addEventListener('scroll', scrolled, {passive:true});
addEventListener('resize', () => { if (small && W === document.documentElement.clientWidth && Math.abs(H-innerHeight) < 140) return; size(); if (!turn.p) settle(); scrolled(); game?.tell(); });

S.forEach(s => { s.panel = extra('div', 'look'); s.button = extra('button', 'win'); s.button.type = 'button'; s.panel.id = 'look'+s.n; s.button.setAttribute('aria-describedby', s.panel.id); s.panel.innerHTML = '<p>x</p>'.repeat(7); s.button.onclick = e => { e.stopPropagation(); if (!game || !e.detail) visit(s.n); }; mark(s); });
// it may come late, when the still tree already stands
$('.still')?.closest('picture').remove(); document.documentElement.classList.add('js'); document.body.dataset.s = calm ? 'ask' : 'work';
colours(); size();
it = new Koala({k:K, fps:10, place:() => ({x:X(0), y:Y(18)}), route:() => [], screen:(x, y) => [x*K, y*K-Math.min(turn.y, over)-Math.max(0, turn.y-leaves)]}); it.el.id = 'koala'; it.el.style.zIndex = 5; document.body.append(it.el);
round = Round({it, line:wood, root:() => ({x:X(0), y:Y(18)}), thick:thickOf, face:sideOf});
// Start on the playable tree, with one agent calling.
now = 100;
for (const s of S) {
  s.open = 1;
  if (s.n) { finish(s); s.doneAt = now-LEAF*2; } else s.wrote = STOP;
  Grow.full(s);
}
asks(); wipe = S[0].un = 1; settle();
if (!calm) requestAnimationFrame(t => { last = t; frame(t); });
scrolled(); tags(); document.fonts.ready.then(() => { size(); if (!turn.p) settle(); scrolled(); tags(); });
document.documentElement.classList.add('run');
it.hit.addEventListener('click', e => { if (turn.p) return; e.stopImmediatePropagation(); start().catch(() => {}); }, true);
window.hero = {draw, get game() { return game; }, S, get state() { return state; }, get now() { return now; }, get koala() { return it.mode; }, tip:() => { const s = S[0], [, d] = sink(s); return [s.tip[0], s.tip[1]+d]; }};
})();
