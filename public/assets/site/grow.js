// Real growth for the mallee: from the root to the tip, thick before thin, slow start and soft end; wind in the leaves; a stem that waits hangs a little.
// No clock of its own: you call tick with your dt, so your Pause stops it. All of it is drawn anew from numbers each time, so the view may move and come nearer.
//
//   S.forEach((s, n) => Grow.ready(s, n));            once, on Tree.shape()
//   s.goal = 3                                         so many tips it may have (0 .. s.ends.length): raise it when a step ends, the twigs come out by themselves
//   Grow.send(s, j, 2)                                 a step ends: from point j of its stem (0 .. 80, where its screen hangs) a swelling runs up, and 2 tips open when it arrives
//   Grow.fly(s, from)                                  the work is done: the whole crown at once, its leaves come flying. from[i] for s.leaves[i]: [x, y, delay 0 .. .5, bow -1 .. 1, colour]
//                                                      in picture pixels, just as G's sources() makes them. A leaf lands only when its twig is there
//   S.filter(Grow.busy).length < 2                     may the next step end now? So the stems take turns
//   Grow.fit(S, room)                                  the largest view.sx at which the whole crown stands in `room` picture pixels, the root in the middle
//   s.low = 1.8                                        how far it hangs, if not as waits says; undefined: as waits says. The stem in the middle hangs straight down
//   s.waits = true                                     it stops: growth and leaves stand still, it hangs a little. false: it springs up and goes on where it was
//   Grow.tick(s, dt)                                   starts the stem at the first call; true while something but the wind moves
//   Grow.full(s, tips)                                 at once, for reduced motion and after "back"
//   const sheet = Grow.sheet(canvas)                   again after every resize
//   sheet.clear(); for (n of [4, 1, 3, 2, 0]) Grow.paint(sheet, S[n], view); Tree.root(sheet, …); sheet.put();
//   view = {x, y, sx, sy, now, ink, green, ask, wind}  picture pixels: the root's place and one unit of the tree; now: your clock; wind: 0 none .. 1
//   s.red = [from, to]                                 picture rows drawn in ask; undefined for none
//   Grow.bent(s, x, y)                                 where a point of the tree is while it hangs: for the koala's path and what is pinned to the stem
//   Grow.bent(s, x, y, 1)                              where it will be when it hangs fully: for a path the koala starts on now
//   Grow.paint(sheet, s, view, 'leaves' | 'wood')      only the one: first the leaves of all, then the wood, so no line flies over a stem
// It keeps s.grown, s.need and s.at as home.js knows them.
window.Grow = (() => {
const {bez, lerp, leaf} = Tree, clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), soft = t => { t = clamp(t); return t*t*(3-2*t); };
const LONG = [2.1, 1.7, 1.45, 1.9, 2.3];   // seconds a stem takes, each its own
const REST = .35, SPEED = 330, HANG = 28, RUN = 560, LUMP = 42;  // REST: seconds a young point takes to its full thickness; SPEED: units a second of a twig; HANG: units the stem's own end sinks; RUN: units a second of a swelling, LUMP: its length
const path = p => { const at = [0]; for (let j = 1; j < p.length; j++) at.push(at[j-1]+Math.hypot(p[j][0]-p[j-1][0], p[j][1]-p[j-1][1])); return {p, at, long:at.at(-1)}; };
function ready(s, n) { const x = t => s.twigs[s.ends[t].at(-1)].p[3][0], ex = s.line[80][0], N = s.ends.length;
  const order = s.ends.map((_, t) => t).sort((a, b) => Math.abs(x(a)-ex)-Math.abs(x(b)-ex));   // the crown spreads from above the stem outward
  const wood = s.twigs.map(t => path(Array.from({length:41}, (_, j) => [...bez(t.p, j/40), lerp(t.w0, t.w1, j/40)]))), from = [];
  for (const way of s.ends) { let d = 0; for (const w of way) { from[w] = d; d += wood[w].long; } }
  const g = s.g = {n, order, wood, from, ways:s.ends.map(w => w.at(-1)), trunk:path(s.line.map((l, j) => [l[0], l[1], l[2]*(j < 9 ? 1.45-j*.05 : 1)])), t:0, tips:order.map(() => undefined), front:wood.map(() => -1), runs:[], sag:0, v:0, still:0, dirty:true,
    leaves:s.leaves.map(([x, y, lean, len, c, k]) => { const t = Math.round(k*N), e = s.twigs[s.ends[t].at(-1)].p[3]; return {x, y, lean, len, t, far:Math.min(1, Math.hypot((x-e[0])/46, (y-e[1]-6)/24)), odd:c*6.283}; })};
  s.goal ||= 0; s.waits ||= false; s.need = wood.map(() => 0); s.at = order.map(() => 0); s.grown = 0; return g; }
function send(s, j, tips = 2) { s.g.runs.push({d:s.g.trunk.at[Math.round(j)], v:0, tips}); }
const busy = s => !s.waits && (s.g.runs.length > 0 || s.g.tips.some(t => t && !t.done && !(t.open > .25)) || s.g.order.slice(0, s.goal).some(t => !s.g.tips[t]));
// the crown at once: its tips start close together, the leaves are on their way from the first moment
const FLIGHT = 2.1;   // seconds: a delay of 1 in from
const HOLD = .8;       // seconds the lines have to leave the window before the first twig comes: no twig inside a window
function fly(s, from) { s.g.fly = {t0:s.g.t, from}; s.goal = 0; s.g.dirty = true; }
const flown = (g, i) => { const f = g.fly, l = g.leaves[i], tip = g.tips[l.t], way = g.ways[l.t], start = f.t0+f.from[i][2]*FLIGHT, twig = tip ? tip.t0+tip.takes : f.t0+HOLD+g.order.indexOf(l.t)*.03+.3+(g.from[way]+g.wood[way].long)/SPEED; return clamp((g.t-start)/Math.max(.9, twig+l.far*.2-start)); };
function fit(S, room) { const far = Math.max(...S.flatMap(s => s.leaves.map(l => Math.abs(l[0])))); return (room/2-12)/far; }   // 12: a leaf's own length, slanting
const rhythm = (g, u) => { const w = u+.035*Math.sin(u*6.283*(1.5+g.n*.25))*(1-u)*u*4; return soft(w); };
function tick(s, dt) { const g = s.g; let moves = false;
  // it hangs on a soft spring: down slowly, up with a little swing
  const to = s.low ?? (s.waits ? 1 : 0), k = s.waits ? 14 : 60, damp = s.waits ? 7 : 7.5; for (let h = dt; h > 0; h -= .008) { const e = Math.min(h, .008); g.v += (k*(to-g.sag)-damp*g.v)*e; g.sag += g.v*e; }
  if (Math.abs(g.sag-to)+Math.abs(g.v) > .004) moves = g.dirty = true; else { g.sag = to; g.v = 0; }
  g.still = clamp(g.still+(s.waits ? dt : -dt)/.5); if (s.waits) return moves;
  g.t += dt; const long = LONG[g.n], u = clamp(g.t/long);
  if (u < 1 || g.t < long+REST) { g.tall = rhythm(g, u)*g.trunk.long; s.grown = u < 1 ? .42*g.tall/g.trunk.long : 1; moves = g.dirty = true; } else s.grown = 1;
  if (u < 1) return true;
  for (const r of g.runs) { r.v = Math.min(RUN, r.v+RUN*dt/.18); r.d += r.v*dt; moves = g.dirty = true; if (r.d >= g.trunk.long) { r.over = true; s.goal = Math.min(s.ends.length, s.goal+r.tips); } } g.runs = g.runs.filter(r => !r.over);
  for (let r = 0, last = -1; r < Math.min(s.goal, g.order.length); r++) { const t = g.order[r], way = s.ends[t]; let tip = g.tips[t];
    if (!tip) { if (g.t < last+(g.fly ? .03 : .11)) break; let d0 = 0; for (const w of way) { d0 = g.from[w]+s.need[w]*g.wood[w].long; if (s.need[w] < 1) break; } const all = g.from[way.at(-1)]+g.wood[way.at(-1)].long; tip = g.tips[t] = {t0:g.t, d0, all, takes:.3+(all-d0)/SPEED}; }
    last = tip.t0; if (tip.done) continue; moves = g.dirty = true; const a = g.t-tip.t0, d = lerp(tip.d0, tip.all, soft(a/tip.takes)), over = Math.max(0, a-tip.takes);
    for (const w of way) { s.need[w] = over ? 1 : Math.max(s.need[w], clamp((d-g.from[w])/g.wood[w].long)); g.front[w] = Math.max(g.front[w], d+over*240); }
    tip.open = over; s.at[t] = clamp(over/.75); if (over > 1.1) tip.done = true; }
  if (g.fly) { moves = true; if (!s.goal && g.t >= g.fly.t0+HOLD) s.goal = s.ends.length; if (g.leaves.every((_, i) => flown(g, i) === 1)) g.fly = undefined; }
  return moves; }
function full(s, tips = s.ends.length) { const g = s.g; s.goal = tips; g.runs = []; g.fly = undefined; g.t = 99; g.tall = g.trunk.long; s.grown = 1; g.sag = +s.waits; g.v = 0; g.still = +s.waits; g.dirty = true; s.need.fill(0); s.at.fill(0); g.tips.fill(undefined); g.front.fill(-1);
  g.order.slice(0, tips).forEach(t => { g.tips[t] = {done:true, open:9, t0:0}; s.at[t] = 1; for (const w of s.ends[t]) { s.need[w] = 1; g.front[w] = 1e9; } }); }
// the higher, the more it sinks, and to its own side
function bent(s, x, y, sag = s.g.sag) { const h = Math.max(0, y)/s.line[80][1], b = sag*(h < 1 ? h*h : 1+(h-1)*.6); return [x+(Math.abs(s.line[80][0]) < 100 ? 0 : Math.sign(s.line[80][0]))*b*HANG*.55, y-b*HANG]; }
// ---- the picture: plain numbers, put down once. Thousands of single rectangles are too slow for Firefox
const tones = {}, tone = c => tones[c] ??= (() => { const [r, g, b] = c[0] === '#' ? [1, 3, 5].map(i => parseInt(c.slice(i, i+2), 16)) : c.match(/\d+/g).map(Number); return (255 << 24 | b << 16 | g << 8 | r) >>> 0; })();
const DISC = {}, disc = d => DISC[d] ??= (() => { const o = [], r = d/2; for (let y = 0; y < d; y++) { const l = d < 3 ? 0 : Math.round(r-Math.sqrt(Math.max(0, r*r-(y+.5-r)*(y+.5-r)))); o.push([l, d-2*l]); } return o; })();
function sheet(cv) { const c = cv.getContext('2d'), W = cv.width, H = cv.height, img = new ImageData(W, H), px = new Uint32Array(img.data.buffer), seen = new Uint8Array(W*H);
  return {W, H, px, seen, id:{}, clear() { px.fill(0); }, put() { c.putImageData(img, 0, 0); }, set fillStyle(v) { this.c = tone(v); },
    fillRect(x, y, w, h) { const a = Math.max(0, x), b = Math.min(W, x+w); if (b > a) for (let j = Math.max(0, y), e = Math.min(H, y+h); j < e; j++) px.fill(this.c, j*W+a, j*W+b); }}; }
function woods(sh, s, v) { const {W, H, seen} = sh, g = s.g, out = []; const dot = (x, y, w) => { const d = Math.max(1, Math.round(w)), l = Math.round(x-d/2), t = Math.round(y-d/2); disc(d).forEach(([a, n], j) => { const row = t+j; if (row < 0 || row >= H) return; for (let i = Math.max(0, l+a), e = Math.min(W, l+a+n); i < e; i++) { const o = row*W+i; if (!seen[o]) { seen[o] = 1; out.push(o); } } }); };
  // one line of wood, as far as `to`; the last bit before the growing end is still young and thin
  const lump = q => g.runs.reduce((m, r) => { const e = Math.abs(q-r.d)/LUMP; return e < 1 ? Math.max(m, soft(1-e)*Math.min(1, r.v/RUN, (g.trunk.long-r.d)/60+.35)) : m; }, 0);
  const run = ({p, at}, to, front, from, trunk) => { for (let j = 0; j < p.length-1 && at[j] < to; j++) { const a = p[j], b = p[j+1], long = at[j+1]-at[j], n = Math.max(1, Math.ceil(long*Math.max(v.sx, v.sy)*1.2)); for (let i = 0; i < n; i++) { const q = at[j]+long*i/n; if (q > to) return; const u = i/n, [x, y] = bent(s, lerp(a[0], b[0], u), lerp(a[1], b[1], u)); dot(v.x+x*v.sx, v.y-y*v.sy, (lerp(a[2], b[2], u)*(.3+.7*soft((front-from-q)/85))+(trunk ? 11*lump(q) : 0))*v.sy); } } };
  run(g.trunk, g.tall || 0, (g.tall || 0)+Math.max(0, g.t-LONG[g.n])*250, 0, true); g.wood.forEach((w, i) => { if (s.need[i]) run(w, s.need[i]*w.long, g.front[i], g.from[i]); });
  for (const o of out) seen[o] = 0; return Int32Array.from(out); }
// a gust runs over the crown from the left, the leaves in it swing on their upper end
const gust = (now, x) => .35+.65*Math.pow(.5+.5*Math.sin(now*.55-x*.0032), 3);
// a line of the work on its way to its twig: a stroke first, a leaf in the second half
function flies(sh, s, v, l, [x0, y0, , bow, c], u, green) { const e = 1-Math.pow(1-soft(Math.min(1, u*1.08)), 1.6), up = Math.sin(e*Math.PI), [bx, by] = bent(s, l.x, l.y), x = lerp(x0, v.x+bx*v.sx, e)+up*bow*9, y = lerp(y0, v.y-by*v.sy, e)-up*(7+4*bow), half = clamp((u-.5)*2);
  sh.c = u < .45 ? tone(c) : green; if (!half) return sh.fillRect(Math.round(x), Math.round(y), 3, 1); leaf(sh, x, y, l.lean*clamp(half*1.5), lerp(3, Math.max(4, l.len*v.sy*1.25), half)); }
function paint(sh, s, v, part) { const g = s.g, {px, W, H} = sh, ink = tone(v.ink), green = tone(v.green), ask = tone(v.ask || v.ink), [r0, r1] = s.red || [0, 0], sway = (v.wind ?? 1)*(1-g.still);
  if (part !== 'wood') for (const [i, l] of g.leaves.entries()) { const tip = g.tips[l.t]; let open = 1;
    if (g.fly) { const u = flown(g, i); if (u < 1) { if (u > 0) flies(sh, s, v, l, g.fly.from[i], u, green); continue; } }
    else { if (!tip || !(tip.open > 0)) continue; open = tip.done ? 1 : clamp((tip.open-l.far*.55)/.4); if (!open) continue; }
    const leaf = i%7 < 2 ? tone('#26858a') : i%7 === 2 ? tone('#abedb3') : green;
    const [bx, by] = bent(s, l.x, l.y), n = Math.max(2, Math.round(Math.max(4, l.len*v.sy*1.25)*soft(open))), lean = l.lean+(sway ? sway*.55*gust(v.now, l.x)*Math.sin(v.now*(1.7+l.odd*.12)+l.odd-l.x*.004) : 0), x = v.x+bx*v.sx, y = v.y-by*v.sy, fall = 1-Math.min(.6, Math.abs(lean)*.45);
    for (let i = 0; i < n; i++) { const u = i/(n-1), a = Math.round(x+lean*i), b = Math.round(y+i*fall); if (b < 0 || b >= H) continue; const c = b >= r0 && b < r1 ? (i%3 ? ask : tone('#ffe28c')) : leaf; if (a >= 0 && a < W) px[b*W+a] = c; if (n > 4 && u > .18 && u < .72 && a >= -1 && a < W-1) px[b*W+a+1] = c; } }
  if (part === 'leaves') return;
  const key = [v.x, v.y, v.sx, v.sy].join(); if (g.dirty || g.key !== key || g.sheet !== sh.id) { g.list = woods(sh, s, v); g.key = key; g.sheet = sh.id; g.dirty = false; }
  const a = r0*W, b = r1*W; for (const o of g.list) px[o] = o >= a && o < b ? ask : ink; }
return {ready, tick, send, fly, busy, fit, full, bent, sheet, paint};
})();
