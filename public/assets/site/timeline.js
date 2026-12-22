// The timeline's tree: one stem from the root (0.1.0) up to the newest leaf, a joint for every release, a fork for the big ones.
(() => {
const {bez, dot, leaf, lerp, rnd} = Tree, $ = s => document.querySelector(s), cv = $('#stem'), g = cv.getContext('2d'), main = $('.time');
const dark = matchMedia('(prefers-color-scheme:dark)');
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), rels = [...document.querySelectorAll('.rel')];
let K, W, H, S, small, joints, parts, root, col, it, spot;
const sway = y => Math.sin(y*.0021+.6)*24+Math.sin(y*.0053+2)*9, cx = y => spot.x+(sway(y)-sway(spot.top))*(small ? .16 : S);
const wide = y => lerp(7, 22, Math.pow(clamp((y-spot.top)/(root-spot.top)), .8))*(small ? .6 : S);
// a shoot: one line that forks late, all its tips under one flat crown. set: tips [x, y] in page px
function shoot(at, dir, tips, w, r) { const twigs = [], ends = [];
  (function fork(set, at, dir, w, way) {
    const len = Math.hypot(...dir) || 1; dir = [dir[0]/len, dir[1]/len];
    if (set.length === 1) { const e = set[0], d = Math.hypot(at[0]-e[0], at[1]-e[1]); twigs.push([[at, [at[0]+dir[0]*d*.45, at[1]+dir[1]*d*.45], [lerp(at[0], e[0], .8), lerp(at[1], e[1], .62)], e], w, 1.6*S]); return; }
    const cut = Math.max(1, Math.min(set.length-1, Math.round(set.length*(.38+r()*.24))));
    for (const part of [set.slice(0, cut), set.slice(cut)]) {
      if (part.length === 1) { fork(part, at, dir, w*.72); continue; }
      const c = part.reduce((a, b) => [a[0]+b[0]/part.length, a[1]+b[1]/part.length], [0, 0]), u = .40+r()*.12, e = [lerp(at[0], c[0], u), lerp(at[1], c[1], u*.92)], d = Math.hypot(at[0]-e[0], at[1]-e[1]), nw = Math.max(2.2*S, w*.76);
      const p = [at, [at[0]+dir[0]*d*.4, at[1]+dir[1]*d*.4], [lerp(at[0], e[0], .72), lerp(at[1], e[1], .6)], e]; twigs.push([p, w*.86, nw]); fork(part, e, [e[0]-p[2][0], e[1]-p[2][1]], nw); }
  })(tips, at, dir, w); return twigs; }
const crown = (x0, x1, y, n, bow, r, drop) => Array.from({length:n}, (_, j) => { const u = (j+.2+r()*.6)/n; return [lerp(x0, x1, u), y+Math.pow(Math.abs(u-.5)*2, 2.3)*bow+(j%3)*drop+r()*drop*.8]; });
function leaves(tips, n, rx, ry, len, r) { const o = []; for (const [x, y] of tips) for (let j = 0; j < n; j++) { const a = r()*6.283, q = Math.sqrt(r()); o.push([x+Math.cos(a)*q*rx, y-6*S+Math.sin(a)*q*ry, (r()-.5)*1.5+Math.cos(a)*.5, len*(.7+r()*.7)]); } return o; }
function plan() {
  W = document.documentElement.clientWidth; H = main.offsetHeight; K = innerWidth >= 1700 ? 3 : 2; small = innerWidth <= 760; S = small ? .5 : Math.min(1.25, W/1440);
  cv.width = Math.ceil(W/K); cv.height = Math.ceil(H/K); cv.style.width = cv.width*K+'px'; cv.style.height = cv.height*K+'px';
  const box = main.getBoundingClientRect(), t0 = box.top, cols = rels[1].lastElementChild.getBoundingClientRect(), half = parseFloat(getComputedStyle(main).getPropertyValue('--gap')); root = H-(small ? 14 : 26)*S*1.2;
  joints = rels.map(el => { const b = el.querySelector('.v b').getBoundingClientRect(); return {y:b.top-t0+b.height*.55, big:el.classList.contains('big')}; });
  spot = {x:small ? W-54 : cols.left-half, top:small ? 236 : Math.min(innerHeight*.54, 500)}; parts = [];
  const r = rnd(11);
  // the crown: the newest leaves, over everything
  { const reach = 760*Math.max(1, S), top = small ? 92 : Math.max(104, 112*S), at = [cx(spot.top), spot.top], tips = crown(Math.max(small ? 14 : -30, spot.x-reach), Math.min(small ? W-14 : W+30, spot.x+reach), top, small ? 13 : 30, (small ? 60 : 170)*S*(small ? 1.6 : 1), r, 26*S);
    parts.push({twigs:shoot(at, [cx(spot.top-9)-cx(spot.top), -9], tips, wide(spot.top), r), leaves:leaves(tips, 54, 44*S, 23*S, 12*S, r)}); }
  // every joint: a big release is a stem of its own, a small one a few leaves on a short shoot. They take turns, left and right
  let big = 0; joints.forEach((j, i) => { const at = [cx(j.y), j.y], side = (j.big ? big++ : i)%2 ? -1 : 1, w = wide(j.y); if (i === 0) return;
    const reach = j.big ? (small ? 0 : 230*S) : 62*S, up = (j.big ? 190 : 62)*S; if (j.big && small) { const tips = crown(at[0]-52, at[0]+40, j.y-74, 4, 12, r, 8); return parts.push({twigs:shoot(at, [-.6, -1], tips, w*.6, r), leaves:leaves(tips, 34, 16, 9, 6, r)}); }
    const c = at[0]+side*reach, span = (j.big ? 150 : 20)*S, tips = crown(c-span, c+span, j.y-up, j.big ? 8 : 2, (j.big ? 46 : 6)*S, r, (j.big ? 16 : 8)*S);
    parts.push({twigs:shoot(at, [side*.8, side < 0 ? -.9 : -.5], tips, w*(j.big ? .62 : .36), r), leaves:leaves(tips, j.big ? 46 : 26, (j.big ? 40 : 24)*S, (j.big ? 20 : 13)*S, 11*S, r)}); });
}
const px = v => v/K;
function lump() { const r = 1.35*S*(small ? .72 : 1); g.fillStyle = col.ink; for (let x = -92; x <= 88; x += 2) { const u = x/90, h = 34*Math.pow(Math.max(0, 1-u*u*.98), .55)+(5*Math.sin(x*.16)+3*Math.sin(x*.41+1))*(1-u*u); if (h > 0) g.fillRect(Math.round(px(cx(root)+x*r)), Math.round(px(root-h*.62*r)), Math.max(1, Math.ceil(px(2*r))), Math.max(1, Math.round(px(h*r)))); } }
function foliage(p) { g.fillStyle = col.leaf; for (const [x, y, lean, len] of p.leaves) leaf(g, px(x), px(y), lean, Math.max(3, px(len)*1.15)); }
function wood(p) { g.fillStyle = col.ink; for (const [q, w0, w1] of p.twigs) { const n = Math.ceil(Math.hypot(q[0][0]-q[3][0], q[0][1]-q[3][1])/K)+8; for (let j = 0; j <= n; j++) { const [x, y] = bez(q, j/n); dot(g, px(x), px(y), px(lerp(w0, w1, j/n))); } } }
function draw() { const c = getComputedStyle(document.documentElement), v = n => c.getPropertyValue(n).trim(); col = {ink:v('--ink'), leaf:v('--leaf')};
  g.clearRect(0, 0, cv.width, cv.height); for (const p of parts) { foliage(p); wood(p); }
  g.fillStyle = col.ink; for (let y = spot.top; y < root; y += K) dot(g, px(cx(y)), px(y), px(wide(y)));
  for (const j of joints) { const w = wide(j.y); for (let e = -11; e <= 11; e++) dot(g, px(cx(j.y+e*2)), px(j.y+e*2), px(w+(j.big ? 8 : 5)*S*Math.pow(Math.cos(e/11*1.57), 2))); }
  // what is not out yet: a short bud each
  const t0 = top(); g.fillStyle = col.leaf; for (const el of document.querySelectorAll('.plan')) { const b = el.getBoundingClientRect(), y = b.top-t0+11, w = wide(y)/2; g.fillRect(Math.round(px(small ? cx(y)-w-10 : cx(y)+w)), Math.round(px(y)), Math.round(px(small ? 10 : 16*S)), 1); }
  lump(); }

// the koala holds on to the stem and climbs with you. On the phone it sits under a joint, clear of the leaves
let goal, soon, last = 0;
const way = (a, b) => { const n = Math.max(1, Math.ceil(Math.abs(b-a)/6)); return Array.from({length:n+1}, (_, i) => { const y = lerp(a, b, i/n); return [px(cx(y)), px(y)]; }); };
const top = () => main.getBoundingClientRect().top, spots = () => [spot.top, ...joints.map(j => j.y+(small ? 76 : 0))];
// dir: 1 while the page scrolls down, -1 up, 0 at rest. Out of sight it goes ahead, so that it comes in with the page
function follow(dir) {
  const mid = innerHeight*.5-top(), y = scrollY < innerHeight*.3 ? spot.top : spots().reduce((a, b) => Math.abs(b-mid) < Math.abs(a-mid) ? b : a), seen = it.pos.y*K+top();
  if (seen < -10 || seen > innerHeight+90) { it.drop(); const to = clamp((dir || Math.sign(y-it.pos.y*K)) > 0 ? innerHeight+80-top() : -top(), spot.top, root-20); it.pos = {...it.pos, x:Math.round(px(cx(to))), y:Math.round(px(to))}; goal = undefined; it.tilt = ''; settle(to); }
  const at = it.pos.y*K; if (y === goal || dir && (y-at)*dir <= 0) return;
  goal = y; it.drop(); if (small) it.face = 1;  // on the phone there is room for its back only on the left of the stem
  speed(30); it.along(way(at, y), {w:Math.round(px(wide(y))), stride:2}).then(done => { if (!done) return; speed(12); settle(y); }); }
const settle = y => { if (y === spot.top) { it.face = -1; it.do('sit', {fork:true}); } else it.do('sit').then(done => done && it.rest('sit')); };
const speed = n => { it.fps = n; clearInterval(it.timer); it.timer = undefined; it.wind(); };
function koala() { const y = goal = spot.top; it = new Koala({k:K, at:'new', place:() => ({x:Math.round(px(cx(y))), y:Math.round(px(y)), face:-1}), route:() => [], screen:(x, y) => [x*K, y*K+top()]}); it.el.style.zIndex = 4; document.body.append(it.el); settle(y); }
addEventListener('scroll', () => { if (!it) return; follow(Math.sign(scrollY-last)); last = scrollY; it.paint(); clearTimeout(soon); soon = setTimeout(follow, 90, 0); }, {passive:true});
let was; const lay = () => { if (was === innerWidth+'x'+main.offsetHeight) return; was = innerWidth+'x'+main.offsetHeight; plan(); draw(); if (it) { it.k = K; it.drop(); const y = goal = spots()[1]; it.pos = {...it.pos, x:Math.round(px(cx(y))), y:Math.round(px(y))}; settle(y); follow(0); it.paint(); } };
dark.onchange = draw; document.fonts.ready.then(() => { lay(); koala(); follow(0); new ResizeObserver(lay).observe(main); });
})();
