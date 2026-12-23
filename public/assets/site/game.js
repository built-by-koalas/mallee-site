// The tree as a game. Loaded only when somebody plays. Each branch is an agent at work. One asks, the koala leaps there branch by branch, and as it lands the next one asks.
// Three that gave up: the koala falls asleep. The crown that grew is the score.
// The rules know no page: Rules() counts seconds, moves the koala from branch to branch and says what happened. check_game.mjs plays them without a browser.
const LEAP = .25, FALL = 1.1, SIT = 1.5;      // seconds: from a branch to the next, down to the root and up again, how long a branch carries the koala
window.Rules = (rnd = Math.random) => ({
  leaves:0, done:0, missed:0, row:0, over:false, lo:1, hi:3,           // done: answers, row: answers without a miss or a fall, lo..hi: the branches that are awake
  at:2, to:undefined, air:0, down:0, sat:0, kept:0, ask:undefined, soon:3, wait:1.2,
  get worth() { return this.row < 5 ? 1 : this.row < 12 ? 2 : 3; },       // leaves for the next answer
  room() { return this.done || this.missed ? Math.max(.42, 3*Math.pow(.965, this.done)) : 6; },    // seconds an agent waits beyond the shortest way there; the first one waits for everybody
  way(n) { return Math.abs(n-(this.to ?? this.at))*LEAP+this.air+this.down; },
  // who asks after n: mostly not the neighbour; later now and then from one end to the other
  after(n) { const all = []; for (let i = this.lo; i <= this.hi; i++) if (i !== n) all.push(i, ...(Math.abs(i-n) > 1 ? [i, i] : [])); return this.done >= 10 && n%4 === 0 && rnd() < .3 ? 4-n : all[Math.floor(rnd()*all.length)]; },
  // one press, one leap: -1 left, 1 right. A press on the way is kept for the landing
  press(dir) { if (this.over) return; if (this.air || this.down) { this.kept = dir; return; } const n = this.at+dir; if (n < this.lo || n > this.hi) return; this.to = n; this.air = LEAP; this.sat = 0; },
  asks(said) { const n = this.soon, long = this.way(n)+this.room(); this.ask = {n, left:long, long}; this.soon = this.after(n); said.push(['asks', n], ['soon', this.soon]); this.lands(said); },
  // on a branch: who asks here is answered
  lands(said) { if (this.air || this.down || this.ask?.n !== this.at) return; const worth = this.worth; this.ask = undefined; this.leaves += worth; this.done++; this.row++; this.sat = 0; said.push(['answered', this.at, worth]);
    if (this.done === 2) said.push(['wakes', this.lo = 0]); if (this.done === 4) said.push(['wakes', this.hi = 4]); this.asks(said); },
  tick(dt) { const said = []; if (this.over) return said;
    if (this.air) { if ((this.air -= dt) <= 0) { this.air = 0; this.at = this.to; this.to = undefined; said.push(['on', this.at]); } }
    else if (this.down) { if ((this.down -= dt) <= 0) this.down = 0; }
    else if (this.done && (this.sat += dt) >= SIT) { this.sat = 0; this.row = 0; this.down = FALL; said.push(['falls', this.at]); }
    if (this.ask) this.ask.left -= dt; else if ((this.wait -= dt) <= 0) this.asks(said);
    this.lands(said);
    if (this.ask?.left <= 0) { said.push(['missed', this.ask.n]); this.ask = undefined; this.row = 0; if (++this.missed === 3) { this.over = true; said.push(['over']); return said; } const here = this.to ?? this.at; if (this.soon === here) this.soon = this.after(here);   /* not where it sits: nobody is answered by waiting */ this.asks(said); }
    if (this.kept && !this.air && !this.down) { const dir = this.kept; this.kept = 0; this.press(dir); }
    return said; },
});
// home: what home.js lends
window.Game = home => { const {S, it, round, calm} = home, $ = q => document.querySelector(q), live = $('#live'), first = $('#first'), make = (tag, id, to) => to.appendChild(Object.assign(document.createElement(tag), {id})), clamp = v => Math.max(0, Math.min(1, v)), leaves = n => n === 1 ? '1 leaf' : `${n} leaves`;
let r, best = 0, clock = 0, pops = [], falls = [], squash = 0, glad = 0, typed = false; try { best = +localStorage.getItem('mallee-best') || 0; } catch {}
const css = make('style', 'playing', document.head), hud = make('div', 'score', $('.words')), row = make('b', 'row', it.el), body = it.el.firstChild; document.documentElement.classList.add('play');
css.textContent = `.play{touch-action:manipulation}.play #stage,.play #first{-webkit-user-select:none;user-select:none;-webkit-touch-callout:none}.play .install{-webkit-user-select:auto;user-select:auto}.play .win{outline-offset:-2px}
#score{position:absolute;left:0;right:0;top:0;text-align:center;font-size:44px;line-height:1.2;letter-spacing:-.02em;font-weight:500}#score i{font-style:normal;color:var(--ask);letter-spacing:.12em;margin-left:.5em;font-size:.8em}#score p{font-size:17px;line-height:44px;letter-spacing:0;margin:2px 0 0}#score button{font:inherit;font-weight:600;border:2px solid var(--ink);padding:0 22px;margin-left:16px;min-height:44px;line-height:36px}#score.end{top:-18px}
#row{position:absolute;left:50%;bottom:86%;transform:translateX(-50%);font:700 17px/1 var(--mono);color:var(--askt);background:var(--ground);padding:2px 4px}#row:empty{display:none}@media (min-width:981px){.play h1{opacity:0}}@media (min-width:1700px){#score{font-size:60px}#score.end{top:-24px}#row{font-size:24px}}@media (min-width:981px) and (max-width:1240px),(min-width:981px) and (max-height:790px){#score{font-size:36px}#score.end{top:-22px}}@media (max-width:980px){#score,#score.end{font-size:26px;top:var(--low)}}`;
function tell() { hud.style.setProperty('--low', home.low()+'px'); row.textContent = !r.over && r.worth > 1 ? '×'+r.worth : ''; hud.className = r.over ? 'end' : '';
  if (!r.over) { hud.innerHTML = r.done || r.missed ? `${leaves(r.leaves)}<i role="img" aria-label="${r.missed} of 3 gave up">${'◆'.repeat(3-r.missed)}${'◇'.repeat(r.missed)}</i>` : matchMedia('(pointer:coarse)').matches ? 'Tap left or right to leap' : 'Click or ← → to leap'; return; }
  hud.innerHTML = `You kept ${r.hi-r.lo+1} agents busy<p>${leaves(r.leaves)}. Best ${best}. <button type="button">Again</button></p>`; const b = hud.querySelector('button'); b.onclick = () => { home.go(); begin(); }; if (typed) b.focus({preventScroll:true}); }
const sign = (s, c) => { home.tag(s, c); s.button.setAttribute('aria-label', `${s.name}, ${{'◆':'asks', '◇':'asks next', '●':'working'}[c]}`); };
function begin() { r = Rules(); pops = []; falls = []; for (const s of S) { s.state = 'work'; s.doneAt = Infinity; s.waits = false; s.left = s.low = undefined; s.lost = s.un = s.go = s.shake = 0; s.open = 0; s.wrote = calm ? .8 : .2+s.n*.13; Grow.full(s, 0); home.box(s); sign(s, '●'); }
  round.place(r.at, home.up()); sign(S[r.soon], '◇'); tell(); live.textContent = 'The game has begun. Click or arrow left and right: the koala leaps one branch. When an agent asks, get there before it gives up. After a second and a half a branch gives way. Escape ends it.'; }
const tap = b => { if (!calm) { b.g.v += 8; b.g.dirty = true; } };                                                               // the branch dips under it and swings back
// what was lost: the last tips of the crown let their leaves fall
function sheds(s) { const g = s.g, had = Math.min(s.ends.length, s.goal+g.runs.reduce((n, x) => n+x.tips, 0)), keep = Math.max(0, had-2), gone = g.order.slice(keep, s.goal);
  if (!calm) for (const l of g.leaves) if (gone.includes(l.t) && g.tips[l.t]?.open > 0) { const [x, y] = Grow.bent(s, l.x, l.y); falls.push({x:home.X(x), y:home.Y(y), t:-l.far*.3-l.odd*.03, odd:l.odd}); } Grow.full(s, Math.min(keep, s.ends.length)); }
const happens = {
  on(n) { if (calm) round.place(n, home.up()); else { round.place(n, home.up()); squash = 1; tap(S[n]); } },
  asks(n) { const s = S[n], far = n-r.at; s.waits = true; s.lost = 0; s.low = undefined; sign(s, '◆'); live.textContent = `${s.name} asks, ${far ? `${Math.abs(far)} to the ${far < 0 ? 'left' : 'right'}` : 'here'}`; },
  soon(n) { if (r.ask?.n !== n) sign(S[n], '◇'); },
  answered(n, worth) { const s = S[n]; s.left = undefined; s.waits = false; s.wrote = calm ? .8 : .1; sign(s, '●'); if (calm) Grow.full(s, Math.min(s.ends.length, s.goal+worth+1)); else { Grow.send(s, home.up(), worth+1); for (let i = 0; i < worth; i++) pops.push({s, t:-i*.07, i}); } tell(); },
  missed(n) { const s = S[n]; s.left = undefined; s.lost = 1.1; sign(s, '●'); sheds(s); if (!calm) s.low = 1.8; tell(); },
  falls(n) { if (calm) round.falls(n, home.up(), .4); tell(); live.textContent = `The branch gave way. The koala climbs back to ${S[n].name}.`; }, wakes() {},
  over() { for (const s of S) if (!s.lost) { s.waits = false; s.low = undefined; sign(s, '●'); } S.forEach(s => sign(s, '●')); best = Math.max(best, r.leaves); try { localStorage.setItem('mallee-best', best); } catch {} body.style.transform = ''; if (calm) round.place(); else round.rest(); tell(); live.textContent = `You kept ${r.hi-r.lo+1} agents busy: ${leaves(r.leaves)}. Best ${best}.`; } };
const press = dir => { if (!home.paused()) r.press(dir); };
// ---- hands: arrow left and right, or a click or tap on that side of the koala. A finger counts when it lifts, so that scrolling stays scrolling
const side = e => { if (r.over || e.button || !first.contains(e.target) && !$('#stage').contains(e.target) && !it.el.contains(e.target) && e.target !== document.body || e.target.closest('a,button:not(.win),.install')) return; typed = false; const b = it.el.getBoundingClientRect(); press(e.clientX < b.x+b.width/2 ? -1 : 1); };
const mouse = e => { if (e.pointerType !== 'touch') side(e); }, finger = e => { if (e.pointerType === 'touch') side(e); };
function keys(e) { if (e.metaKey || e.ctrlKey || e.altKey || e.shiftKey || scrollY > innerHeight/2) return;
  if (e.key === 'Escape') home.stop(); else if (/^Arrow(Left|Right)$/.test(e.key)) { typed = true; if (!e.repeat) press(e.key === 'ArrowLeft' ? -1 : 1); } else return; e.preventDefault(); e.stopImmediatePropagation(); }
addEventListener('keydown', keys, true); addEventListener('pointerdown', mouse); addEventListener('pointerup', finger); begin();
// the koala, by the clock of the rules
function moves(dt) { if (calm || r.over) return; const up = home.up(); let x = 1, y = 1, high = 0;
  if (r.air) { const u = 1-r.air/LEAP; round.air(r.at, r.to, up, u); x = 1-.13*Math.sin(u*Math.PI); y = 1+.15*Math.sin(u*Math.PI); squash = 0; }
  else if (r.down) round.falls(r.at, up, 1-r.down/FALL);
  else { if (squash > 0) { squash = Math.max(0, squash-dt/.2); const q = Math.sin(squash*Math.PI)*squash; x = 1+.2*q; y = 1-.24*q; } if (glad > 0) { glad = Math.max(0, glad-dt/.26); high = 9*Math.sin(glad*Math.PI); } }
  if (r.air || r.down) glad = 0; body.style.transformOrigin = '50% 80%'; body.style.transform = x === 1 && y === 1 && !high ? '' : `translateY(${-high}px) scale(${x},${y})`; }
return {
  toward(n) { press(Math.sign(n-(r.to ?? r.at))); },                                     // a screen reader's or Enter's press on a window
  step(dt) { clock += dt; const was = r.down;
    for (const s of S) { if (s.n >= r.lo && s.n <= r.hi && s.open < 1) s.open = calm ? 1 : Math.min(1, s.open+dt/.4); if (s.lost > 0) { if ((s.lost -= dt) <= 0) { s.lost = 0; s.low = undefined; if (r.ask?.n !== s.n) s.waits = false; } } else if (s.left === undefined && !calm) s.wrote = (s.wrote+dt/7)%1; s.shake = 0; }
    for (const [what, ...a] of r.tick(dt)) happens[what](...a); if (was && !r.down && !r.over) round.place(r.at, home.up());
    if (!r.over) { if (!calm) { if (S[r.soon].open === 1 && r.soon !== r.ask?.n && clock%.6 < .24) S[r.soon].shake = Math.round(Math.sin(clock*70));   // who asks after this one: its window trembles
        const s = S[r.at], heavy = r.air || r.down ? 0 : clamp((r.sat-.6)/(SIT-.6)); for (const o of S) if (!o.lost) o.low = undefined; if (heavy && !s.lost) s.low = Math.max(+s.waits, 2*heavy); }
      if (r.ask) { const s = S[r.ask.n], u = r.ask.left/r.ask.long; s.left = calm ? Math.ceil(u*8)/8 : Math.max(0, u); } }
    if (calm) for (const s of S) if (s.g.sag !== +s.waits) { s.g.sag = +s.waits; s.g.v = 0; s.g.dirty = true; }
    for (const p of pops) p.t += dt/.3; if (pops.some(p => p.t >= 1 && !p.i)) glad = 1; pops = pops.filter(p => p.t < 1); for (const f of falls) f.t += dt; falls = falls.filter(f => f.t < 1.5); moves(dt); },
  // what stands in a window: the sign of a question, or a cross when the agent gave up
  sign(g, s, x, y, w, h, col) { if (s.left === undefined && !(s.lost > 0)) return; g.fillStyle = col.ground; g.fillRect(x+1, y+1, w-1, h-1); const cx = x+(w >> 1), cy = y+(h >> 1); g.fillStyle = s.lost > 0 ? col.quiet : col.ask;
    for (let d = -5; d <= 5; d++) if (s.lost > 0) { g.fillRect(cx+d, cy+d, 2, 1); g.fillRect(cx-d, cy+d, 2, 1); } else g.fillRect(cx-5+Math.abs(d), cy+d, 11-2*Math.abs(d), 1); },
  // over the tree: the leaf that pops from the window to the koala, and the leaves that were lost
  over(g, col) { g.fillStyle = col.leaf; const low = home.Y(0); for (const f of falls) { const t = Math.max(0, f.t), y = f.y+t*t*95+t*14; if (y < low) Tree.leaf(g, f.x+Math.sin(t*7+f.odd)*4*Math.min(1, t*3), y, Math.sin(t*9+f.odd)*.8, 6); }
    for (const p of pops) if (p.t > 0) { const [wx, wy, w, h] = home.win(p.s), u = p.t, e = u*u*(3-2*u), x = wx+w/2+(it.pos.x-wx-w/2)*e+(p.i-1)*7*Math.sin(u*Math.PI), y = wy+h/2+(it.pos.y-wy-h/2)*e-26*Math.sin(u*Math.PI)*(1-u), n = 15;
      for (let i = 0; i < n; i++) { const wide = Math.round(1+5*Math.sin(Math.PI*Math.pow(i/(n-1), .8))); g.fillRect(Math.round(x-wide/2+(i-n/2)*.35), Math.round(y+i-n/2), wide, 1); } } },
  place() { if (r.over) round.place(); else if (r.down) round.falls(r.at, home.up(), .4); else round.place(r.at, home.up()); }, tell,
  score:() => ({leaves:r.leaves, done:r.done, missed:r.missed, row:r.row, over:r.over, at:r.to ?? r.at, moving:!!(r.air || r.down), lo:r.lo, hi:r.hi, ask:r.ask?.n, left:r.ask?.left, soon:r.soon}),
  close() { removeEventListener('keydown', keys, true); removeEventListener('pointerdown', mouse); removeEventListener('pointerup', finger); document.documentElement.classList.remove('play'); for (const e of [css, hud, row]) e.remove(); body.style.transform = ''; for (const s of S) { s.low = undefined; s.shake = 0; } live.textContent = 'The game is over.'; } }; };
