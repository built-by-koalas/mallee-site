// The koala. Written by src/make.py from src/actor.js: the sheet and the table of frames are put in there.
// The world says where places are and how to get there (see world/INTERFACE.md); this file knows how the koala moves.
// A frame is 48 by 48, looking right. The point between its feet is column 23, the top of row 44.
// Walks are drawn for five slopes: this.tilt picks one. On a stem there are no ready pictures: hug() draws the koala from the stem's own line.
(() => {
const SHEET = "data:image/png;base64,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", DATA = {"cols":12,"at":{"stand":[0,"f",8,8],"breathe":[1,"f",8,9],"peer":[2,"f",9,8],"walk0":[3,"s",12,9],"walk1":[4,"s",12,9],"walk2":[5,"s",12,8],"walk3":[6,"s",12,8],"walk4":[7,"s",12,9],"walk5":[8,"s",12,9],"walk6":[9,"s",12,8],"walk7":[10,"s",12,8],"walk0u1":[11,"s",13,9],"walk1u1":[12,"s",13,9],"walk2u1":[13,"s",13,8],"walk3u1":[14,"s",13,8],"walk4u1":[15,"s",13,9],"walk5u1":[16,"s",13,9],"walk6u1":[17,"s",13,8],"walk7u1":[18,"s",13,8],"walk0u2":[19,"s",14,9],"walk1u2":[20,"s",14,9],"walk2u2":[21,"s",14,8],"walk3u2":[22,"s",14,8],"walk4u2":[23,"s",14,9],"walk5u2":[24,"s",14,9],"walk6u2":[25,"s",14,8],"walk7u2":[26,"s",14,8],"walk0d1":[27,"s",11,9],"walk1d1":[28,"s",11,9],"walk2d1":[29,"s",11,8],"walk3d1":[30,"s",11,8],"walk4d1":[31,"s",11,9],"walk5d1":[32,"s",11,9],"walk6d1":[33,"s",11,8],"walk7d1":[34,"s",11,8],"walk0d2":[35,"s",10,9],"walk1d2":[36,"s",10,9],"walk2d2":[37,"s",10,8],"walk3d2":[38,"s",10,8],"walk4d2":[39,"s",10,9],"walk5d2":[40,"s",10,9],"walk6d2":[41,"s",10,8],"walk7d2":[42,"s",10,8],"wave0":[43,"f",8,8],"wave1":[44,"f",8,8],"wave2":[45,"f",8,8],"sitf":[46,"f",8,9],"sitbf":[47,"f",8,10],"nod1f":[48,"f",8,11],"sleepf":[49,"f",7,13],"sleepbf":[50,"f",7,14],"yawn1f":[51,"f",8,9],"yawn2f":[52,"f",8,8],"sit":[53,"f",8,11],"sitb":[54,"f",8,12],"nod1":[55,"f",8,13],"sleep":[56,"f",7,15],"sleepb":[57,"f",7,16],"curl1":[58,"f",6,15],"curl2":[59,"f",5,18],"curl":[60,"f",4,19],"curlb":[61,"f",4,20],"yawn1":[62,"f",8,11],"yawn2":[63,"f",8,10],"crouch":[64,"f",8,11],"air":[65,"f",8,7],"up0":[66,"f",8,36],"up1":[67,"f",8,34],"up2":[68,"f",8,27],"up3":[69,"f",8,21],"out0":[70,"f",-12,12],"out1":[71,"f",-6,12],"out2":[72,"f",2,12],"out3":[73,"f",10,12]},"eyes":{"f":{"open":[[11,10],[10,11],[11,11],[19,10],[20,11],[19,11]],"shut":[[10,11],[11,11],[19,11],[20,11]],"happy":[[10,10],[9,11],[11,11],[20,10],[19,11],[21,11]],"wide":[[10,9],[11,9],[10,10],[11,10],[10,11],[11,11],[19,9],[20,9],[19,10],[20,10],[19,11],[20,11]]},"s":{"open":[[16,9],[16,10],[15,10]],"shut":[[15,10],[16,10]],"happy":[[15,9],[14,10],[16,10]],"wide":[[15,8],[16,8],[15,9],[16,9],[15,10],[16,10]]}},"heads":{"f":["....kkkk...............kkkk....","..kkkkkkk.............kkkkkkk..",".kkkkkkkkk..kkkkkkk..kkkkkkkkk.",".kkkdddkkkkkkkkkkkkkkkkkdddkkk.","kkkdddddkkkkkkkkkkkkkkkdddddkkk","kkddddddkkkkkkkkkkkkkkkddddddkk","kkdddddkkkkkkkkkkkkkkkkkdddddkk","kkdddddkkkkkkkkkkkkkkkkkdddddkk",".kkdddkkkkkkkkkkkkkkkkkkkdddkk.",".kkkddkkkkkkkkkkkkkkkkkkkddkkk.","..kkkkkkkkkkkkdddkkkkkkkkkkkk..","...kkkkkkkkkkdnnndkkkkkkkkkk...","......kkkkkkkdnnndkkkkkkk......","......kkkkkkkdnnndkkkkkkk......","......kkkkkkkdnnndkkkkkkk......","......kkkkkkkdnnndkkkkkkk......",".......kkkkkkdnnndkkkkkk.......",".......kkkkkkkdddkkkkkkk.......","........kkkkkkkkkkkkkkk........",".........kkkkkkkkkkkkk.........","............kkkkkkk............"],"s":["....kkkkk................","..kkkkkkkkk..............",".kkkkkkkkkkk.kkkk........",".kkkdddkkkkkkkkkkkk......","kkkdddddkkkkkkkkkkkk.....","kkddddddkkkkkkkkkkkkk....","kkddddddkkkkkkkkkkkkk....","kkkdddddkkkkkkkkkkkkkk...",".kkkdddkkkkkkkkkkkkkkk...","..kkkkkkkkkkkkkkkkkkkk...","...kkkkkkkkkkkkkkkkkkddd.","....kkkkkkkkkkkkkkkkdnnnd",".....kkkkkkkkkkkkkkkdnnnd",".....kkkkkkkkkkkkkkkdnnnd",".....kkkkkkkkkkkkkkkdnnnd",".....kkkkkkkkkkkkkkkdnnnd","......kkkkkkkkkkkkkkkddd.","......kkkkkkkkkkkkkddkk..",".......kkkkkkkkkkkkkkk...",".........kkkkkkkkkkk....."]}}, N = 48, LINE = '#131916', FACE = '#F4EFE6';
const FOOT = [23.5, 44], UP = [23.5, 40], OUT = [12, 36];                     // what stands on the place: the feet, or an edge
const STILL = {idle:'stand', peep:'out2', look:'stand', wave:'wave1', sit:'sit', wait:'sit', yawn:'yawn2', sleep:'sleep', wake:'sit', surprised:'stand', pleased:'air', hold:'hold',};
const EYES = {sleep:'shut', yawn:'shut', pleased:'happy', surprised:'wide', wait:'wide'};
const times = (n, f) => Array.from({length:n}, (_, i) => f(i));
const pic = new Image(); pic.src = SHEET;

// ---- a small pencil for the climb: 0 nothing, 1 fur, 2 nose, 3 line, 4 fur in the shade
const INK = [0, 0xffe6eff4, 0xff466ad6, 0xff161913, 0xffb6c7cf, 0xff889efa, 0xff4153e6], CODE = {k:1, n:2, d:3, s:4}, NEXT = [1, -1, N, -N];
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
  still(name) { this.loop = undefined; this.off = [0, 0]; this.anchor = FOOT; this.up = false; this.show(this.onStem && name === 'idle' ? 'hold' : name === 'sleep' ? this.asleep : STILL[name] || name, EYES[name]); this.paint(); }
  stop() { this.running = false; this.wind(); }
  start() { this.running = true; this.wind(); }
  poke() { return /sleep/.test(this.mode) ? this.do('wake', {now:true}) : this.busy ? undefined : this.do('surprised').then(() => this.do('pleased')); }
  calmly(name, o) { this.curled = name === 'sleep' && !!o.curled; if (name === 'hold') this.onStem = true; if (/^(sit|wait|sleep)$/.test(name)) { this.onStem = false; this.lean = [0, 0]; if (o.fork !== undefined) this.tilt = o.fork ? 'f' : ''; } if (/^(sit|wait|sleep|hold)$/.test(name)) this.mode = name; if (name === 'wake') this.mode = 'sit'; if (!(name === 'peep' && o.edge)) this.still(name); }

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
    const long = name.startsWith('curl'); this.hit.style.width = long ? '76%' : '60%'; this.hit.style.left = long && this.face < 0 ? '4%' : '20%';      // its back can be clicked too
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
    // A red neckerchief follows the shoulders as the koala climbs.
    if (this.el.id === 'koala') {
      const [x, y] = C.map(Math.round);
      for (let j = 0; j < 3; j++) for (let i = -6; i <= 6; i++) {
        const at = (y+j)*N+x+i;
        if (g[at] === 1) g[at] = j ? 6 : 5;
      }
      if (look) for (const x of [7, 21]) for (let i = 0; i < 3; i++) {
        const at = (y0+13)*N+x0+x+i;
        if (set.get(at) === 1) set.set(at, 5);
      }
    }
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
  *sleep({curled = false} = {}) {                 // curled: on its side, its head on its arm; only where there is flat ground, 45 pixels of it
    if (this.mode === 'sleep') return; yield* this.sit();
    yield* this.keep(6, 'sit', 'shut'); yield* this.keep(5, 'nod1', 'shut'); yield* this.keep(2, 'sit'); yield* this.keep(5, 'nod1', 'shut'); this.mode = 'sleep'; this.curled = curled; yield* this.roll('curl1', 'curl2', 'curlb'); yield* this.keep(4, this.asleep, 'shut');
  }
  get asleep() { return this.curled ? 'curl' : 'sleep'; }
  *roll(...frames) { if (this.curled) for (const f of frames) yield* this.keep(2, f, 'shut'); }      // down on to its side, and up again
  *wake() { if (this.mode !== 'sleep') return; yield* this.roll('curlb', 'curl2', 'curl1'); this.curled = false; yield* this.keep(4, 'nod1', 'shut'); yield* this.keep(3, 'sit', 'shut'); yield* this.keep(5, 'sit', 'wide'); this.mode = 'sit'; yield* this.keep(2, 'sit', 'shut'); yield* this.keep(3, 'sit'); }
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
    const pairs = {stand:['stand', 'breathe', 14], hold:['hold', 'holdb', 14], sit:['sit', 'sitb', 16], sleep:['sleep', 'sleepb', 18], curl:['curl', 'curlb', 18]};
    if (this.mode === 'peeping') { while (true) { this.show(this.frame); yield; } }
    if (this.mode === 'away') { while (true) { this.show('none'); yield; } }
    let blink = 20+Math.random()*30 | 0;
    for (let i = 0; ; i++) {
      const asleep = this.mode === 'sleep', b = asleep ? this.asleep : this.base, [a, c, n] = pairs[b] || [b, b, 1];
      if (--blink < -1) blink = 25+Math.random()*40 | 0;
      this.step(i%(2*n) < n ? a : c, asleep || blink < 0 ? 'shut' : this.mode === 'wait' ? 'wide' : 'open'); yield;
    }
  }
}
Koala.STILL = STILL;
window.Koala = Koala;
})();
