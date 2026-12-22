// What every quiet page shares: Copy, the contents drawn as a stem, search and the key finder.
const $ = (s, at = document) => at.querySelector(s), $$ = (s, at = document) => [...at.querySelectorAll(s)];
for (const b of $$('[data-copy]')) b.onclick = () => navigator.clipboard.writeText(document.getElementById(b.dataset.copy).textContent).then(() => { b.textContent = 'Copied'; setTimeout(() => (b.textContent = 'Copy'), 1500); });
const colour = n => getComputedStyle(document.documentElement).getPropertyValue(n).trim(), cell = () => innerWidth >= 1700 ? 3 : 2;

const list = $('.contents'), here = $$('.contents ol a'), heads = here.map(a => document.getElementById(decodeURIComponent(a.hash.slice(1))));
if (list) {
  const nav = $('nav', list), cv = $('canvas', nav), g = cv.getContext('2d'), small = matchMedia('(max-width:760px)');
  if (small.matches) list.open = false;
  small.onchange = () => { list.open = !small.matches; };
  const draw = () => {
    const K = cell(), h = nav.offsetHeight, top = nav.getBoundingClientRect().top; if (!h) return;
    cv.width = Math.ceil(70/K); cv.height = Math.ceil(h/K); cv.style.width = cv.width*K+'px'; cv.style.height = cv.height*K+'px';
    const ink = colour('--ink'), ask = colour('--ask'), root = h-12, x = y => 9+Math.sin(y*.012)*2.5, mid = a => { const r = a.getBoundingClientRect(); return r.top+r.height/2-top; }, d = (x, y, w) => Tree.dot(g, x/K, y/K, w/K), from = mid($('.nav-group', nav));
    // a fork: leaves its stem below and bends up to its name
    const fork = (x0, y, x1, w, c) => { g.fillStyle = c; for (let i = 0; i <= 24; i++) { const [a, b] = Tree.bez([[x0, y+16], [x0+3, y+7], [x0+9, y], [x1, y]], i/24); d(a, b, Tree.lerp(w, 2, i/24)); } };
    const links = $$('ul>li>a', nav), cur = $('[aria-current]', nav), on = $('ol a.on', nav);
    g.fillStyle = ink; for (let y = from; y < root; y += K) d(x(y), y, 2);
    for (const a of links) if (a !== cur) fork(x(mid(a)), mid(a), 32, 2, ink);
    if (cur) { const y = mid(cur), ends = here.map(mid), low = ends.at(-1) ?? y; g.fillStyle = ink; for (let v = y+16; v < low+14; v += K) d(36+Math.sin(v*.02)*1.5, v, 2);
      if (here.length) { for (let i = 0; i <= 24; i++) { const [a, b] = Tree.bez([[x(low+34), low+38], [x(low), low+26], [35, low+28], [36, low+12]], i/24); d(a, b, 2); } }
      here.forEach((a, i) => a !== on && fork(36, ends[i], 56, 2, ink)); if (on) fork(36, mid(on), 56, 5, ask); fork(x(y), y, 32, 6, ask); }
    g.fillStyle = ink; for (let v = -9; v <= 22; v += K) { const u = (v-6)/16, t = 9*Math.sqrt(Math.max(0, 1-u*u))+Math.sin(v)*1.2; if (t > 1) g.fillRect(Math.round((x(root)+v-6)/K), Math.round((root-t*.5)/K), 1, Math.max(1, Math.round(t/K))); }
  };
  let last; const at = () => { let i = 0; heads.forEach((h, k) => { if (h && h.getBoundingClientRect().top < 160) i = k; }); if (heads.length && scrollY+innerHeight >= document.documentElement.scrollHeight-4) i = heads.length-1; if (i === last) return; last = i; here.forEach((a, k) => a.classList.toggle('on', k === i)); draw(); };
  document.fonts.ready.then(() => { at(); draw(); const c = $('[aria-current]', nav); if (c) list.scrollTop = c.getBoundingClientRect().top-list.getBoundingClientRect().top-list.clientHeight*.35; });
  addEventListener('scroll', at, {passive:true}); new ResizeObserver(draw).observe(nav); matchMedia('(prefers-color-scheme:dark)').addEventListener('change', draw);
}

const q = $('#q'), hits = $('#hits');
if (q) {
  const load = () => window.PAGES ? Promise.resolve() : new Promise(ok => { const s = document.createElement('script'); s.src = 'search.js'; s.onload = ok; document.head.append(s); });
  q.oninput = async () => {
    await load();
    const words = q.value.toLowerCase().split(/\s+/).filter(Boolean);
    hits.hidden = !words.length;
    const found = !words.length ? [] : PAGES.map(e => { const t = e.title.toLowerCase(), all = t + ' ' + e.text.toLowerCase(); return words.every(w => all.includes(w)) ? [words.filter(w => t.includes(w)).length, e] : 0; }).filter(Boolean).sort((a, b) => b[0] - a[0]).slice(0, 7);
    hits.replaceChildren(...found.map(([, e]) => { const li = document.createElement('li'), a = document.createElement('a'), s = document.createElement('small'); a.href = e.url; a.textContent = e.title; s.textContent = e.page; a.append(s); li.append(a); return li; }));
    const none = words.length > 0 && !found.length;
    if (none) { const li = document.createElement('li'); li.className = 'none'; li.textContent = 'Nothing matches.'; hits.append(li); }
  };
  q.onkeydown = e => { if (e.key === 'Enter') $('a', hits)?.click(); if (e.key === 'Escape') { q.value = ''; hits.hidden = true; q.blur(); } };
  addEventListener('keydown', e => { if (e.key === '/' && !/INPUT|TEXTAREA/.test(document.activeElement.tagName)) { e.preventDefault(); q.focus(); } });
}
const keys = $('#findkey');
if (keys) {
  const rows = $$('.text tbody tr'), count = $('#count'), all = $$('#main > *').filter(el => !el.matches('.filter,h1'));
  const show = () => {
    const w = keys.value.trim().toLowerCase().replace(/\s+then\s+/g, ' ').split(/\s+/).filter(Boolean);
    // a row also answers to the heading it stands under, so "ctrl+z w" finds W under "Ctrl+Z, then"
    let head = '', h = [];
    for (const el of all) {
      if (/^H[23]$/.test(el.tagName)) { head = el.textContent.toLowerCase(); if (el.tagName === 'H2') h = []; h.push(el); el.hidden = w.length > 0; }
      else if (el.matches('.tab')) {
        let any = false;
        for (const r of $$('tbody tr', el)) { r.hidden = !w.every(x => (head + ' ' + r.textContent.toLowerCase()).includes(x)); any ||= !r.hidden; }
        el.hidden = !any; if (any) h.forEach(x => (x.hidden = false));
      } else el.hidden = w.length > 0;
    }
    const n = rows.filter(r => !r.hidden).length; count.textContent = n === 1 ? '1 key' : n + ' keys';
  };
  keys.oninput = show; show();
}

// 404: the broken-off root, the koala asleep on it
const stump = $('#stump');
if (stump) {
  const g = stump.getContext('2d'); let it;
  const draw = () => { const W = innerWidth, H = stump.parentNode.offsetHeight, K = cell(), small = W <= 760, s = small ? 1.5 : Math.min(2.6, W/560), x = W/2, y = H*(small ? .48 : .56), r = Tree.rnd(5);
    stump.width = Math.ceil(W/K); stump.height = Math.ceil(H/K); stump.style.width = stump.width*K+'px'; stump.style.height = stump.height*K+'px'; g.fillStyle = colour('--ink');
    const h = v => { const u = v/90; return 34*Math.pow(Math.max(0, 1-u*u*.98), .55)+(5*Math.sin(v*.16)+3*Math.sin(v*.41+1))*(1-u*u); };
    for (let v = -92; v <= 88; v += .5) if (h(v) > 0) g.fillRect(Math.round((x+v*s)/K), Math.round((y-h(v)*.62*s)/K), Math.max(1, Math.ceil(.5*s/K)), Math.max(1, Math.round(h(v)*s/K)));
    for (const [v, lean, len] of [[-58, -15, 9], [-34, -8, 15], [36, 9, 13], [60, 14, 7]]) { for (let i = 0; i <= 60; i++) { const u = i/60; Tree.dot(g, (x+(v+lean*u)*s)/K, (y-(h(v)*.5+len*u)*s)/K, Tree.lerp(15, 10, u)*s*.8/K); }
      // broken off: splinters, longest on the outer side
      for (let i = -4; i <= 4; i += .5) g.fillRect(Math.round((x+(v+lean+i)*s)/K), Math.round((y-(h(v)*.5+len+3+(i*Math.sign(lean)+4)*.5+r()*3)*s)/K), Math.max(1, Math.ceil(.5*s/K)), Math.ceil(7*s/K)); }
    const p = {x:Math.round(x/K), y:Math.round((y-h(0)*.6*s)/K), face:1};
    if (!it) { it = new Koala({k:K, at:'root', place:() => p, route:() => [], screen:(a, b) => [a*cell(), b*cell()-scrollY]}); it.el.style.zIndex = 4; document.body.append(it.el); it.do('sleep'); } else { it.k = K; it.pos = {...it.pos, x:p.x, y:p.y}; it.paint(); } };
  draw(); addEventListener('resize', draw); addEventListener('scroll', () => it.paint(), {passive:true}); matchMedia('(prefers-color-scheme:dark)').addEventListener('change', draw);
}
