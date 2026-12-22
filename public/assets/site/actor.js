// The koala. Written by src/make.py from src/actor.js: the sheet and the table of frames are put in there.
// The world says where places are and how to get there (see world/INTERFACE.md); this file knows how the koala moves.
// A frame is 48 by 48, looking right. The point between its feet is column 23, the top of row 44.
// Walks are drawn for five slopes: this.tilt picks one. On a stem there are no ready pictures: hug() draws the koala from the stem's own line.
(() => {
const SHEET = "data:image/png;base64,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", DATA = {"cols":12,"at":{"stand":[0,"f",8,8],"breathe":[1,"f",8,9],"peer":[2,"f",9,8],"walk0":[3,"s",12,9],"walk1":[4,"s",12,9],"walk2":[5,"s",12,8],"walk3":[6,"s",12,8],"walk4":[7,"s",12,9],"walk5":[8,"s",12,9],"walk6":[9,"s",12,8],"walk7":[10,"s",12,8],"walk0u1":[11,"s",13,9],"walk1u1":[12,"s",13,9],"walk2u1":[13,"s",13,8],"walk3u1":[14,"s",13,8],"walk4u1":[15,"s",13,9],"walk5u1":[16,"s",13,9],"walk6u1":[17,"s",13,8],"walk7u1":[18,"s",13,8],"walk0u2":[19,"s",14,9],"walk1u2":[20,"s",14,9],"walk2u2":[21,"s",14,8],"walk3u2":[22,"s",14,8],"walk4u2":[23,"s",14,9],"walk5u2":[24,"s",14,9],"walk6u2":[25,"s",14,8],"walk7u2":[26,"s",14,8],"walk0d1":[27,"s",11,9],"walk1d1":[28,"s",11,9],"walk2d1":[29,"s",11,8],"walk3d1":[30,"s",11,8],"walk4d1":[31,"s",11,9],"walk5d1":[32,"s",11,9],"walk6d1":[33,"s",11,8],"walk7d1":[34,"s",11,8],"walk0d2":[35,"s",10,9],"walk1d2":[36,"s",10,9],"walk2d2":[37,"s",10,8],"walk3d2":[38,"s",10,8],"walk4d2":[39,"s",10,9],"walk5d2":[40,"s",10,9],"walk6d2":[41,"s",10,8],"walk7d2":[42,"s",10,8],"wave0":[43,"f",8,8],"wave1":[44,"f",8,8],"wave2":[45,"f",8,8],"sitf":[46,"f",8,9],"sitbf":[47,"f",8,10],"nod1f":[48,"f",8,11],"sleepf":[49,"f",7,13],"sleepbf":[50,"f",7,14],"yawn1f":[51,"f",8,9],"yawn2f":[52,"f",8,8],"sit":[53,"f",8,11],"sitb":[54,"f",8,12],"nod1":[55,"f",8,13],"sleep":[56,"f",7,15],"sleepb":[57,"f",7,16],"yawn1":[58,"f",8,11],"yawn2":[59,"f",8,10],"crouch":[60,"f",8,11],"air":[61,"f",8,7],"up0":[62,"f",8,36],"up1":[63,"f",8,34],"up2":[64,"f",8,27],"up3":[65,"f",8,21],"out0":[66,"f",-12,12],"out1":[67,"f",-6,12],"out2":[68,"f",2,12],"out3":[69,"f",10,12]},"eyes":{"f":{"open":[[11,10],[10,11],[11,11],[19,10],[20,11],[19,11]],"shut":[[10,11],[11,11],[19,11],[20,11]],"happy":[[10,10],[9,11],[11,11],[20,10],[19,11],[21,11]],"wide":[[10,9],[11,9],[10,10],[11,10],[10,11],[11,11],[19,9],[20,9],[19,10],[20,10],[19,11],[20,11]]},"s":{"open":[[16,9],[16,10],[15,10]],"shut":[[15,10],[16,10]],"happy":[[15,9],[14,10],[16,10]],"wide":[[15,8],[16,8],[15,9],[16,9],[15,10],[16,10]]}},"heads":{"f":["....kkkk...............kkkk....","..kkkkkkk.............kkkkkkk..",".kkkkkkkkk..kkkkkkk..kkkkkkkkk.",".kkkdddkkkkkkkkkkkkkkkkkdddkkk.","kkkdddddkkkkkkkkkkkkkkkdddddkkk","kkddddddkkkkkkkkkkkkkkkddddddkk","kkdddddkkkkkkkkkkkkkkkkkdddddkk","kkdddddkkkkkkkkkkkkkkkkkdddddkk",".kkdddkkkkkkkkkkkkkkkkkkkdddkk.",".kkkddkkkkkkkkkkkkkkkkkkkddkkk.","..kkkkkkkkkkkkdddkkkkkkkkkkkk..","...kkkkkkkkkkdnnndkkkkkkkkkk...","......kkkkkkkdnnndkkkkkkk......","......kkkkkkkdnnndkkkkkkk......","......kkkkkkkdnnndkkkkkkk......","......kkkkkkkdnnndkkkkkkk......",".......kkkkkkdnnndkkkkkk.......",".......kkkkkkkdddkkkkkkk.......","........kkkkkkkkkkkkkkk........",".........kkkkkkkkkkkkk.........","............kkkkkkk............"],"s":["....kkkkk................","..kkkkkkkkk..............",".kkkkkkkkkkk.kkkk........",".kkkdddkkkkkkkkkkkk......","kkkdddddkkkkkkkkkkkk.....","kkddddddkkkkkkkkkkkkk....","kkddddddkkkkkkkkkkkkk....","kkkdddddkkkkkkkkkkkkkk...",".kkkdddkkkkkkkkkkkkkkk...","..kkkkkkkkkkkkkkkkkkkk...","...kkkkkkkkkkkkkkkkkkddd.","....kkkkkkkkkkkkkkkkdnnnd",".....kkkkkkkkkkkkkkkdnnnd",".....kkkkkkkkkkkkkkkdnnnd",".....kkkkkkkkkkkkkkkdnnnd",".....kkkkkkkkkkkkkkkdnnnd","......kkkkkkkkkkkkkkkddd.","......kkkkkkkkkkkkkddkk..",".......kkkkkkkkkkkkkkk...",".........kkkkkkkkkkk....."]}}, N = 48, LINE = '#131916', FACE = '#F4EFE6';
const FOOT = [23.5, 44], UP = [23.5, 40], OUT = [12, 36];                     // what stands on the place: the feet, or an edge
const STILL = {idle:'stand', peep:'out2', look:'stand', wave:'wave1', sit:'sit', wait:'sit', yawn:'yawn2', sleep:'sleep', wake:'sit', surprised:'stand', pleased:'air', hold:'hold',};
const EYES = {sleep:'shut', yawn:'shut', pleased:'happy', surprised:'wide', wait:'wide'};
const times = (n, f) => Array.from({length:n}, (_, i) => f(i));
const pic = new Image(); pic.src = SHEET;

// ---- a small pencil for the climb: 0 nothing, 1 fur, 2 nose, 3 line, 4 fur in the shade
const INK = [0, 0xffe6eff4, 0xff466ad6, 0xff161913, 0xffb6c7cf], CODE = {k:1, n:2, d:3, s:4}, NEXT = [1, -1, N, -N];
const blob = (set, cx, cy, r) => { for (let y = Math.max(0, Math.ceil(cy-r)); y <= Math.min(N-1, cy+r); y++) for (let x = Math.max(0, Math.ceil(cx-r)); x <= Math.min(N-1, cx+r); x++) if ((x-cx)**2+(y-cy)**2 <= r*r) set.add(y*N+x); return set; };
const limb = (...pts) => { const set = new Set(); for (let j = 1; j < pts.length; j++) { const [a, b] = pts[j-1], [c, d] = pts[j], n = Math.max(1, Math.ceil(Math.hypot(c-a, d-b)*2)); for (let i = 0; i <= n; i++) blob(set, Math.round(a+(c-a)*i/n), Math.round(b+(d-b)*i/n), 2.55); } return set; };
const lay = (g, set, c, ink = true) => { if (ink) for (const i of set) for (const d of NEXT) if (g[i+d] && !set.has(i+d)) g[i+d] = 3; for (const i of set) g[i] = c; };   // over the rest, with a line where they meet
const rim = (g) => { const out = []; for (let i = 0; i < N*N; i++) if (!g[i] && NEXT.some((d) => g[i+d] && g[i+d] !== 3)) out.push(i); for (const i of out) g[i] = 3; };
const mix = (a, b, t) => a.map((v, i) => v+(b[i]-v)*t);
// The four paws: how far ahead of the hips each one holds on, and when in a round of ROUND pixels it lets go. Three always hold
const ROUND = 16, PAWS = [{ahead:13, turn:0, front:true, near:true}, {ahead:-1, turn:.25, front:false, near:false}, {ahead:13, turn:.5, front:true, near:false}, {ahead:-1, turn:.75, front:false, near:true}];

class Koala {
  constructor({k = 4, place, route, screen, at, fps = 12, calm = matchMedia('(prefers-reduced-motion:reduce)').matches}) {
    Object.assign(this, {place, route, screen, fps, calm, face:1, mode:'idle', onStem:false, off:[0, 0], lean:[0, 0], tilt:'', queue:[], frame:'stand', eyes:'open', anchor:FOOT, up:false, running:true, typing:false});
    this.el = document.createElement('div'); this.el.setAttribute('aria-hidden', 'true');
    this.el.style.cssText = 'position:fixed;left:0;top:0;pointer-events:none;will-change:transform';
    this.el.innerHTML = `<canvas width="${N}" height="${N}" style="display:block;width:100%;height:100%;image-rendering:pixelated"></canvas><i style="position:absolute;left:20%;top:22%;width:60%;height:72%;pointer-events:auto;cursor:pointer"></i>`;
    this.g = this.el.firstChild.getContext('2d'); this.hit = this.el.lastChild;
    this.hit.onclick = () => this.poke();
    this.k = k; this.pos = {x:0, y:0, space:'world'};
    if (at) this.put(at);
    this.loop = this.resting();
    const on = (name, f) => document.addEventListener(name, (e) => f(e.detail || {}));
    on('mallee:typing', (d) => { this.typing = !!d.on; });
    on('mallee:pause', (d) => d.on ? this.stop() : this.start());
    document.addEventListener('visibilitychange', () => this.wind());
    if (!pic.complete) pic.addEventListener('load', () => this.draw(true));
    this.draw(true); this.wind();
  }
  get k() { return this._k; }
  set k(k) { this._k = k; this.el.style.width = this.el.style.height = N*k+'px'; if (this.pos) this.paint(); }

  // ---- orders
  go(name) {                                     // from where it is; an older order ends here
    this.drop();
    return this.order(() => this.travel(name), () => this.arrive(this.route(this.pos, name).at(-1)));
  }
  do(name, opts = {}) {
    if (!(name in STILL)) { console.warn('koala: no such thing as', name); return Promise.resolve(false); }
    if (opts.now) this.drop();
    if (opts.face) return this.order(() => this.turned(opts.face, this[name](opts)), () => { this.face = opts.face; this.calmly(name, opts); });
    return this.order(() => this[name](opts), () => this.calmly(name, opts));
  }
  look(x, y) { this.gaze = x === undefined ? undefined : [x, y]; if (this.calm || !this.running) this.draw(); }
  rest(name) { this.mode = name; if (name === 'hold') this.onStem = true; this.loop = this.resting(); if (this.calm) this.still(name); }
  put(name) { const p = this.place(name); this.pos = {x:p.x, y:p.y, space:p.space || 'world'}; this.lean = p.lean || [0, 0]; this.tilt = ''; this.face = p.face || this.face; this.paint(); }
  still(name) { this.loop = undefined; this.off = [0, 0]; this.anchor = FOOT; this.up = false; this.show(this.onStem && name === 'idle' ? 'hold' : STILL[name] || name, EYES[name]); this.paint(); }
  stop() { this.running = false; this.wind(); }
  start() { this.running = true; this.wind(); }
  poke() { return /sleep/.test(this.mode) ? this.do('wake', {now:true}) : this.busy ? undefined : this.do('surprised').then(() => this.do('pleased')); }
  calmly(name, o) { if (name === 'hold') this.onStem = true; if (/^(sit|wait|sleep)$/.test(name)) { this.onStem = false; this.lean = [0, 0]; if (o.fork !== undefined) this.tilt = o.fork ? 'f' : ''; } if (/^(sit|wait|sleep|hold)$/.test(name)) this.mode = name; if (name === 'wake') this.mode = 'sit'; if (!(name === 'peep' && o.edge)) this.still(name); }

  // ---- the clock: one tick a frame, none when paused, hidden, or with reduced motion
  order(make, calm) {
    if (this.calm) { calm(); return Promise.resolve(true); }
    return new Promise((done) => { this.queue.push({make, done}); this.wind(); });
  }
  drop() { this.glance = undefined; const old = [this.now, ...this.queue].filter(Boolean); this.now = undefined; this.queue = []; this.off = [0, 0]; if (!this.hugs) this.anchor = FOOT; this.up = false; old.forEach((o) => o.done(false)); }
  get hugs() { return !!this.held && /^(hold|climb)/.test(this.frame); }                      // the picture on show is drawn from the stem and has its own anchor
  get busy() { return !!(this.now || this.queue.length); }
  wind() {
    const go = this.running && !this.calm && !document.hidden && (this.busy || this.seen !== false);
    if (go && !this.timer) this.timer = setInterval(() => this.tick(), 1000/this.fps);
    if (!go && this.timer) { clearInterval(this.timer); this.timer = undefined; }
  }
  tick() {
    if (this.typing) return;                     // someone writes: not a hair moves
    if (!this.now && this.queue.length) { this.now = this.queue.shift(); this.now.run = this.now.make(); }
    if (this.now) {
      const mine = this.now; if (!mine.run.next().done) return;
      if (this.now === mine) { this.now = undefined; this.loop = this.resting(); mine.done(true); }
      if (this.queue.length) return;
    }
    (this.loop ||= this.resting()).next(); if (this.seen === false) this.wind();
  }

  // ---- drawing
  show(frame, eyes = 'open') { this.frame = frame; this.eyes = eyes; this.draw(); }
  draw(force) {
    let dx = 0, dy = 0;
    if (this.gaze && this.eyes === 'open' && this.box) {
      const [l, t] = this.box, x = this.gaze[0]-l-23.5*this.k, y = this.gaze[1]-t-22*this.k, far = 10*this.k;
      dx = Math.abs(x) > far ? Math.sign(x)*(this.face < 0 ? -1 : 1) : 0; dy = Math.abs(y) > far*1.5 ? Math.sign(y) : 0;
    } else if (this.glance && this.eyes === 'open') [dx, dy] = this.glance;
    if (this.frame.startsWith('hold') || this.frame === 'climb') return this.hug(dx, dy, force);
    if (this.held && this.anchor === this.held.anchor) this.anchor = FOOT;
    const name = DATA.at[this.frame+this.tilt] ? this.frame+this.tilt : this.frame, key = [name, this.eyes, dx, dy, this.face, this.up].join(); if (key === this.key && !force) return; this.key = key;
    const g = this.g; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, N, N);
    const at = DATA.at[name]; if (!at) return;
    g.setTransform(this.face < 0 ? -1 : 1, 0, 0, this.up ? -1 : 1, this.face < 0 ? N-1 : 0, this.up ? N : 0);
    g.drawImage(pic, at[0]%DATA.cols*N, Math.floor(at[0]/DATA.cols)*N, N, N, 0, 0, N, N);
    if (at[1]) {
      if (at[1] === 's') dx = Math.min(dx, 0);
      g.fillStyle = LINE;
      const top = this.frame.startsWith('up') ? 40 : N, left = this.frame.startsWith('out') ? 12 : 0;      // eyes stay behind the edge too
      for (const [x, y] of DATA.eyes[at[1]][this.eyes]) if (y+at[3]+dy < top && x+at[2]+dx >= left) g.fillRect(x+at[2]+dx, y+at[3]+dy, 1, 1);
    }
  }
  // Holding on to a stem. held: {path, s, w, turn}: path is the stem's middle from the bottom up, s how far up it is, w how thick; turn 0 climbs, 1 sits
  hug(dx, dy, force) {
    const h = this.held ||= {path:[[this.pos.x, this.pos.y+40], [this.pos.x, this.pos.y-40]], s:40, w:4}, {path, reach = [], s, turn = 0, fork} = h, f = this.face, look = this.frame !== 'climb', y1 = this.frame === 'holdb' ? 1 : 0;
    const key = ['hug', s, turn, look, y1, this.eyes, dx, dy, f, this.pos.x, this.pos.y].join(); if (key === this.key && path === this.drawn && !force) { this.anchor = h.anchor; return; } this.key = key; this.drawn = path;
    const len = this.lengths(path), P = (d) => this.beyond(path, len, d), thick = (d) => (typeof h.w === 'function' ? h.w(d) : d > len.at(-1) ? h.w*.6 : h.w)/2, half = thick(Math.min(s, len.at(-1))), a = P(s-2), b = P(s+14), l = Math.hypot(b[0]-a[0], b[1]-a[1]) || 1, u = [(b[0]-a[0])/l, (b[1]-a[1])/l], n = [u[1]*f, -u[0]*f];
    const from = (along, off) => [a[0]+u[0]*(along+2)+n[0]*off, a[1]+u[1]*(along+2)+n[1]*off], o = [this.pos.x, this.pos.y], sat = (x, y) => [o[0]+x*f, o[1]+y];
    const hip = mix(from(3, half+5.5), sat(0, -10), turn), chest = mix(from(12, half+5), sat(0, -14), turn), head = mix(from(19, half+11), sat(0, -25), turn);
    const back = new Uint8Array(N*N), g = new Uint8Array(N*N), rest = [fork ? sat(20, -25) : sat(3, -6), sat(-4, -3), sat(-6, -6), sat(4, -3)];
    const line = reach.length ? path.concat(reach) : path, long = reach.length ? this.lengths(line) : len, paws = (this.grips = this.steps(line, long, s, thick)).map((p, i) => ({...p, at:mix(p.tip, rest[i], turn).map(Math.round)}));
    const kind = look ? 'f' : 's', art = DATA.heads[kind], wide = art[0].length/2+1, high = art.length/2+1;      // the picture lies round what is in it
    const A = this.anchor = h.anchor = [0, 1].map((k) => { const v = [[hip, 9+2*turn], [chest, 8], [head, k ? high : wide], ...paws.map((p) => [p.at, 4])].map(([q, r]) => [(q[k]-o[k])*(k ? 1 : f), r]); const low = Math.min(...v.map(([q, r]) => q-r)); return Math.round(Math.max(23.5-(low+Math.max(...v.map(([q, r]) => q+r)))/2, k ? -low : 0)); });
    const L = (q) => [(q[0]-o[0])*f+A[0], q[1]-o[1]+A[1]], R = (q) => L(q.map(Math.round)), H = R(hip), C = R(chest); for (const p of paws) p.at = L(p.at);
    const bent = (p, q, k) => [p, [(p[0]+q[0])/2+u[0]*f*k, (p[1]+q[1])/2+u[1]*k], q];                  // knees up, elbows down
    const front = turn > .5; if (!front) for (const p of paws) if (!p.near) lay(back, limb(...bent(p.front ? C : H, p.at, p.front ? -2 : 2)), 4);
    rim(back); const strip = new Set(); for (let d = -20; d < 40; d += .5) blob(strip, ...L(this.beyond(line, long, s+d)), Math.max(.8, thick(s+d))); for (const i of strip) back[i] = 0;   // they are behind the stem
    lay(g, blob(blob(blob(blob(new Set(), H[0]-2*turn, H[1], 7.4+.8*turn), H[0]+2*turn, H[1], 7.4+.8*turn), ...C, 6.4+turn), (H[0]+C[0])/2, (H[1]+C[1])/2, 7), 1);
    const leg = (p) => { lay(g, limb(...bent(H, p.at, 2*(1-turn))), 1); if (turn < .7) lay(g, blob(new Set(), ...H, 4.4), 1, false); else { lay(g, blob(blob(new Set(), p.at[0]-1, p.at[1], 3.3), p.at[0]+1, p.at[1], 3.3), 1); for (const [x, y] of [[-1, 0], [0, 0], [1, 0], [-2, -2], [0, -2], [2, -2]]) g[(p.at[1]+y)*N+p.at[0]+x] = 4; } };
    if (front) { lay(g, limb([C[0]-8*turn, C[1]+1], mix(C, L(sat(-9, -9)), turn), paws[2].at), 1); leg(paws[1]); }
    leg(paws[3]);
    const [hx, hy] = R(head), x0 = hx-(art[0].length >> 1), y0 = hy-(art.length >> 1)+y1, set = new Map();
    art.forEach((row, j) => { for (let i = 0; i < row.length; i++) if (row[i] !== '.' && x0+i >= 0 && x0+i < N && y0+j >= 0 && y0+j < N) set.set((y0+j)*N+x0+i, CODE[row[i]]); });
    lay(g, new Set(set.keys()), 1); for (const [i, v] of set) g[i] = v;
    { const [a, e, z] = bent([C[0], C[1]+1], paws[0].at, -4); lay(g, limb([a[0]+7*turn, a[1]], mix(e, L(sat(...(fork ? [15, -16] : [9, -9]))), turn), z), 1); }                           // the near arm, under its chin and over the stem
    rim(g); const im = this.sheet ||= this.g.createImageData(N, N), px = new Uint32Array(im.data.buffer);
    for (let i = 0; i < N*N; i++) px[f < 0 ? i-i%N+N-1-i%N : i] = INK[g[i] || back[i]];
    for (const [x, y] of DATA.eyes[kind][this.eyes]) { const i = (y+y0+dy)*N+x+x0+(look ? dx : Math.min(dx, 0)); if (g[i] === 1) px[f < 0 ? i-i%N+N-1-i%N : i] = INK[3]; }
    this.g.putImageData(im, 0, 0);
  }
  // where the paws are at s: planted on the stem until the body has gone far enough, then one lets go and takes a new hold
  steps(path, len, s, thick) {
    const all = len.at(-1), on = (d) => Math.max(0, Math.min(all, d));
    return PAWS.map(({ahead, turn, front, near}) => {
      const c = s/ROUND-turn, m = Math.floor(c), q = Math.max(0, (c-m-.75)*4), at = (k) => on(ahead+(k+turn+.375)*ROUND), a = at(m), b = at(m+1), holds = !q || a === b;
      const d = holds ? a : a+(b-a)*q, [x, y] = this.beyond(path, len, d), p = this.beyond(path, len, d-4), r = this.beyond(path, len, d+4), l = Math.hypot(r[0]-p[0], r[1]-p[1]) || 1, n = [(r[1]-p[1])/l*this.face, -(r[0]-p[0])/l*this.face], half = thick(d), lift = holds ? 0 : Math.sin(q*Math.PI)*(near ? 3 : 2), off = near ? lift : -half-lift, tip = [x+n[0]*off, y+n[1]*off];
      return {tip:near ? tip : [x-n[0]*(half+1+lift), y-n[1]*(half+1+lift)], x:Math.round(tip[0]), y:Math.round(tip[1]), near, front, on:holds};
    });
  }
  // The koala s pixels up the stem. No clock in it: the same s is the same picture, up and down
  climbAt(path, s, {w = 4, face, reach} = {}) {
    const len = this.lengths(path), a = this.beyond(path, len, s-4), b = this.beyond(path, len, s+16), [x, y] = this.beyond(path, len, s), lean = (b[0]-a[0])/20;
    this.face = face || (Math.abs(lean) > .15 ? Math.sign(lean) : this.face); this.held = {path, s, w, reach}; this.pos = {...this.pos, x:Math.round(x), y:Math.round(y)};
    this.onStem = true; this.mode = 'idle'; this.tilt = ''; this.lean = [0, 0]; if (!this.now) this.loop = this.resting(5); this.step('climb');
  }
  beyond(path, len, d) {                         // a point on the line; past its ends it goes straight on
    const all = len.at(-1); if (d >= 0 && d <= all) return this.at(path, len, d);
    const e = d < 0 ? 0 : all, p = this.at(path, len, e), q = this.at(path, len, d < 0 ? Math.min(all, 8) : Math.max(0, all-8)), l = Math.hypot(p[0]-q[0], p[1]-q[1]) || 1, m = Math.abs(d-e); return [p[0]+(p[0]-q[0])/l*m, p[1]+(p[1]-q[1])/l*m];
  }
  paint() {
    if (!this.screen) return;
    const k = this._k, [l, t] = this.screen(this.pos.x, this.pos.y, this.pos.space), [ax, ay] = this.anchor;
    const x = Math.round(l+(this.off[0]+this.lean[0]-Math.floor(this.face < 0 ? N-1-ax+(ax%1 ? .5 : 0) : ax))*k), y = Math.round(t+(this.off[1]+this.lean[1]-(this.up ? N-ay : ay))*k);
    this.box = [x, y]; this.el.style.transform = `translate3d(${x}px,${y}px,0)`;
    const seen = x > -N*k && y > -N*k && x < innerWidth && y < innerHeight;
    if (seen !== this.seen) { this.seen = seen; this.wind(); }
  }
  step(frame, eyes, off = [0, 0]) { this.off = off; this.show(frame, eyes); this.paint(); }

  // ---- getting about
  *turned(face, then) { if (face !== this.face) { if (!this.onStem) { this.step('stand', 'shut'); yield; } this.face = face; } yield* then; }
  *rise(stem) {                                  // up from sitting or sleep, before it goes anywhere
    if (this.mode === 'sleep') yield* this.wake({});
    else if (/sit|wait/.test(this.mode) && !this.onStem && !stem) { this.step('crouch'); yield; yield; }
    this.mode = 'idle';
  }
  *travel(name) {
    yield* this.rise();
    for (const leg of this.route(this.pos, name)) yield* this.follow(leg);
    const p = this.place(name); if (p && p.face && p.face !== this.face) yield* this.turned(p.face, []);
  }
  into(space) {                                  // the same spot, counted in the space it goes to
    if (space === undefined || space === this.pos.space) return;
    const [l, t] = this.screen(this.pos.x, this.pos.y, this.pos.space), [a, b] = this.screen(0, 0, space);
    this.pos = {x:Math.round((l-a)/this._k), y:Math.round((t-b)/this._k), space};
  }
  // Along a line of any slope: path is a list of [x, y], from where it is to where it goes; w is how thick the line is.
  // Upright where the line is flat; where it is steep it hugs the line and climbs.
  // hold: it climbs from 20 degrees on. stride 2: in a hurry, 3 pixels a picture in place of 2
  along(path, opts = {}) { this.drop(); return this.order(() => this.follow({path, ...opts}), () => this.arrive({path, ...opts})); }
  arrive(leg) {                                  // at the end of a way at once, for those who want no motion
    if (leg) { const {path, w = 0, space, hold, reach} = leg, len = this.lengths(path), g = this.gait(path, len, 1e9, false, hold), up = path.at(-1)[1] <= path[0][1], [x, y] = path.at(-1); this.pos = {x, y, space:space || this.pos.space}; this.face = g.face || this.face; this.onStem = g.steep; this.tilt = g.tilt; this.lean = this.hang(w); if (g.steep) this.climbAt(up ? path : [...path].reverse(), up ? len.at(-1) : 0, {w, reach, face:this.face}); }
    this.mode = 'idle'; this.still('idle');
  }
  lengths(path) { let sum = 0; return path.map((p, i) => i ? sum += Math.hypot(p[0]-path[i-1][0], p[1]-path[i-1][1]) : 0); }
  at(path, len, s) { let i = 1; while (i < len.length-1 && len[i] < s) i++; const u = Math.max(0, Math.min(1, (s-len[i-1])/(len[i]-len[i-1] || 1))), a = path[i-1], b = path[i]; return [a[0]+(b[0]-a[0])*u, a[1]+(b[1]-a[1])*u]; }
  gait(path, len, s, was, hold) {                      // how steep the line is around here, and which side is up
    const all = len.at(-1), a = this.at(path, len, Math.max(0, Math.min(s, all)-7)), b = this.at(path, len, Math.min(all, s+7)), dx = b[0]-a[0], dy = b[1]-a[1];
    const deg = Math.atan2(Math.abs(dy), Math.abs(dx))*57.3, steep = deg > (hold ? was ? 15 : 20 : was ? 44 : 54);
    const t = Math.abs(steep ? dx/(dy || 1) : dy/(dx || 1)), n = t < .17 ? 0 : t < .55 ? 1 : 2;
    return {steep, tilt:steep || !n ? '' : (dy < 0 ? 'u' : 'd')+n, face:Math.abs(dx) < .5 ? 0 : steep ? Math.sign(dx)*(dy < 0 ? 1 : -1) : Math.sign(dx)};
  }
  hang(w) { return [0, this.onStem ? 0 : -Math.round((typeof w === 'function' ? w(0) : w)/2)]; }
  *follow({path, w = 0, space, hold = false, stride = 1, reach}) {
    const len = this.lengths(path), all = len.at(-1), up = path.at(-1)[1] <= path[0][1], stem = up ? path : [...path].reverse(), sat = /sit|wait/.test(this.mode), first = this.gait(path, len, 0, this.onStem, hold); let s = 0, i = 0;
    const climb = (d) => this.climbAt(stem, up ? d : all-d, {w, reach, face:first.face && Math.abs(path.at(-1)[0]-path[0][0]) > all*.15 ? 0 : this.face});
    this.into(space); yield* this.rise(first.steep);
    if (Math.hypot(path[0][0]-this.pos.x, path[0][1]-this.pos.y) > 8) console.warn('koala: this path does not start where I am', path[0], this.pos);
    if (sat && first.steep) for (const turn of [.8, .55, .25]) { climb(0); Object.assign(this.held, {turn, fork:this.forked}); this.step('hold'); yield; }
    const settle = () => { const want = this.hang(w); this.lean = this.lean.map((v, j) => v+Math.max(-3, Math.min(3, want[j]-v))); return this.lean.every((v, j) => v === want[j]); };
    while (s < all) {
      const g = this.gait(path, len, s, this.onStem, hold);
      if (g.steep) { s = Math.min(all, s+(stride > 1 ? 3 : 2)); climb(s); yield; continue; }
      if (this.onStem) { this.onStem = false; this.held = undefined; this.anchor = FOOT; i = 0; }
      this.tilt = g.tilt; if (g.face && g.face !== this.face) { this.step('stand', 'shut'); yield; this.face = g.face; }
      s = Math.min(all, s+2); const [x, y] = this.at(path, len, s); this.pos.x = Math.round(x); this.pos.y = Math.round(y); settle(); this.step('walk'+i%8); i++; yield;
    }
    while (!this.onStem && !settle()) { this.step('walk2'); yield; }
  }
  // ---- what it can do. A yield is one frame
  *keep(n, frame, eyes, off) { this.step(frame, eyes, off); for (let i = 0; i < n; i++) yield; }
  get base() { return this.onStem ? 'hold' : /sit|wait/.test(this.mode) ? 'sit' : 'stand'; }
  *idle() { this.mode = 'idle'; yield; }
  *look() { const b = this.base; for (const g of [[-1, 0], [1, 0], [0, 0]]) { this.glance = g; yield* this.keep(7, b); } this.glance = undefined; }
  *wave({times:n = 3} = {}) {
    yield* this.rise();
    for (let i = 0; i < n; i++) for (const f of [0, 1, 2, 1]) yield* this.keep(f === 1 ? 1 : 2, 'wave'+f, i ? 'happy' : 'open');
  }
  *hold() { this.onStem = true; this.mode = 'hold'; yield; }
  *sit({fork = false} = {}) {                     // fork: in a fork, its feet round the stem and an arm on the twig
    if (/sit|wait/.test(this.mode)) { this.mode = 'sit'; return; }
    if (this.onStem) {                           // it looks round to you and moves over on to the wood, paw by paw
      yield* this.keep(2, 'hold'); const h = this.held; h.fork = fork; for (const turn of [.2, .4, .6, .8, 1]) { h.turn = turn; yield* this.keep(1, 'hold'); }
      this.onStem = false; this.held = undefined; this.anchor = FOOT;
    } else { if (this.mode !== 'sleep') yield* this.keep(2, 'crouch'); this.tilt = fork ? 'f' : ''; yield* this.keep(1, 'nod1'); }
    this.tilt = fork ? 'f' : ''; this.forked = fork; this.mode = 'sit'; yield* this.keep(2, 'sitb'); yield* this.keep(1, 'sit');
  }
  *wait(o) { yield* this.sit(o); this.mode = 'wait'; }      // sits with its eyes wide open, on you
  *yawn() { if (this.mode !== 'sit') yield* this.sit(); yield* this.keep(3, 'yawn1'); yield* this.keep(10, 'yawn2', 'shut'); yield* this.keep(2, 'yawn1', 'shut'); yield* this.keep(3, 'sit'); }
  *sleep() {
    if (this.mode === 'sleep') return; yield* this.sit();
    yield* this.keep(6, 'sit', 'shut'); yield* this.keep(5, 'nod1', 'shut'); yield* this.keep(2, 'sit'); yield* this.keep(5, 'nod1', 'shut'); this.mode = 'sleep'; yield* this.keep(4, 'sleep', 'shut');
  }
  *wake() { if (this.mode !== 'sleep') return; yield* this.keep(4, 'nod1', 'shut'); yield* this.keep(3, 'sit', 'shut'); yield* this.keep(5, 'sit', 'wide'); this.mode = 'sit'; yield* this.keep(2, 'sit', 'shut'); yield* this.keep(3, 'sit'); }
  *surprised() {
    const b = this.base; if (b !== 'stand') { yield* this.keep(1, b, 'wide', [0, -2]); yield* this.keep(8, b, 'wide'); return; }
    yield* this.keep(1, 'air', 'wide', [0, -3]); yield* this.keep(1, 'air', 'wide', [0, -4]); yield* this.keep(1, 'air', 'wide', [0, -2]); yield* this.keep(8, 'stand', 'wide');
  }
  *pleased({times:n = 2} = {}) {
    if (this.onStem) { for (let i = 0; i < n*2; i++) { yield* this.keep(2, 'holdb', 'happy'); yield* this.keep(2, 'hold', 'happy'); } return; }
    if (/sit|wait/.test(this.mode)) { this.mode = 'sit'; for (let i = 0; i <= n; i++) { yield* this.keep(1, 'sitb', 'happy'); for (const h of [2, 3, 2]) yield* this.keep(1, 'sit', 'happy', [0, -h]); yield* this.keep(1, 'sitb', 'happy'); } yield* this.keep(8, 'sit', 'happy'); return; }
    yield* this.rise();
    for (let i = 0; i < n; i++) { yield* this.keep(2, 'crouch', 'happy'); for (const h of [3, 5, 6, 5, 3]) yield* this.keep(1, 'air', 'happy', [0, -h]); }
    yield* this.keep(2, 'crouch', 'happy'); yield* this.keep(8, 'stand', 'happy');
  }
  // Behind something the world draws over it: it leans out sideways. With an edge it comes out from there by itself, and is gone again
  *peep({edge, hold:n = 12, out = 19, stay = false} = {}) {
    if (!edge) {
      const f = this.face, way = [.3, .6, .85, 1].map((u) => [Math.round(out*u)*f, 0]);
      for (const o of way) yield* this.keep(2, 'peer', 'open', o);
      yield* this.keep(n >> 1, 'peer', 'open', way[3]); yield* this.keep(2, 'peer', 'shut', way[3]); yield* this.keep(n >> 1, 'peer', 'open', way[3]);
      if (stay) { this.pos.x += way[3][0]; this.off = [0, 0]; return; }
      for (const o of way.slice(0, 3).reverse()) yield* this.keep(1, 'peer', 'open', o);
      return;
    }
    const side = edge === 'left' || edge === 'right', f = side ? 'out' : 'up';
    this.anchor = side ? OUT : UP; this.up = edge === 'bottom'; if (side) this.face = edge === 'left' ? -1 : 1;
    yield* this.keep(3, f+0); yield* this.keep(2, f+1); this.glance = [1, 0]; yield* this.keep(6, f+2); this.glance = [-1, 0]; yield* this.keep(5, f+2); this.glance = undefined;
    yield* this.keep(n, f+3); yield* this.keep(2, f+3, 'shut'); yield* this.keep(4, f+3);
    if (stay) { this.mode = 'peeping'; return; }
    yield* this.keep(2, f+2); yield* this.keep(1, f+1); yield* this.keep(1, f+0);
    this.show('none'); this.mode = 'away'; this.anchor = FOOT; this.up = false;
  }

  // ---- at rest: it breathes slowly, blinks now and then, and nothing else
  *resting(wait = 0) {
    while (wait--) yield;
    const pairs = {stand:['stand', 'breathe', 14], hold:['hold', 'holdb', 14], sit:['sit', 'sitb', 16], sleep:['sleep', 'sleepb', 18]};
    if (this.mode === 'peeping') { while (true) { this.show(this.frame); yield; } }
    if (this.mode === 'away') { while (true) { this.show('none'); yield; } }
    let blink = 20+Math.random()*30 | 0;
    for (let i = 0; ; i++) {
      const asleep = this.mode === 'sleep', b = asleep ? 'sleep' : this.base, [a, c, n] = pairs[b] || [b, b, 1];
      if (--blink < -1) blink = 25+Math.random()*40 | 0;
      this.step(i%(2*n) < n ? a : c, asleep || blink < 0 ? 'shut' : this.mode === 'wait' ? 'wide' : 'open'); yield;
    }
  }
}
Koala.STILL = STILL;
window.Koala = Koala;
})();
