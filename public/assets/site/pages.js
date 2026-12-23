// What every quiet page shares: Copy, the contents drawn as a stem, search and the key finder.
const $ = (s, at = document) => at.querySelector(s), $$ = (s, at = document) => [...at.querySelectorAll(s)];
for (const pre of $$('.text pre')) {  // the button's box doesn't scroll, so a long line passes beside it
  const b = document.createElement('button'), box = document.createElement('div'); b.type = 'button'; b.textContent = 'Copy'; b.dataset.copy = ''; box.className = 'pre'; pre.replaceWith(box); box.append(pre, b);
}
for (const b of $$('[data-copy]')) b.onclick = () => navigator.clipboard.writeText((document.getElementById(b.dataset.copy) ?? $('code', b.parentNode)).textContent).then(() => { b.textContent = 'Copied'; setTimeout(() => (b.textContent = 'Copy'), 1500); });
const colour = n => getComputedStyle(document.documentElement).getPropertyValue(n).trim(), cell = () => innerWidth >= 1700 ? 3 : 2;

const list = $('.contents'), here = $$('.contents ol a'), heads = here.map(a => document.getElementById(decodeURIComponent(a.hash.slice(1))));
if (list) {
  const nav = $('nav', list), cv = $('canvas', nav), g = cv.getContext('2d'), small = matchMedia('(max-width:760px)');
  if (small.matches) list.open = false;
  small.onchange = () => { list.open = !small.matches; };
  const draw = () => {
    const K = cell(), h = nav.offsetHeight, top = nav.getBoundingClientRect().top; if (!h) return;
    cv.width = Math.ceil(70/K); cv.height = Math.ceil(h/K); cv.style.width = cv.width*K+'px'; cv.style.height = cv.height*K+'px';
    const ink = colour('--ink'), ask = colour('--ask'), root = h-12, x = () => 10, mid = a => { const r = a.getBoundingClientRect(); return r.top+r.height/2-top; }, d = (x, y, w) => Tree.dot(g, x/K, y/K, w/K), from = mid($('.nav-group', nav));
    // a fork: leaves its stem below and bends up to its name
    const fork = (x0, y, x1, w, c) => { g.fillStyle = c; for (let i = 0; i <= 80; i++) { const [a, b] = Tree.bez([[x0, y+16], [x0+3, y+7], [x0+9, y], [x1, y]], i/80); d(a, b, Tree.lerp(w, 2, i/80)); } };
    const links = $$('ul>li>a', nav), cur = $('[aria-current]', nav), on = $('ol a.on', nav);
    g.fillStyle = ink; for (let y = from; y < root; y += K) d(x(y), y, 2);
    for (const a of links) if (a !== cur) fork(x(mid(a)), mid(a), 32, 2, ink);
    if (cur) { const y = mid(cur), ends = here.map(mid), low = ends.at(-1) ?? y; g.fillStyle = ink; for (let v = y+16; v < low+17; v += K) d(36, v, 2);
      here.forEach((a, i) => a !== on && fork(36, ends[i], 56, 2, ink)); if (on) fork(36, mid(on), 56, 5, ask); fork(x(y), y, 32, 6, ask); }
    g.fillStyle = ink; for (let v = -9; v <= 22; v += K) { const u = (v-6)/16, t = 9*Math.sqrt(Math.max(0, 1-u*u))+Math.sin(v)*1.2; if (t > 1) g.fillRect(Math.round((x(root)+v-6)/K), Math.round((root-t*.5)/K), 1, Math.max(1, Math.round(t/K))); }
  };
  let last; const at = () => { let i = 0; heads.forEach((h, k) => { if (h && h.getBoundingClientRect().top < 160) i = k; }); if (heads.length && scrollY+innerHeight >= document.documentElement.scrollHeight-4) i = heads.length-1; if (i === last) return; last = i; here.forEach((a, k) => a.classList.toggle('on', k === i)); draw(); };
  document.fonts.ready.then(() => { at(); draw(); const c = $('[aria-current]', nav); if (c) list.scrollTop = c.getBoundingClientRect().top-list.getBoundingClientRect().top-list.clientHeight*.35; });
  addEventListener('scroll', at, {passive:true}); new ResizeObserver(draw).observe(nav); matchMedia('(prefers-color-scheme:dark)').addEventListener('change', draw);
}

const q = $('#q'), hits = $('#hits');
if (q) {
  let entries;
  q.oninput = async () => {
    entries ??= await (await fetch('/docs/search.json')).json();
    const words = q.value.toLowerCase().split(/\s+/).filter(Boolean);
    hits.hidden = !words.length;
    const found = !words.length ? [] : entries.map(e => { const t = e.title.toLowerCase(), all = t + ' ' + e.text.toLowerCase(); return words.every(w => all.includes(w)) ? [words.filter(w => t.includes(w)).length, e] : 0; }).filter(Boolean).sort((a, b) => b[0] - a[0]).slice(0, 7);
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

// 404: the root with its stems cut, the koala asleep on it
const stump = $('#stump');
if (stump) {
  const g = stump.getContext('2d'); let it;
  const draw = () => { const W = innerWidth, H = stump.parentNode.offsetHeight, K = cell(), small = W <= 760, s = small ? 1.5 : Math.min(2.6, W/560), x = W/2, y = H*(small ? .48 : .56);
    stump.width = Math.ceil(W/K); stump.height = Math.ceil(H/K); stump.style.width = stump.width*K+'px'; stump.style.height = stump.height*K+'px'; g.fillStyle = colour('--ink');
    // a low swelling that runs out into roots; h: how high it is there, level where the koala sleeps
    const h = v => 21*Math.pow(Math.max(0, 1-v*v/8100), .7)+(2*Math.sin(v*.16)+1.2*Math.sin(v*.41+1))*(1-v*v/8100)*Math.max(0, Math.min(1, (Math.abs(v)-16)/14)), run = (a, b, w0, w1) => { for (let i = 0; i <= 90; i++) { const u = i/90; Tree.dot(g, (x+Tree.lerp(a[0], b[0], u)*s)/K, (y-(Tree.lerp(a[1], b[1], u)-4*Math.sin(u*Math.PI*1.5))*s)/K, Tree.lerp(w0, w1, u)*s/K); } };
    for (let v = -90; v <= 90; v += .5) if (h(v) > 0) g.fillRect(Math.round((x+v*s)/K), Math.round((y-h(v)*.7*s)/K), Math.max(1, Math.ceil(.5*s/K)), Math.max(1, Math.round(h(v)*s/K)));
    for (const [a, b, w] of [[[-70, 0], [-118, -9], 7], [[-52, -3], [-84, -17], 6], [[60, -2], [96, -15], 6], [[72, 0], [116, -5], 6]]) run(a, b, w, 1);
    // the stems, cut: each shows its cut end, a pale face
    for (const [v, lean, len] of [[-60, -9, 12], [-35, -4, 19], [37, 5, 16], [61, 9, 10]]) { const foot = h(v)*.3, X = x+(v+lean)*s, Y = y-(foot+len)*s;
      for (let i = 0; i <= 60; i++) { const u = i/60; Tree.dot(g, (x+(v+lean*u)*s)/K, (y-(foot+len*u)*s)/K, Tree.lerp(15, 12, u)*s/K); }
      for (const [r, c] of [[7, '--ink'], [5, '--ground']]) { g.fillStyle = colour(c); const a = r*s/K, b = a*.45; for (let e = -Math.floor(b); e <= b; e++) { const w = Math.round(a*Math.sqrt(1-e*e/(b*b || 1))); g.fillRect(Math.round(X/K)-w, Math.round(Y/K-3*s/K)+e, 2*w, 1); } } g.fillStyle = colour('--ink'); }
    const p = {x:Math.round(x/K), y:Math.round((y-h(0)*.7*s)/K+1), face:1};
    if (!it) { it = new Koala({k:K, at:'root', place:() => p, route:() => [], screen:(a, b) => [a*cell(), b*cell()-scrollY]}); it.el.style.zIndex = 4; document.body.append(it.el); it.do('sleep', {curled:true}); } else { it.k = K; it.pos = {...it.pos, x:p.x, y:p.y}; it.paint(); } };
  draw(); addEventListener('resize', draw); addEventListener('scroll', () => it.paint(), {passive:true}); matchMedia('(prefers-color-scheme:dark)').addEventListener('change', draw);
}
