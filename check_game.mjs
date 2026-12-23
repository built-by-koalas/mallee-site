// Plays the rules of the tree's game (public/assets/site/game.js) without a browser, many made-up rounds: node check_game.mjs
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const window = {}; new Function('window', readFileSync(new URL('public/assets/site/game.js', import.meta.url), 'utf8'))(window);
const dice = s => () => ((s = Math.imul(s ^ s >>> 15, 2246822519)+0x6D2B79F5 | 0) >>> 0)/4294967296, LEAP = .12, STEP = .18, FRAME = 1/60, mid = l => l.sort((a, b) => a-b)[l.length >> 1];
// think: seconds before the first press to each question; gap: how much of that again between two leaps, 0 presses on the way, which is kept; wrong: how often it goes the wrong way
function play(seed, {think = () => .2, wrong = 0, gap = 0, most = 240, idle = false} = {}) {
  const r = window.Rules(dice(seed)), rnd = dice(seed+9999), said = []; let t = 0, ready = 0, wish;
  for (; !r.over && t < most; t += FRAME) { const from = r.to ?? r.at;
    for (const e of r.tick(FRAME)) { said.push([t, ...e]); if (e[0] === 'asks') { ready = t+think(rnd); const d = Math.abs(e[1]-(r.to ?? r.at));
      if (r.ask?.n === e[1]) assert.ok(r.ask.long >= d*STEP+.3-1e-9, `not reachable: ${d} leaps in ${r.ask.long} s`); } }          // fair: the shortest way and some room, always
    assert.ok(Math.abs((r.to ?? r.at)-from) <= 1, 'never further than the next branch'); assert.ok(r.at >= r.lo && r.at <= r.hi);
    if (!idle && r.ask && !r.air && !r.down && t >= ready) { r.press(Math.sign(r.ask.n-r.at)*(rnd() < wrong ? -1 : 1)); ready = t+LEAP+gap*think(rnd); }  }
  return {r, t, said}; }

{ const {r, t} = play(1, {idle:true}); assert.ok(r.over && r.missed === 3 && !r.leaves && t > 5 && t < 15, `nobody plays: over after ${t}`); r.press(1); assert.equal(r.to, undefined); assert.deepEqual(r.tick(9), []); }
{ const r = window.Rules(dice(2)); r.press(1); assert.equal(r.to, 3); r.press(-1); assert.equal(r.at, 3); assert.equal(r.to, 2); assert.deepEqual(r.tick(FRAME), [['on', 3]]); for (let i = 0; i < 9; i++) r.tick(FRAME); assert.equal(r.at, 2);   // a press in the air lands it and leaps on, none is lost
  const q = window.Rules(dice(3)); q.press(1); q.tick(.3); q.press(1); assert.equal(q.to, undefined, 'a branch that sleeps carries nobody'); }
// a round in which the koala sits on the middle one and nobody's patience ends; run: so many seconds, all that happened with its time
const sits = (seed, o = {}) => { const r = window.Rules(dice(seed)); r.tick(1.3); r.ask = {n:3, left:99, long:99}; r.soon = 1; return Object.assign(r, {done:1}, o); };
const run = (r, seconds) => { const all = []; for (let i = 1; i <= Math.round(seconds/FRAME); i++) for (const e of r.tick(FRAME)) all.push([i*FRAME, ...e]); return all; }, near = (a, b, what) => assert.ok(Math.abs(a-b) < .04, `${what}: ${a} s, not ${b}`), when = (all, what) => all.filter(e => e[1] === what).map(e => e[0]);
{ const r = sits(4, {row:7}), t = when(run(r, 4.3), 'falls'); near(t[0], 1.5, 'a branch carries it'); near(t[1]-t[0], 1.1+1.48, 'down, up and again'); assert.equal(t.length, 2); assert.equal(r.row, 0); assert.equal(r.at, 2); }
{ assert.deepEqual(when(run(sits(4, {done:0}), 5), 'falls'), [], 'no fall before the first answer'); }
{ const r = sits(5); run(r, 1.55); assert.ok(r.down); r.press(1); assert.equal(r.to, undefined, 'nobody leaps while falling'); r.ask.n = 2; const all = run(r, 1.5); near(when(all, 'answered')[0], 1.05, 'answered only when it is up again'); near(when(all, 'on')[0], 1.05+LEAP, 'a press in a fall is kept'); assert.equal(r.at, 3); }
{ const r = sits(6, {done:0}); r.press(-1); r.press(1); const all = run(r, 3); assert.deepEqual(when(all, 'on').length, 2); near(when(all, 'on')[0], 0, 'landed by the next press'); near(when(all, 'on')[1], LEAP, 'a leap'); assert.equal(r.at, 2); }
{ const go = (o, ...way) => { const r = sits(9, {leaves:9, ...o}); r.lo = 0; r.hi = 4; r.ask.n = 4; for (const d of way) r.press(d); r.said = r.tick(FRAME).filter(e => e[0] === 'wrong'); return r; };   // a leap the wrong way costs what an answer gives
  assert.equal(go({}, 1).leaves, 9); assert.equal(go({}, -1).leaves, 8); assert.deepEqual(go({}, -1).said, [['wrong', 4, 1]]); assert.equal(go({row:12}, -1).leaves, 6); assert.equal(go({}, -1, 1).leaves, 8, 'the way back is free'); assert.equal(go({}, -1, -1).leaves, 7); assert.equal(go({leaves:0}, -1).leaves, 0, 'never below nothing'); assert.equal(go({leaves:1, row:5}, -1).leaves, 0);
  const q = window.Rules(dice(1)); q.leaves = 5; q.press(-1); assert.equal(q.leaves, 5, 'nobody asks: no way is wrong'); }
{ const r = sits(7, {row:7}); r.ask.left = .01; r.tick(FRAME); assert.equal(r.missed, 1); assert.equal(r.row, 0, 'a miss ends the row'); }
{ const time = (o, n, want) => { const r = sits(8, {...o, soon:n}); r.asks([]); near(r.ask.long, want+r.room(), 'patience counts the way'); }; time({}, 4, 2*STEP); time({down:.8}, 4, 2*STEP+.8); time({air:.1, to:3}, 1, 2*STEP+.1); }
{ const r = window.Rules(); r.row = 4; assert.equal(r.worth, 1); r.row = 5; assert.equal(r.worth, 2); r.row = 12; assert.equal(r.worth, 3); r.done = 1; assert.equal(r.sit, 1.48); r.done = 99; assert.equal(r.sit, .8); }
const seeds = Array.from({length:300}, (_, i) => i*7+1), many = o => seeds.map(s => play(s, o));
const perfect = many({most:90}); assert.ok(perfect.every(p => !p.r.over && !p.r.missed), 'a perfect player never misses'); assert.ok(perfect.every(p => p.r.lo === 0 && p.r.hi === 4)); assert.ok(perfect.every(p => p.r.leaves === 5+7*2+(p.r.done-12)*3), 'one, two, then three leaves each');
const far = perfect.flatMap(p => p.said.filter(e => e[1] === 'asks').map(e => e[2])).reduce((o, n, i, l) => (i && o.push(Math.abs(n-l[i-1])), o), []); assert.ok(far.filter(d => d === 1).length < far.length*.35, 'mostly not the neighbour');
const good = many({think:r => .3+r()*.15, wrong:.02, gap:.3}), careless = many({think:r => .4+r()*.4, wrong:.12, gap:.5}), t = mid(careless.map(p => p.t)); assert.ok(careless.every(p => p.r.over) && t > 12 && t < 40, `careless: ${t} s`);
const line = (name, l) => `${name}: ${Math.round(mid(l.map(p => p.t)))} s, ${mid(l.map(p => p.r.leaves))} leaves, ${mid(l.map(p => p.r.done))} answers`;
console.log(`good. The middle of 300 rounds\n  ${line('perfect, stopped at 90 s', perfect)}\n  ${line('good', good)}\n  ${line('careless', careless)}`);
