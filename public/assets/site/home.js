// The tree works, one stem asks, you answer; on scroll the same stems become the rows of mallee's sidebar.
// What scrolling shows depends on the scroll place alone, so scrolling back undoes it.
(() => {
const {shape, bez, dot, leaf, lerp, root} = Tree, S = shape(), $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const cv = $('#tree'), screen = cv.getContext('2d'), g = screen, calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const words = $('.words'), app = $('#app'), ask = $('#ask'), choices = [...ask.querySelectorAll('button')], shop = $('#shop'), pause = $('#pause'), list = $('#names'), stage = $('#stage'), first = $('#first');
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), ease = t => { t = clamp(t); return t < .5 ? 4*t*t*t : 1-Math.pow(-2*t+2, 3)/2; }, soft = t => { t = clamp(t); return t*t*(3-2*t); }, px = (x, y) => `translate(${Math.round(x)}px,${Math.round(y)}px)`;
// K: CSS px in one pixel of the drawing. sc: the tree's scale, wide: how much wider than high it is drawn
let K, W, H, askX, askY, sc, wide, rx, ry, small, col, spots, over, state = 'work', now = 0, last = 0, wipe = 0, paused = false, it, seat, waved, asked = false, turn = {p:0, q:0, y:0};
const X = x => (rx+x*sc*wide)/K, Y = y => (ry-y*sc)/K;

const BORN = [.62, .3, .1, .46, .8], PACE = [150, 118, 96, 134], GAP = [2.6, 3, 3.8, 2.7], STOP = 40;
$$('#names li').forEach((tag, n) => { const s = S[n]; Object.assign(s, {n, tag, row:$$('.side .row')[n], beads:[], next:BORN[n]+1.1, open:n === 4 ? 1 : .74, grown:0});
  s.ways = s.ends.map(e => [...s.line, ...e.flatMap(i => { const t = s.twigs[i]; return Array.from({length:14}, (_, j) => [...bez(t.p, (j+1)/14), lerp(t.w0, t.w1, (j+1)/14)]); })]); });

// ---- sizes and places
// the first name stands where its question opens: left of its stem, as near as the longest choice allows. On a narrow page all names stand under the root
const tagAt = i => [askX-S[i].tag.querySelector('b').offsetLeft, askY+i*28];
function size() { W = document.documentElement.clientWidth; H = innerHeight; K = W >= 1700 ? 3 : W > 600 ? 2 : Math.max(1, Math.round(1.35*devicePixelRatio))/devicePixelRatio; /* a phone gets finer pixels, whole ones of its own screen */ small = W <= 980; words.style.transform = '';
  cv.width = Math.ceil(W/K); cv.height = Math.ceil(H/K); cv.style.width = cv.width*K+'px'; cv.style.height = cv.height*K+'px';
  over = first.offsetHeight-H; pause.style.position = small && over > 0 ? 'absolute' : ''; ry = small ? parseFloat(getComputedStyle(words.parentElement).paddingTop)-226 : words.offsetTop-32; sc = (ry-(small ? 52 : 66))/812; wide = small ? W/(1470*sc) : clamp(W*1.1/(1340*sc), .9, 1.75); rx = W/2;
  S.forEach(s => { s.layer = s.red = undefined; }); if (it) it.k = K;
  const fork = S[0].line[80], lh = parseFloat(getComputedStyle(list).lineHeight);
  askY = small ? ry+26 : ry-fork[1]*sc+2; const long = document.createRange(); long.selectNodeContents(choices[1]); const at2 = (ry-askY-choices[1].offsetTop)/sc;
  askX = small ? words.offsetLeft+parseFloat(getComputedStyle(words).paddingLeft)+18 : Math.max(36, Math.min(...S[0].line.filter(l => l[1] < at2+4).map(l => X(l[0])*K))-22-long.getBoundingClientRect().width);
  S.forEach((s, i) => { const at = W < 1270 && i < 4 ? 400 : 300; /* higher up, where the stems stand further apart */ s.hang = i ? s.line.find(l => l[1] >= at) || fork : fork; s.from = i && !small ? [Math.max(...s.line.filter(l => l[1] > at-4-lh/sc && l[1] < at+4+lh/sc).map(l => X(l[0])*K+l[2]/2*sc))+(i === 4 ? 14 : 12), ry-at*sc-lh] : tagAt(i); });
  ask.style.transform = px(askX, askY); shop.style.transform = px(rx+118*sc, ry-lh/2-2); measure(); }
// where the rows are, read from the real screen
function measure() { const keep = app.style.transform; app.style.transform = 'none'; const pin = $('.pin').getBoundingClientRect(), a = app.getBoundingClientRect(), pipe = S[0].row.querySelector('.pipe').getBoundingClientRect(), r0 = S[0].row.getBoundingClientRect().top-a.top, r4 = S[4].row.getBoundingClientRect().bottom-a.top, Z = clamp((H/2-a.top+pin.top)/((r0+r4)/2), 1, small ? 1.45 : 3);   // the rows lie in the middle and the frame's upper edge is where it stays
  spots = {Z, top:r0, mid:(r0+r4)/2, x:a.left-pin.left, y:a.top-pin.top, h:a.height, fs:parseFloat(getComputedStyle(list).fontSize), pipe:pipe.left+pipe.width/2-a.left, root:$('.side .sel').getBoundingClientRect().bottom-a.top,
    rows:S.map(s => { const r = s.row.getBoundingClientRect(), css = getComputedStyle(s.row), t = [...s.row.querySelectorAll('.st')].find(e => e.offsetWidth).getBoundingClientRect(); return {m:(r.top+r.bottom)/2-a.top, name:s.tag.querySelector('.n').offsetWidth/parseFloat(getComputedStyle(list).fontSize), b:r.bottom-a.top, sx:t.left-a.left, sy:r.top-a.top+(r.height-parseFloat(css.lineHeight))/2, size:parseFloat(css.fontSize)}; })};
  app.style.transform = keep; }
function colours() { const c = getComputedStyle(document.documentElement); col = Object.fromEntries(['ink', 'leaf', 'ask', 'ground'].map(n => [n, c.getPropertyValue('--'+n).trim()])); S.forEach(s => { s.layer = s.red = undefined; }); }

const open = () => state === 'ask' && !ask.classList.contains('sent');

// ---- the tree, standing
const thick = (l, j) => l[2]*(j < 9 ? 1.45-j*.05 : 1), leafLong = len => Math.max(4, len*sc/K*1.25);
function stem(g, s, ink, green, grown) { const f = sc/K;
  g.fillStyle = green; for (const [x, y, lean, len, c, k] of s.leaves) if (c < s.open*clamp((grown-.74-k*.1)/.16)) leaf(g, X(x), Y(y), lean, leafLong(len));
  g.fillStyle = ink; for (const t of s.twigs) { const u = clamp((grown-.42-Math.min(4, t.born)*.09)/.09); if (u) for (let j = 0; j <= 60*u; j++) { const [x, y] = bez(t.p, j/60); dot(g, X(x), Y(y), lerp(t.w0, t.w1, j/60)*f); } }
  const top = 80*clamp(grown/.42); for (let v = 0; v < top; v += .15) { const j = Math.floor(v), a = s.line[j], b = s.line[j+1], u = v-j; dot(g, X(lerp(a[0], b[0], u)), Y(lerp(a[1], b[1], u)), lerp(thick(a, j), thick(b, j+1), u)*f); } }
const sheet = f => { const c = document.createElement('canvas'); c.width = cv.width; c.height = cv.height; f(c.getContext('2d')); return c; };
// a bead: a knot of ink that runs along the stem. at(o) is the place o px further up
// it grows thin again where the leaves begin
const swell = (s, b) => { const u = b.v/s.ways[b.way].length; return clamp((.8-u)/.2); };
function bead(g, at, w, ink, k) { if (!k) return; const far = small ? 8 : 13; g.fillStyle = ink; for (let o = -far; o <= far; o += K) { const p = at(o); if (p) dot(g, p[0], p[1], (w+(small ? 4 : 10)*k)/K); } }
// where the work stopped: the row's sign, on the stem
function halt(g, x, y, R) { for (const [r, c] of [[R, col.ask], [R/2, col.ground]]) { const n = Math.round(r/K); g.fillStyle = c; for (let d = -n; d <= n; d++) g.fillRect(Math.round(x/K)-n+Math.abs(d), Math.round(y/K)+d, 2*(n-Math.abs(d))+1, 1); } }
function along(p, b, place) { const [x, y] = place(b.v), [x1, y1] = place(b.v+1), step = Math.max(2, Math.hypot(x-x1, y-y1)); return o => { const v = b.v+o/step; if (v < 0 || v >= p.length-1) return; const [x, y] = place(v); return [x/K, y/K]; }; }
const between = (p, v) => { const j = Math.min(p.length-2, Math.floor(v)), a = p[j], b = p[j+1]; return [lerp(a[0], b[0], v-j), lerp(a[1], b[1], v-j)]; };
function draw() { if (turn.p > 0) return bend(); g.clearRect(0, 0, cv.width, cv.height);
  for (const n of [4, 1, 3, 2, 0]) { const s = S[n]; if (s.grown < 1) { stem(g, s, col.ink, col.leaf, s.grown); continue; }
    g.drawImage(s.layer ||= sheet(g => stem(g, s, col.ink, col.leaf, 1)), 0, 0);
    if (!n && wipe > 0) { const top = Math.max(0, Y(830)), high = Y(0)+4-top, h = Math.max(1, Math.round(high*wipe)), y = Math.round(state === 'ask' ? top+high-h : top); g.drawImage(s.red ||= sheet(g => stem(g, s, col.ask, col.ask, 1)), 0, y, cv.width, h, 0, y, cv.width, h); } }
  for (const s of S) for (const b of s.beads) { const p = s.ways[b.way]; bead(g, along(p, b, v => { const [x, y] = between(p, v); return [X(x)*K, Y(y)*K]; }), p[Math.floor(b.v)][2]*sc, col.ink, swell(s, b)); }
  if (wipe > .5 && open()) { const l = S[0].line[STOP]; halt(g, X(l[0])*K, Y(l[1])*K, (small ? 10 : 14)*(wipe*2-1)); }
  g.fillStyle = col.ink; root(g, X(0), Y(0), sc/K); }

// ---- the turn. p: the tree lies down into large rows. q: mallee's screen opens round them and draws back
// A stem ends as a line at the height of its row's name, joined to the root by the row's own pipe
function parts() { const {p, q} = turn, far = soft(q/.52); return {lie:ease((p-.05)/.82), row:ease((p-.16)/.78), root:ease(p/.74), twig:1-ease(p/.46), z:lerp(spots.Z, 1, far), y:lerp(H/2-spots.mid*spots.Z, spots.y, far), gap:soft((p-.46)/.28), shown:soft((q-.28)/.07)}; }
function lies(i, x, y, u, P) { const R = spots.rows[i], a = P.lie*Math.PI/2, c = Math.cos(a), s = Math.sin(a), hx = x*sc*lerp(wide, 1, P.root), hy = -y*sc, x0 = spots.x+spots.pipe*P.z, y0 = P.y+spots.root*P.z, down = (R.m-spots.root)*P.z, d = u*(down+(W-(small ? 20 : 72)-x0));
  return [lerp(lerp(rx, x0, P.root)+hx*c-hy*s, x0+Math.max(0, d-down), P.row), lerp(lerp(ry, y0, P.root)+hx*s+hy*c, y0+Math.min(d, down), P.row)]; }
// the turn draws every pixel anew at each step: into one picture, put down once. 25,000 single rectangles were too slow for Firefox
const paper = { shades:{}, size(w, h) { if (this.img?.width !== w || this.img.height !== h) { this.img = new ImageData(w, h); this.px = new Uint32Array(this.img.data.buffer); } this.px.fill(0); },
  set fillStyle(c) { this.c = this.shades[c] ||= (() => { const [r, g, b] = c[0] === '#' ? [1, 3, 5].map(i => parseInt(c.slice(i, i+2), 16)) : c.match(/\d+/g).map(Number); return (255 << 24 | b << 16 | g << 8 | r) >>> 0; })(); },
  fillRect(x, y, w, h) { const W = this.img.width, a = Math.max(0, x), b = Math.min(W, x+w), e = Math.min(this.img.height, y+h); if (b > a) for (let j = Math.max(0, y); j < e; j++) this.px.fill(this.c, j*W+a, j*W+b); } };
function bend() { const g = paper, {p, q} = turn, P = parts(), f = sc/K, a = P.lie*Math.PI/2, c = Math.cos(a), sn = Math.sin(a), ink = col.ink; if (P.shown === 1) return; g.size(cv.width, cv.height);
  for (const i of [1, 2, 3, 4, 0]) { const s = S[i], red = !i && wipe > .5, E = s.line[80], place = v => lies(i, ...between(s.line, Math.min(v, 80)), v/80, P), tip = place(80), thin = small ? 4 : 6, R = spots.rows[i], x0 = spots.x+spots.pipe*P.z, down = (R.m-spots.root)*P.z, sign = 80*(down+spots.x+R.sx*P.z-x0)/(down+W-(small ? 20 : 72)-x0);
    // the line makes room for the row's sign and name, which stand at its own height
    const g0 = spots.x+(R.sx-.7*R.size)*P.z, g1 = lerp(g0, spots.x+(R.sx+(R.name+.5)*R.size)*P.z, P.gap), clear = p => p[0] < g0 || p[0] > g1;
    const twig = (x, y) => { const dx = (x-E[0])*sc*wide*P.twig, dy = (E[1]-y)*sc*P.twig; return [tip[0]+dx*c-dy*sn, tip[1]+dx*sn+dy*c]; };
    // the leaves run down their stem and gather where the row has its sign
    if (p < .9) { g.fillStyle = red ? col.ask : col.leaf; const to = small ? 5 : 8, near = u => to*(1-.75*u), some = s.open*lerp(1, .06, ease(p/.5))*clamp((.9-p)*6); for (const [x, y, lean, len, z] of s.leaves) if (z < some) { const u = ease((p-.14-z*.6)/.5), a = twig(x, y), b = place(lerp(80, sign, u)); leaf(g, lerp(a[0], b[0]+lerp(0, R.size*P.z*.3, u)+Math.cos(z*997)*(z*97%1)*near(u), Math.min(1, u*4))/K, lerp(a[1], b[1]+Math.sin(z*997)*(z*97%1)*near(u), Math.min(1, u*4))/K, lean, leafLong(len)*lerp(1, .3, u)); } }
    g.fillStyle = red ? col.ask : ink; if (P.twig > .01) for (const t of s.twigs) for (let j = 0; j <= 60; j++) { const [x, y] = bez(t.p, j/60), a = twig(x, y); dot(g, a[0]/K, a[1]/K, lerp(t.w0, t.w1, j/60)*f*Math.min(1, P.twig*2)); }
    let was; for (let j = 0; j <= 80*clamp(s.grown/.42); j++) { const [x, y] = place(j), w = lerp(thick(s.line[j], j)*sc, thin, P.row)/K; if (was) { const n = Math.max(1, Math.ceil(Math.hypot(x-was[0], y-was[1])/K)); for (let e = 1; e <= n; e++) { const o = [lerp(was[0], x, e/n), lerp(was[1], y, e/n)]; if (clear(o)) dot(g, o[0]/K, o[1]/K, w); } } was = [x, y]; }
    for (const b of s.beads) if (b.v < 78) bead(g, o => { const l = along(s.line, b, place)(o); return l && clear([l[0]*K]) ? l : undefined; }, lerp(s.line[Math.floor(b.v)][2]*sc, thin, P.row), ink, Math.max(swell(s, b), P.row));
    if (red && open() && p < .4) halt(g, ...place(STOP), 14*clamp(1-p*2.5)); }
  const k = 1-ease((p-.1)/.6); if (k > 0) { g.fillStyle = col.ink; root(g, lerp(rx, spots.x+spots.pipe*P.z, P.root)/K, lerp(ry, P.y+spots.root*P.z, P.root)/K, f*k); }
  screen.putImageData(g.img, 0, 0); }

const passed = s => clamp((80*s.grown/.42-s.line.indexOf(s.hang))/8);                      // a name comes when its stem is there
function scrolled() { let y = scrollY; if (calm) y = y > H/2 ? Math.max(y, over+2.2*H) : 0; turn = {p:clamp((y-over)/H), q:clamp((y-over-H)/H), y}; const {p, q} = turn, P = parts(), T = spots, lift = px(0, -Math.min(y, over));
  S.forEach((s, i) => { const R = T.rows[i], [x, y, k] = p < .5 ? [...s.from, 1] : [T.x+(R.sx-.18*R.size)*P.z, P.y+R.sy*P.z, R.size*P.z/T.fs]; s.tag.style.transform = `translate(${x}px,${y}px) scale(${k})`; s.tag.style.opacity = p < .5 ? (small || !i) && state === 'ask' ? 0 : clamp(1-p*9)*passed(s) : soft((p-.72)/.16); s.tag.lastElementChild.style.display = p < .5 ? '' : 'none'; });
  // the lines go, the frame comes, the names stay; each name is there once, first the diagram's, then mallee's own
  const swapped = P.shown === 1; list.style.visibility = swapped ? 'hidden' : ''; list.style.setProperty('--lit', 100*soft((P.shown-.42)/.1)+'%'); app.classList.toggle('early', !swapped); stage.style.zIndex = q > 0 ? 4 : ''; cv.style.opacity = 1-soft((q-.14)/.16); cv.style.visibility = swapped ? 'hidden' : '';
  cv.style.transform = stage.style.transform = lift; cv.style.zIndex = p > 0 ? 4 : '';
  words.style.transform = px(0, Math.max(0, y-over)); words.style.opacity = shop.style.opacity = clamp(1-p*7); words.style.visibility = p > .15 ? 'hidden' : ''; ask.style.opacity = clamp(1-p*9); ask.style.display = p > .11 ? 'none' : '';
  app.style.transform = q < 1 ? `translate(0,${P.y-T.y}px) scale(${P.z})` : 'none'; app.style.visibility = P.shown ? '' : 'hidden'; app.style.opacity = P.shown; app.style.clipPath = q < 1 ? `inset(${(edgeOf(P)-P.y)/P.z}px 0 0 0)` : '';
  pause.classList.toggle('up', q === 1); pause.style.visibility = q > 0 && (small || q < 1) || p > 0 && small && over > 0 ? 'hidden' : ''; ride(P); draw(); }

// ---- the koala, on the same pixels; its way is the first stem
// the two twigs lie side by side at first: it sits a little higher, where they part, with an arm on the upper one
const upper = S[0].twigs.filter(t => !t.born).sort((a, b) => b.p[3][0]-a.p[3][0])[0].p, arm = Array.from({length:21}, (_, j) => bez(upper, j/20)), CROOK = 4;
const FOOT = 3, onto = ([x, y]) => [X(x), Y(y)], spot = j => ({x:X((j === 80 ? arm[CROOK] : S[0].line[j])[0]), y:Y((j === 80 ? arm[CROOK] : S[0].line[j])[1]), space:'world', face:j === FOOT ? 1 : -1}), near = p => S[0].line.reduce((m, l, j) => { const d = Math.hypot(X(l[0])-p.x, Y(l[1])-p.y); return d < m[0] ? [d, j] : m; }, [1e9])[1];
const sit = async () => { if (await it.do('sit', {fork:!turn.p && near(it.pos) > 76})) it.rest('sit'); }, pace = n => { it.fps = n; clearInterval(it.timer); it.timer = undefined; it.wind(); };
async function climb() { pace(24); const there = await it.go('fork'); pace(10); if (there && !turn.p) it.do(open() ? 'wait' : 'sit', {fork:true}); }
function put(j) { const m = j === 80 && open() ? 'wait' : 'sit'; it.drop(); it.lean = [0, 0]; it.onStem = false; it.tilt = j === 80 ? 'f' : ''; it.pos = spot(j); it.still(m); it.rest(m); }   // at once, also while paused
// mallee's upper edge comes up under the koala and carries it to the top
const edgeOf = P => lerp(P.y+spots.top*P.z, P.y, soft((turn.q-.26)/.36));
let grip;   // where it held the stem when the scroll took it: it holds on there again when you come back, also while paused
function ride(P) { const {p, q} = turn, T = spots; if (!p) { if (seat !== undefined) { const h = grip; put(seat); if (h) it.climbAt(h.path, h.s, h); if (h || seat !== 80 && state === 'ask') climb(); seat = grip = undefined; } return it.paint(); }
  if (seat === undefined) { seat = near(it.pos); if (seat > 76) seat = 80; grip = seat !== 80 && it.onStem ? it.held : undefined; put(seat); pace(10); }
  it.tilt = seat === 80 && P.lie < .04 ? 'f' : ''; it.draw();   // it lets go of the twig once the stem bends
  const x0 = T.x+T.pipe*T.Z, u = lerp(seat/80, (W*(small ? .8 : .62)-x0)/(W-(small ? 20 : 72)-x0), soft(p/.92)), [x, y] = lies(0, ...between(S[0].line, u*80), u, P);
  const up = seat === 80 ? 1-soft(p/.2) : 0, [fx, fy] = onto(S[0].line[80]), [cx, cy] = onto(arm[CROOK]);   // out of the crook, back on to the line
  it.pos = {x:x/K+up*(cx-fx), y:lerp(y, edgeOf(P), soft((q-.24)/.12))/K+up*(cy-fy), space:'world'}; it.paint(); if (q < .6) waved = false; if (q === 1 && !waved && !calm) { waved = true; it.do('wave', {now:true, times:2}).then(ok => ok && sit()); } }
// after a minute without anyone it falls asleep
let quiet; function awake() { clearTimeout(quiet); if (it.mode === 'sleep') it.do('wake', {now:true}).then(ok => ok && it.rest('sit')); quiet = setTimeout(async () => { if (!it.busy && !paused && await it.do('yawn') && await it.do('sleep')) it.rest('sleep'); }, 60000); }

// ---- time
function opens(s, n) { const a = s.open, b = s.open = Math.min(1, a+n), g = s.layer?.getContext('2d'); s.red = undefined; if (g) { g.fillStyle = col.leaf; for (const [x, y, lean, len, c] of s.leaves) if (c >= a && c < b) leaf(g, X(x), Y(y), lean, leafLong(len)); } }
// everything before the question goes by this one clock, the tree's own, so nothing comes before the stem it needs
function step(dt) { now += dt; let moved = false; for (const d of due.filter(d => now >= d.at)) { due.splice(due.indexOf(d), 1); d.f(); }
  if (!asked && now > 4.2 && S.every(s => s.grown === 1)) { asked = true; asks(); }
  for (const s of S) { if (s.grown < 1) { s.grown = clamp((now-BORN[s.n])/1.9); if (!turn.p && (s.n && !small || state !== 'ask')) s.tag.style.opacity = passed(s); moved = true; if (s.grown < .55) continue; }
    if (s.n === 4 || !s.n && state !== 'work') continue; if (now > s.next) { s.beads.push({way:Math.floor(Math.random()*s.ways.length), v:3}); s.next = now+GAP[s.n]*(.7+Math.random()*.7); }
    s.beads = s.beads.filter(b => { const p = s.ways[b.way], j = Math.floor(b.v), a = p[j], c = p[j+1]; moved = true; b.v += PACE[s.n]*(b.quick || 1)*dt/Math.max(2, Math.hypot(a[0]-c[0], a[1]-c[1])); if (b.v < p.length-1) return true; opens(s, .012); return false; }); if (!s.n && arrived && !s.beads.length) { const f = arrived; arrived = undefined; f(); } }
  const to = state === 'ask' ? 1 : 0; if (wipe !== to) { wipe = clamp(wipe+Math.sign(to-wipe)*dt/.4); moved = true; } if (state === 'done' && S[0].open < 1) { opens(S[0], dt*.3); moved = true; } return moved; }
function frame(t) { requestAnimationFrame(frame); if (t-last < 30) return; const dt = Math.min(.1, (t-last)/1000); last = t; if (!document.hidden && !paused && step(dt) && turn.q < 1) draw(); }

// ---- the question: one state, beside the stem and in mallee's screen
const due = []; function later(s, f) { due.push({at:now+s, f}); }
function go(s) { state = s; document.body.dataset.s = s; if (spots) { S[0].from = tagAt(0); scrolled(); } $('#count').innerHTML = {ask:'<span class="dia">1 asks</span> · 3 working', work:'4 working · 1 done', done:'3 working · 2 done'}[s]; $('#live').textContent = {ask:'clean-build asks: rm -rf build. Run this command?', work:'', done:'clean-build is done.'}[s]; }
function asks() { due.length = 0; arrived = undefined; S[0].tag.lastElementChild.textContent = 'agy'; S[0].beads = []; choices.forEach(b => b.classList.remove('on')); ask.classList.remove('sent'); go('ask'); if (calm) { wipe = 1; draw(); } else if (!turn.p && near(it.pos) < 76) { const [x, y] = spots && [X(S[0].line[60][0])*K, Y(S[0].line[60][1])*K]; it.look(x, y); later(.3, () => { it.look(); if (state === 'ask' && !turn.p) climb(); }); } }
let arrived, again = false;   // answered from mallee's card: the keyboard goes on to 'Ask me again'
function answer(n) { if (state !== 'ask' || ask.classList.contains('sent')) return; ask.classList.add('sent'); choices[n].classList.add('on'); scrolled();
  $('#reply2').textContent = n === 3 ? 'Nothing was deleted. The build folder stays as it is.' : 'The build folder is clean, and the build passes.'; const reply = n === 3 ? 'agy, nothing deleted' : 'agy, the build passes', done = () => { S[0].tag.lastElementChild.textContent = reply; go('done'); if (again) { again = false; $('#once').focus({preventScroll:true}); } };
  if (calm) { go('work'); wipe = 0; done(); draw(); return; }
  later(turn.p ? 0 : .42, () => { go('work'); S[0].beads = [{way:3, v:3, quick:4}]; S[0].next = Infinity; arrived = done;   // the answer runs up; the tick waits for it
    if (turn.p || near(it.pos) > 76) it.do('pleased', {now:true, times:1}).then(ok => ok && sit()); }); }
choices.forEach((b, i) => { b.onclick = () => answer(i); });
const card = $('#card'), opts = [...card.querySelectorAll('.opt')]; let picked = -1;
function pick(n) { picked = n; opts.forEach((o, i) => o.setAttribute('aria-pressed', i === n)); $('#hint').textContent = n < 0 ? 'Tab or click to answer' : '↑↓ or number · Esc message box'; }
function send() { if (picked < 0) return; again = true; answer(picked); pick(-1); }
opts.forEach((o, i) => { o.tabIndex = -1; o.onclick = () => { if (picked === i) return send(); card.focus({preventScroll:true}); pick(i); }; });
card.onkeydown = e => { const k = e.key; if (k === 'Enter') send(); else if (k === 'ArrowDown') pick(Math.min(picked+1, 3)); else if (k === 'ArrowUp') pick(Math.max(picked-1, 0)); else if (/^[1-4]$/.test(k)) pick(k-1); else if (k === 'Escape') { pick(-1); card.blur(); } else return; e.preventDefault(); };
$('#once').onclick = () => { asks(); card.focus({preventScroll:true}); };
addEventListener('keydown', e => { if (!turn.p && /^[1-4]$/.test(e.key) && !e.metaKey && !e.ctrlKey && !e.altKey) answer(e.key-1); });

$('#copy').onclick = e => navigator.clipboard.writeText($('#cmd').textContent).then(() => { e.target.textContent = 'Copied'; setTimeout(() => { e.target.textContent = 'Copy'; }, 1500); });
pause.onclick = () => { paused = !paused; pause.textContent = paused ? 'Go on' : 'Pause'; pause.setAttribute('aria-pressed', paused); document.dispatchEvent(new CustomEvent('mallee:pause', {detail:{on:paused}})); };
addEventListener('scroll', scrolled, {passive:true}); matchMedia('(prefers-color-scheme:dark)').addEventListener('change', () => { colours(); draw(); });
addEventListener('resize', () => { if (small && W === document.documentElement.clientWidth && Math.abs(H-innerHeight) < 140) return; const j = near(it.pos); size(); grip = undefined; if (!turn.p) put(j > 40 ? 80 : FOOT); scrolled(); });

size(); colours(); it = new Koala({k:K, at:calm ? 'fork' : 'foot', fps:10, place:n => spot(n === 'fork' ? 80 : FOOT), screen:(x, y) => [x*K, y*K-Math.min(turn.y, over)-Math.max(0, turn.y-over-2.3*H)],
  route:from => { const p = [...S[0].line.slice(near(from)), ...arm.slice(1, CROOK+1)].map(onto); p[0] = [from.x, from.y]; return p.length > 1 ? [{path:p, w:Math.round(12*sc/K), hold:true, stride:2, reach:arm.slice(CROOK+1).map(onto)}] : []; }});
it.el.style.zIndex = 5; document.body.append(it.el); it.rest('sit');
if (calm) { S.forEach((s, i) => { s.grown = 1; if (i && i < 4) s.beads = [.2+i*.06, .5+i*.05].map(u => ({way:3, v:u*80})); }); asks(); }
else { go('work'); requestAnimationFrame(frame); for (const e of ['pointermove', 'keydown', 'scroll', 'pointerdown']) addEventListener(e, awake, {passive:true}); awake(); }
scrolled(); document.fonts.ready.then(() => { const j = near(it.pos); size(); if (calm || j <= FOOT) put(calm ? 80 : FOOT); scrolled(); });
})();
