// The koala's part for H: curled up asleep on the root; when a stem stops it wakes, climbs up and brings you the question; after your answer
// it comes down soon, and at the end it curls up again. Needs actor.js. Every new wish ends the old one where it is, also in mid-air: no jump, no queue.
//   const round = Round({it, line, root, thick, face, onBrought})
//     line(n)   stem n's middle, points [x, y] in koala pixels from the root up; read again at each step, so it may hang and spring back
//     root()    {x, y}: the middle of the root's upper edge, in koala pixels      thick(n)  the stem's thickness in koala pixels
//     face(n)   1: it hangs left of the stem and looks right, -1: the other way (away from the window)      onBrought(n)  it is there: open the question
//   round.sleep()          at once, curled up on the root: the first frame
//   round.ask(n, up)       wakes, goes to stem n up to point `up` of its line, then onBrought(n)
//   round.visit(n, up)     the same for a click, without onBrought. true when it is there, false when something newer came
//   round.answered(stay)   glad, then down to the root, where it sits and watches. stay: true when the visitor is at this branch
//   round.home()           down to the root, sits      round.rest()  down to the root, curls up, asleep: the end
//   round.place(n, up)     at once, after a resize, while paused, for reduced motion; without n: asleep on the root
//   round.follow()         each frame while its stem hangs or springs back: it stays on the wood
window.Round = ({it, line, root, thick, face, onBrought = () => {}}) => {
const BED = -13, UP = 4, pace = n => { it.fps = n; clearInterval(it.timer); it.timer = undefined; it.wind(); }, clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const bed = () => { const r = root(); return [Math.round(r.x+BED), Math.round(r.y)]; }, len = w => w.reduce((o, p, i) => { o.push(i ? o[i-1]+Math.hypot(p[0]-w[i-1][0], p[1]-w[i-1][1]) : 0); return o; }, []);
let turn = 0; const fresh = () => { it.drop(); const n = ++turn; return ok => ok && n === turn; };   // a new wish ends the old one where it is; every step of the old one asks whether it still counts
let on, way = 0, wood, long, air = false;                          // the stem it holds or flies to, and how far up
const take = n => { on = n; wood = line(n); long = len(wood); }, hold = () => { wood = line(on); it.climbAt(wood, way, {w:thick(on), face:face(on)}); };
const foot = () => { const h = bed()[1]-9, i = wood.findIndex(p => p[1] <= h); return long[Math.max(1, i)]; };
function lie() { it.drop(); it.held = undefined; it.onStem = false; it.lean = [0, 0]; it.tilt = ''; it.face = 1; const [x, y] = bed(); it.pos = {x, y, space:'world'}; it.curled = true; it.mode = 'sleep'; it.still('sleep'); it.rest('sleep'); on = undefined; air = false; pace(10); }
const climb = to => it.order(function* () { while (Math.abs(to()-way) > .5) { way += clamp(to()-way, -UP, UP); hold(); yield; } });
// a leap from where it is now, also out of the middle of another leap; far ones take longer and go higher
const hop = (to, end) => it.order(function* () { const a = [it.pos.x, it.pos.y], b = to(), far = Math.hypot(b[0]-a[0], b[1]-a[1]), n = clamp(Math.round(far/16), 6, 16), up = clamp(far/9, 7, 22); air = true; it.held = undefined; it.onStem = false; it.anchor = [23.5, 43]; it.tilt = ''; it.lean = [0, 0]; it.face = b[0] < a[0] ? -1 : 1;
  for (let i = 1; i < n; i++) { const u = i/n; it.pos = {...it.pos, space:'world', x:Math.round(a[0]+(b[0]-a[0])*u), y:Math.round(a[1]+(b[1]-a[1])*u-up*4*u*(1-u))}; it.step('air', 'open'); yield; } air = false; end(); yield; });
const at = d => wood[Math.max(0, long.findIndex(l => l >= d))];
// to stem n, up to the point up in its line; from the root, from another stem or out of the middle of a move
async function visit(n, up) { const my = fresh(); pace(24); if (on === undefined && it.mode === 'sleep' && !my(await it.do('wake', {now:true}))) return false;
  if (on !== n || air) { const y = it.pos.y; take(n); const i = wood.findIndex(p => p[1] <= y); way = clamp(i < 0 ? long[up] : long[i], Math.min(foot(), long[up]), long[up]); if (!my(await hop(() => at(way), hold))) return false; }
  if (!my(await climb(() => long[up]))) return false; it.held.w = thick(on); pace(10); it.rest('hold'); it.show('hold', 'wide'); return true; }
async function down(my) { if (on === undefined) return true; if (!air && !my(await climb(foot))) return false; if (!my(await hop(bed, () => { const [x, y] = bed(); it.pos = {...it.pos, x, y}; it.face = 1; it.mode = 'sit'; it.step('sitb'); }))) return false; on = undefined; return true; }

return {
  sleep:lie,
  visit,   // for a click on a branch. A new call turns the move round from where it is; the old one then gives false
  // the stem n has stopped. up: how far up it goes, as an index into the stem's line
  async ask(n, up) { const there = await visit(n, up); if (there) onBrought(n); return there; },
  // glad about the answer; then it stays, or goes down and watches the others from the root
  async answered(stay) { const my = fresh(); pace(24); if (on !== undefined && !my(await it.do('pleased', {now:true, times:1}))) return false; if (!stay) return this.home(); pace(10); it.rest('hold'); return true; },
  async home() { const my = fresh(); pace(24); if (it.mode === 'sleep' && on === undefined) return true; if (!my(await down(my))) return false; pace(10); it.rest('sit'); return true; },
  async rest() { const my = fresh(); pace(24); if (it.mode === 'sleep' && on === undefined) return true; if (!my(await down(my))) return false; pace(12); if (!my(await it.do('sleep', {curled:true}))) return false; it.rest('sleep'); pace(10); return true; },
  place(n, up) { fresh(); if (n === undefined) return lie(); it.drop(); take(n); air = false; way = long[up]; hold(); it.rest('hold'); if (it.calm) it.show('hold', 'wide'); },
  // the game moves it by its own clock, u 0 .. 1. air: a leap from stem a to stem b; falls: from its branch to the root and up again
  air(a, b, up, u) { if (on !== b || !air) { fresh(); take(b); air = true; it.loop = undefined; it.held = undefined; it.onStem = false; it.anchor = [23.5, 43]; it.tilt = ''; it.lean = [0, 0]; it.face = b < a ? -1 : 1; }
    const p = line(a)[up], q = line(b)[up], far = Math.abs(q[0]-p[0]); it.pos = {x:Math.round(p[0]+(q[0]-p[0])*u), y:Math.round(p[1]+(q[1]-p[1])*u-clamp(far*.22, 7, 22)*4*u*(1-u)), space:'world'}; it.step('air', 'open'); },
  falls(n, up, u) { const [x, y] = bed(), top = line(n)[up]; it.loop = undefined; if (u >= .5) { if (air) { air = false; take(n); } const low = Math.min(foot(), long[up]); way = low+(long[up]-low)*(u-.5)*2; return hold(); }
    if (!air) { fresh(); air = true; it.held = undefined; it.onStem = false; it.anchor = [23.5, 43]; it.tilt = ''; it.lean = [0, 0]; } const f = Math.min(1, u/.36); it.pos = {x:Math.round(top[0]+(x-top[0])*f), y:Math.round(top[1]+(y-top[1])*f*f), space:'world'}; if (f < 1) it.step('air', 'wide'); else { it.mode = 'sit'; it.step('sitb', 'shut'); } },
  follow() { if (on === undefined || air || !it.held) return; const was = at(way).map(Math.round), is = line(on)[wood.indexOf(at(way))].map(Math.round); if (was.join() === is.join()) return; hold(); if (!it.busy) it.show('hold', 'wide'); },
};
};
