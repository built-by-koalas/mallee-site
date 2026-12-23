// The tree as a game. Loaded once the page stands, so that Play begins at once. Each branch is an agent at work. One asks, the koala leaps there branch by branch, and as it lands the next one asks. A leap away from who asks costs what an answer gives.
// Three that gave up: the koala falls asleep. The crown that grew is the score.
// The rules know no page: Rules() counts seconds, moves the koala from branch to branch and says what happened. check_game.mjs plays them without a browser.
const LEAP = .12, STEP = .18, FALL = 1.1, BLIND = 15;      // seconds: from a branch to the next, how long an agent allows for that, down to the root and up again. From so many answers on nobody shows who asks next
window.Rules = (rnd = Math.random) => ({
  leaves:0, done:0, missed:0, row:0, over:false, lo:1, hi:3,           // done: answers, row: answers without a miss or a fall, lo..hi: the branches that are awake
  at:2, to:undefined, air:0, down:0, sat:0, kept:0, ask:undefined, soon:3, wait:.6, late:[],      // late: what a press did, told by the next tick
  get worth() { return this.row < 5 ? 1 : this.row < 12 ? 2 : 3; },       // leaves for the next answer
  room() { return this.done || this.missed ? Math.max(.3, 2.4*Math.pow(.955, this.done)) : 5; },
  get sit() { return Math.max(.8, 1.5-.02*this.done); },      // seconds a branch carries the koala    // seconds an agent waits beyond the shortest way there; the first one waits for everybody
  way(n) { return Math.abs(n-(this.to ?? this.at))*STEP+this.air+this.down; },
  // who asks after n: mostly not the neighbour; later now and then from one end to the other
  after(n) { const all = []; for (let i = this.lo; i <= this.hi; i++) if (i !== n) all.push(i, ...(Math.abs(i-n) > 1 ? [i, i] : [])); return this.done >= 10 && n%4 === 0 && rnd() < .3 ? 4-n : all[Math.floor(rnd()*all.length)]; },
  // one press, one leap, at once: -1 left, 1 right. A press in the air lands it and leaps on; one in a fall is kept
  press(dir) { if (this.over) return; if (this.down) { this.kept = dir; return; } if (this.air) this.land(this.late); const n = this.at+dir; if (n < this.lo || n > this.hi) return;
    if (this.ask && Math.abs(this.ask.n-n) > Math.abs(this.ask.n-this.at)) { const lost = Math.min(this.leaves, this.worth); this.leaves -= lost; this.row = 0; this.late.push(['wrong', this.ask.n, lost]); } this.to = n; this.air = LEAP; this.sat = 0; },
  land(said) { this.air = 0; this.at = this.to; this.to = undefined; said.push(['on', this.at]); this.lands(said); },
  asks(said) { const n = this.soon, long = this.way(n)+this.room(); this.ask = {n, left:long, long}; this.soon = this.after(n); said.push(['asks', n], ['soon', this.soon]); this.lands(said); },
  // on a branch: who asks here is answered
  lands(said) { if (this.air || this.down || this.ask?.n !== this.at) return; const worth = this.worth; this.ask = undefined; this.leaves += worth; this.done++; this.row++; this.sat = 0; said.push(['answered', this.at, worth]);
    if (this.done === 2) said.push(['wakes', this.lo = 0]); if (this.done === 4) said.push(['wakes', this.hi = 4]); this.asks(said); },
  tick(dt) { const said = this.late.splice(0); if (this.over) return said;
    if (this.air) { if ((this.air -= dt) <= 0) this.land(said); }
    else if (this.down) { if ((this.down -= dt) <= 0) this.down = 0; }
    else if (this.done && (this.sat += dt) >= this.sit) { this.sat = 0; this.row = 0; this.down = FALL; said.push(['falls', this.at]); }
    if (this.ask) this.ask.left -= dt; else if ((this.wait -= dt) <= 0) this.asks(said);
    this.lands(said);
    if (this.ask?.left <= 0) { said.push(['missed', this.ask.n]); this.ask = undefined; this.row = 0; if (++this.missed === 3) { this.over = true; said.push(['over']); return said; } const here = this.to ?? this.at; if (this.soon === here) this.soon = this.after(here);   /* not where it sits: nobody is answered by waiting */ this.asks(said); }
    if (this.kept && !this.air && !this.down) { const dir = this.kept; this.kept = 0; this.press(dir); }
    return said; },
});
// home: what home.js lends
window.Game = home => { const {S, it, round, calm} = home, $ = q => document.querySelector(q), live = $('#live'), first = $('#first'), make = (tag, id, to) => to.appendChild(Object.assign(document.createElement(tag), {id})), clamp = v => Math.max(0, Math.min(1, v)), leaves = n => n === 1 ? '1 leaf' : `${n} leaves`;
let r, best = 0, clock = 0, pops = [], falls = [], cost = 0, sparks = [], trail = [], jolt = 0, flip = 0, ended = 0, beaten = false, squash = 0, glad = 0, costs = 0, typed = false; try { best = +localStorage.getItem('mallee-best') || 0; } catch {}
const css = make('style', 'playing', document.head), hud = make('div', 'score', $('.words')), row = make('b', 'row', it.el), body = it.el.firstChild; document.documentElement.classList.add('play');
css.textContent = `.play{touch-action:manipulation}.play #stage,.play #first{-webkit-user-select:none;user-select:none;-webkit-touch-callout:none}.play .install{-webkit-user-select:auto;user-select:auto}.play .win{outline-offset:-2px}
#score{position:absolute;left:0;right:0;top:0;text-align:center;font-size:44px;line-height:1.2;letter-spacing:-.02em;font-weight:500}#score i{font-style:normal;color:var(--ask);letter-spacing:.12em;margin-left:.5em;font-size:.8em}#score p{font-size:17px;line-height:44px;letter-spacing:0;margin:2px 0 0}#score button{font:inherit;font-weight:600;border:2px solid var(--ink);padding:0 22px;margin-left:16px;min-height:44px;line-height:36px}#score.end{top:-18px}
#row{position:absolute;left:50%;bottom:86%;transform:translateX(-50%);font:700 17px/1 var(--mono);color:var(--askt);background:var(--ground);padding:2px 4px}#row:empty{display:none}@media (min-width:981px){.play h1{opacity:0}}@media (min-width:1700px){#score{font-size:60px}#score.end{top:-24px}#row{font-size:24px}}@media (min-width:981px) and (max-width:1240px),(min-width:981px) and (max-height:790px){#score{font-size:36px}#score.end{top:-22px}}@media (max-width:980px){#score,#score.end{font-size:26px;top:var(--low)}}`;
const pop = (e, big, base = '') => { if (!calm) e.animate([{transform:`${base} scale(${big})`}, {transform:`${base} scale(1)`}], {duration:220, easing:'cubic-bezier(.2,1.6,.4,1)'}); }, shiver = e => { if (!calm) e.animate([0, -7, 6, -4, 2, 0].map(x => ({transform:`translateX(${x}px)`})), 240); };
// little leaves that fly off, n of them, from the koala
const burst = (n, wide) => { if (!calm) for (let i = 0; i < n; i++) { const a = -Math.PI*(.12+.76*(i+.5)/n), v = wide*(.7+.3*(i%3)); sparks.push({x:it.pos.x, y:it.pos.y, vx:Math.cos(a)*v, vy:Math.sin(a)*v, t:0, odd:i}); } };
const again = () => { home.go(); begin(); };
function tell() { hud.style.setProperty('--low', home.low()+'px'); row.textContent = r.over ? '' : cost ? '−'+cost : r.worth > 1 ? '×'+r.worth : ''; hud.className = r.over ? 'end' : '';
  if (!r.over) { hud.innerHTML = r.done || r.missed ? `${leaves(r.leaves)}<i role="img" aria-label="${r.missed} of 3 gave up">${'◆'.repeat(3-r.missed)}${'◇'.repeat(r.missed)}</i>` : matchMedia('(pointer:coarse)').matches ? 'Tap left or right to leap' : 'Click or ← → to leap'; return; }
  hud.innerHTML = `You kept ${r.hi-r.lo+1} agents busy<p>${leaves(r.leaves)}. ${gap()} <button type="button">Again</button></p>`; const b = hud.querySelector('button'); b.onclick = again; if (typed) b.focus({preventScroll:true}); }
const gap = () => beaten ? 'A new best' : best > r.leaves ? `${best-r.leaves} short of your best` : `Best ${best}`;
const sign = (s, c) => { home.tag(s, c); s.button.setAttribute('aria-label', `${s.name}, ${{'◆':'asks', '◇':'asks next', '●':'working'}[c]}`); };
function begin() { r = Rules(); pops = []; falls = []; sparks = []; trail = []; cost = jolt = flip = 0; beaten = false; for (const s of S) { s.state = 'work'; s.doneAt = Infinity; s.waits = false; s.left = s.low = undefined; s.lost = s.un = s.go = s.shake = 0; s.open = 0; s.wrote = calm ? .8 : .2+s.n*.13; Grow.full(s, 0); home.box(s); sign(s, '●'); }
  round.place(r.at, home.up()); sign(S[r.soon], '◇'); tell(); live.textContent = 'The game has begun. Click or arrow left and right: the koala leaps one branch. When an agent asks, get there before it gives up. A leap the wrong way costs leaves. A branch soon gives way. Escape ends it.'; }
const tap = b => { if (!calm) { b.g.v += 13; b.g.dirty = true; } };                                                               // the branch dips under it and swings back
// what was lost: the last tips of the crown let their leaves fall
function sheds(s) { const g = s.g, had = Math.min(s.ends.length, s.goal+g.runs.reduce((n, x) => n+x.tips, 0)), keep = Math.max(0, had-2), gone = g.order.slice(keep, s.goal);
  if (!calm) for (const l of g.leaves) if (gone.includes(l.t) && g.tips[l.t]?.open > 0) { const [x, y] = Grow.bent(s, l.x, l.y); falls.push({x:home.X(x), y:home.Y(y), t:-l.far*.3-l.odd*.03, odd:l.odd}); } Grow.full(s, Math.min(keep, s.ends.length)); }
const happens = {
  on(n) { if (calm) round.place(n, home.up()); else { round.place(n, home.up()); squash = 1; tap(S[n]); burst(2, 26); } },
  wrong(n, lost) { if (!lost) return; cost = lost; costs = .6; if (!calm) falls.push({x:it.pos.x, y:it.pos.y, t:0, odd:n}); jolt = .24; tell(); shiver(hud); pop(row, 1.7, 'translateX(-50%)'); live.textContent = `Wrong way, ${leaves(lost)} lost`; },
  asks(n) { const s = S[n], far = n-r.at; s.waits = true; s.lost = 0; s.low = undefined; sign(s, '◆'); live.textContent = `${s.name} asks, ${far ? `${Math.abs(far)} to the ${far < 0 ? 'left' : 'right'}` : 'here'}`; },
  soon(n) { if (r.ask?.n !== n && r.done < BLIND) sign(S[n], '◇'); },
  answered(n, worth) { const s = S[n]; s.left = undefined; s.waits = false; s.wrote = calm ? .8 : .1; sign(s, '●'); if (calm) Grow.full(s, Math.min(s.ends.length, s.goal+worth+1)); else { Grow.send(s, home.up(), worth+1); for (let i = 0; i < worth; i++) pops.push({s, t:-i*.07, i}); } if (!beaten && best && r.leaves > best) { beaten = true; burst(12, 90); } tell(); burst(3+worth*2, 48+worth*10); pop(hud, 1.12); if (worth > 1) { flip = 1; pop(row, 1.5, 'translateX(-50%)'); } },
  missed(n) { const s = S[n]; s.left = undefined; s.lost = 1.1; sign(s, '●'); sheds(s); if (!calm) s.low = 1.8; tell(); shiver(hud); },
  falls(n) { if (calm) round.falls(n, home.up(), .4); tell(); live.textContent = `The branch gave way. The koala climbs back to ${S[n].name}.`; }, wakes() {},
  over() { for (const s of S) if (!s.lost) { s.waits = false; s.low = undefined; sign(s, '●'); } S.forEach(s => sign(s, '●')); ended = clock; beaten ||= r.leaves > best; best = Math.max(best, r.leaves); try { localStorage.setItem('mallee-best', best); } catch {} body.style.transform = ''; if (calm) round.place(); else round.rest(); tell(); live.textContent = `You kept ${r.hi-r.lo+1} agents busy: ${leaves(r.leaves)}. Best ${best}.`; } };
const press = dir => { if (!home.paused()) r.press(dir); };
// ---- hands: arrow left and right, or a click or tap on that side of the koala. On the tree a finger counts as it touches; below it as it lifts, so that scrolling stays scrolling
const side = e => { if (e.button || !first.contains(e.target) && !$('#stage').contains(e.target) && !it.el.contains(e.target) && e.target !== document.body || e.target.closest('a,button:not(.win),.install')) return; typed = false; if (r.over) { if (clock-ended > .7 && !home.paused()) again(); return; } const b = it.el.getBoundingClientRect(); press(e.clientX < b.x+b.width/2 ? -1 : 1); };
let early; const mouse = e => { const touch = e.pointerType === 'touch'; early = touch && e.isPrimary && e.pageY < $('.words').offsetTop+home.low()-150; if (!touch || early) side(e); }, finger = e => { if (e.pointerType === 'touch' && !early) side(e); };
function keys(e) { if (e.metaKey || e.ctrlKey || e.altKey || e.shiftKey || scrollY > innerHeight/2) return;
  if (e.key === 'Escape') home.stop(); else if (/^Arrow(Left|Right)$/.test(e.key)) { typed = true; if (e.repeat) ; else if (r.over) { if (clock-ended > .7) again(); } else press(e.key === 'ArrowLeft' ? -1 : 1); } else return; e.preventDefault(); e.stopImmediatePropagation(); }
addEventListener('keydown', keys, true); addEventListener('pointerdown', mouse); addEventListener('pointerup', finger); begin();
// the koala, by the clock of the rules
function moves(dt) { if (calm || r.over) return; const up = home.up(); let x = 1, y = 1, high = 0, turn = 0, aside = 0;
  if (r.air) { const u = 1-r.air/LEAP; round.air(r.at, r.to, up, u); const s = Math.sin(u*Math.PI); x = 1+.2*s; y = 1-.1*s; turn = (r.to-r.at)*(u < .5 ? -14 : 10)*s; trail.push({x:it.pos.x, y:it.pos.y, t:0}); squash = 0; }
  else if (r.down) { const u = 1-r.down/FALL; round.falls(r.at, up, u); if (u < .36) turn = 360*u/.36; }
  else { if (squash > 0) { squash = Math.max(0, squash-dt/.2); const q = Math.sin(squash*Math.PI)*squash; x = 1+.2*q; y = 1-.24*q; } if (glad > 0) { glad = Math.max(0, glad-dt/.26); high = 9*Math.sin(glad*Math.PI); } }
  if (flip > 0) { if (!r.down && !r.air) { turn = 360*(1-flip); high = Math.max(high, 16*Math.sin(flip*Math.PI)); } flip = r.down ? 0 : Math.max(0, flip-dt/.3); } if (jolt > 0) { jolt = Math.max(0, jolt-dt); aside = 5*Math.sin(jolt*80)*jolt/.24; }
  if (r.air || r.down) glad = 0; body.style.transformOrigin = turn ? '50% 55%' : '50% 80%'; body.style.transform = x === 1 && y === 1 && !high && !turn && !aside ? '' : `translate(${aside}px,${-high}px) rotate(${turn}deg) scale(${x},${y})`; }
return {
  toward(n) { press(Math.sign(n-(r.to ?? r.at))); },                                     // a screen reader's or Enter's press on a window
  step(dt) { clock += dt; if (cost && (costs -= dt) <= 0) { cost = 0; tell(); } const was = r.down;
    for (const s of S) { if (s.n >= r.lo && s.n <= r.hi && s.open < 1) s.open = calm ? 1 : Math.min(1, s.open+dt/.4); if (s.lost > 0) { if ((s.lost -= dt) <= 0) { s.lost = 0; s.low = undefined; if (r.ask?.n !== s.n) s.waits = false; } } else if (s.left === undefined && !calm) s.wrote = (s.wrote+dt/7)%1; s.shake = s.lost > .85 && !calm ? Math.round(3*Math.sin(clock*75)) : 0; }
    for (const [what, ...a] of r.tick(dt)) happens[what](...a); if (was && !r.down && !r.over) round.place(r.at, home.up());
    if (!r.over) { if (!calm) { if (r.done < BLIND && S[r.soon].open === 1 && r.soon !== r.ask?.n && clock%.6 < .24) S[r.soon].shake = Math.round(Math.sin(clock*70));   // who asks after this one: its window trembles
        const s = S[r.at], heavy = r.air || r.down ? 0 : clamp((r.sat-.4)/(r.sit-.4)); for (const o of S) if (!o.lost) o.low = undefined; if (heavy && !s.lost) s.low = Math.max(+s.waits, 2*heavy); }
      if (r.ask) { const s = S[r.ask.n], u = r.ask.left/r.ask.long; s.left = calm ? Math.ceil(u*8)/8 : Math.max(0, u); } }
    if (calm) for (const s of S) if (s.g.sag !== +s.waits) { s.g.sag = +s.waits; s.g.v = 0; s.g.dirty = true; }
    for (const p of pops) p.t += dt/.3; if (pops.some(p => p.t >= 1 && !p.i)) glad = 1; pops = pops.filter(p => p.t < 1); for (const f of falls) f.t += dt; falls = falls.filter(f => f.t < 1.5); for (const p of sparks) p.t += dt; sparks = sparks.filter(p => p.t < .5); for (const p of trail) p.t += dt; trail = trail.filter(p => p.t < .13); moves(dt); },
  // what stands in a window: the sign of a question, or a cross when the agent gave up
  sign(g, s, x, y, w, h, col) { if (s.left === undefined && !(s.lost > 0)) return; g.fillStyle = col.ground; g.fillRect(x+1, y+1, w-1, h-1); const cx = x+(w >> 1), cy = y+(h >> 1); g.fillStyle = s.lost > 0 ? col.quiet : col.ask;
    for (let d = -5; d <= 5; d++) if (s.lost > 0) { g.fillRect(cx+d, cy+d, 2, 1); g.fillRect(cx-d, cy+d, 2, 1); } else g.fillRect(cx-5+Math.abs(d), cy+d, 11-2*Math.abs(d), 1); },
  // over the tree: the leaf that pops from the window to the koala, and the leaves that were lost
  over(g, col) { g.fillStyle = col.quiet; for (const p of trail) { const n = Math.round(9*(1-p.t/.13)); for (const d of [-15, -8, -1]) g.fillRect(Math.round(p.x-n/2), Math.round(p.y+d), n, 1); }
    g.fillStyle = col.leaf; for (const p of sparks) { const e = 1-Math.pow(1-p.t/.5, 2); Tree.leaf(g, p.x+p.vx*e*.5, p.y-8+p.vy*e*.5+70*p.t*p.t, Math.sin(p.t*14+p.odd)*.8, 6*(1-p.t)); } const low = home.Y(0); for (const f of falls) { const t = Math.max(0, f.t), y = f.y+t*t*95+t*14; if (y < low) Tree.leaf(g, f.x+Math.sin(t*7+f.odd)*4*Math.min(1, t*3), y, Math.sin(t*9+f.odd)*.8, 6); }
    for (const p of pops) if (p.t > 0) { const [wx, wy, w, h] = home.win(p.s), u = p.t, e = u*u*(3-2*u), x = wx+w/2+(it.pos.x-wx-w/2)*e+(p.i-1)*7*Math.sin(u*Math.PI), y = wy+h/2+(it.pos.y-wy-h/2)*e-26*Math.sin(u*Math.PI)*(1-u), n = 15;
      for (let i = 0; i < n; i++) { const wide = Math.round(1+5*Math.sin(Math.PI*Math.pow(i/(n-1), .8))); g.fillRect(Math.round(x-wide/2+(i-n/2)*.35), Math.round(y+i-n/2), wide, 1); } } },
  place() { if (r.over) round.place(); else if (r.down) round.falls(r.at, home.up(), .4); else round.place(r.at, home.up()); }, tell,
  score:() => ({leaves:r.leaves, done:r.done, missed:r.missed, row:r.row, over:r.over, at:r.to ?? r.at, moving:!!(r.air || r.down), lo:r.lo, hi:r.hi, ask:r.ask?.n, left:r.ask?.left, soon:r.soon}),
  close() { removeEventListener('keydown', keys, true); removeEventListener('pointerdown', mouse); removeEventListener('pointerup', finger); document.documentElement.classList.remove('play'); for (const e of [css, hud, row]) e.remove(); body.style.transform = ''; for (const s of S) { s.low = undefined; s.shake = 0; } live.textContent = 'The game is over.'; } }; };
