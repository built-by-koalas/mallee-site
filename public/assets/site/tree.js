// A mallee, drawn on the koala's own pixels: five slender stems from one root, forks only near the top, one flat crown.
// Every stem is an agent. All numbers of the shape are CSS px at 1440 x 900, counted from the root, up is more.
window.Tree = (() => {
const rnd = s => () => ((s = Math.imul(s ^ s >>> 15, 2246822519) + 0x6D2B79F5 | 0) >>> 0) / 4294967296;
const bez = (p, t) => { const u = 1-t, a = u*u*u, b = 3*u*u*t, c = 3*u*t*t, d = t*t*t; return [a*p[0][0]+b*p[1][0]+c*p[2][0]+d*p[3][0], a*p[0][1]+b*p[1][1]+c*p[2][1]+d*p[3][1]]; };
const lerp = (a, b, t) => a+(b-a)*t;
//            leaves the root at, ends at,   crown from, to,  tips, thickness
const STEMS = [[-30, [-262, 338], -545, -310, 15, 14], [-13, [-150, 520], -322, -60, 13, 15], [3, [34, 566], -100, 170, 13, 18], [18, [214, 500], 112, 400, 13, 15], [33, [392, 372], 330, 545, 15, 13]];
const crownTop = x => 806-Math.pow(Math.abs(x)/700, 2.3)*250;

function shape() {
  return STEMS.map(([x0, end, from, to, n, w], i) => {
    const r = rnd(97+i*31), bow = [.50, .42, 1.2, .44, .50][i], p = [[x0, 0], [x0+(end[0]-x0)*bow, end[1]*.24], [end[0]*(i === 2 ? -.5 : .90), end[1]*.66], end];
    const line = Array.from({length:81}, (_, j) => { const t = j/80, [x, y] = bez(p, t), k = Math.sin(t*Math.PI); return [x+k*(4*Math.sin(t*8+i*2)+1.6*Math.sin(t*19+i)), y, lerp(w, w*.48, Math.pow(t, .8))]; });
    const tips = Array.from({length:n}, (_, j) => { const x = lerp(from, to, (j+.2+r()*.6)/n); return [x, crownTop(x)-(j%3)*30-r()*26]; });
    const twigs = [], ends = [], h = (a, b) => Math.hypot(a[0]-b[0], a[1]-b[1]);
    (function fork(set, at, dir, w, born, way) {
      if (set.length === 1) { const e = set[0], d = h(at, e); twigs.push({p:[at, [at[0]+dir[0]*d*.45, at[1]+dir[1]*d*.45], [lerp(at[0], e[0], .8), lerp(at[1], e[1], .62)], e], w0:w, w1:1.6, born}); ends.push([...way, twigs.length-1]); return; }
      const cut = Math.max(1, Math.min(set.length-1, Math.round(set.length*(.38+r()*.24))));
      for (const part of [set.slice(0, cut), set.slice(cut)]) {
        if (part.length === 1) { fork(part, at, dir, w*.72, born, way); continue; }
        const c = part.reduce((a, b) => [a[0]+b[0]/part.length, a[1]+b[1]/part.length], [0, 0]), u = .40+r()*.12, e = [lerp(at[0], c[0], u), lerp(at[1], c[1], u*.92)], d = h(at, e), nw = Math.max(2.4, w*.76);
        const p = [at, [at[0]+dir[0]*d*.4, at[1]+dir[1]*d*.4], [lerp(at[0], e[0], .72), lerp(at[1], e[1], .6)], e], len = Math.hypot(e[0]-p[2][0], e[1]-p[2][1]) || 1;
        twigs.push({p, w0:w*.86, w1:nw, born}); fork(part, e, [(e[0]-p[2][0])/len, (e[1]-p[2][1])/len], nw, born+1, [...way, twigs.length-1]);
      }
    })(tips, line[80].slice(0, 2), [(line[80][0]-line[76][0])/h(line[80], line[76]), (line[80][1]-line[76][1])/h(line[80], line[76])], w*.50, 0, []);
    // narrow leaves that hang, thickest under the top of the crown
    const leaves = []; for (const [k, [x, y]] of tips.entries()) for (let j = 0; j < 58; j++) { const a = r()*6.283, q = Math.sqrt(r()); leaves.push([x+Math.cos(a)*q*46, y+6+Math.sin(a)*q*24, (r()-.5)*1.5+Math.cos(a)*.5, 9+r()*9, r(), k/tips.length]); }
    leaves.sort((a, b) => a[4]-b[4]);
    return {line, twigs, ends, leaves};
  });
}
const DISC = {}; const disc = d => DISC[d] ||= (() => { const o = [], r = d/2; for (let y = 0; y < d; y++) { const a = Math.sqrt(Math.max(0, r*r-(y+.5-r)*(y+.5-r))), l = Math.round(r-a); o.push([l, y, d-2*l]); } return o; })();
function dot(g, x, y, d) { d = Math.max(1, Math.round(d)); const l = Math.round(x-d/2), t = Math.round(y-d/2); if (d < 3) return g.fillRect(l, t, d, d); for (const [a, b, w] of disc(d)) g.fillRect(l+a, t+b, w, 1); }
function leaf(g, x, y, lean, len) { const n = Math.max(3, Math.round(len)); for (let i = 0; i < n; i++) { const u = i/(n-1), w = u > .18 && u < .72 && n > 4 ? 2 : 1; g.fillRect(Math.round(x+lean*i), Math.round(y+i*(1-Math.min(.6, Math.abs(lean)*.45))), w, 1); } }
// the woody root all stems come out of: columns of [x, height]
const LUMP = []; for (let x = -92; x <= 88; x += 2) { const u = x/90, h = 34*Math.pow(Math.max(0, 1-u*u*.98), .55)+5*Math.sin(x*.16)+3*Math.sin(x*.41+1); if (h > 0) LUMP.push([x, h]); }
function root(g, x0, y0, s, f) { for (const [x, h] of LUMP) g.fillRect(Math.round(x0+x*s), Math.round(y0-h*.62*s), Math.max(1, Math.ceil(2*s)), Math.max(1, Math.round(h*s))); }
return {root, shape, bez, dot, leaf, lerp, rnd};
})();
