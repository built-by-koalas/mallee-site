// Paint only at layout time. The hilltop shares the playable tree's root.
function paintDusk(canvas, width, root) {
  const scale = Math.max(2, Math.round(root / 190));
  const w = canvas.width = Math.ceil(width / scale), y = Math.round(root / scale);
  canvas.height = y + 24;
  canvas.style.height = canvas.height * scale + 'px';
  const ctx = canvas.getContext('2d');
  let seed = 731;
  const rand = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  function rect(color, x, top, size = 1, height = 1) {
    ctx.fillStyle = color;
    ctx.fillRect(Math.round(x), Math.round(top), Math.round(size), Math.round(height));
  }
  const sky = ctx.createLinearGradient(0, 0, 0, y);
  for (const [at, color] of [[0,'#13152e'], [.28,'#373668'], [.54,'#945382'], [.72,'#f7857b'], [.88,'#ffca84']]) sky.addColorStop(at, color);
  rect(sky, 0, 0, w, y);
  for (let i = 0; i < w*y/950; i++) {
    const x = rand()*w, h = rand()*y*.57;
    rect(i%4 ? '#b6b1dc' : '#fff4cb', x, h);
    if (i%14 === 0) { rect('#e4cede', x-1, h, 3); rect('#fff6d5', x, h-1, 1, 3); }
  }
  const sun = w*.125, r = Math.min(w*.085, y*.099);
  for (let j = -Math.floor(r); j <= r; j++) {
    const dx = Math.sqrt(r*r-j*j);
    rect(j < 0 ? '#fff4bc' : '#ffde91', sun-dx, y*.614+j, 2*dx);
  }
  // Flat banks of backlit clouds, broken up into short, stepped runs.
  for (let i = 0; i < w/25; i++) {
    const x = rand()*w, h = (.32+rand()*.42)*y, length = 5+rand()*w*.14;
    for (let k = 0; k < 5; k++) {
      const left = x + rand()*length*.6, depth = 1+rand()*4;
      rect('#ee87a236', left, h-depth, length*.55, depth);
    }
    rect('#ffb48e80', x, h, length);
  }
  for (const [level, color] of [[.72,'#915075'], [.78,'#573d69'], [.83,'#302d55'], [.9,'#18213b']]) {
    let noise = 0;
    for (let x = 0; x < w; x++) {
      noise = noise*.92 + rand()-.5;
      const u = x/w, wave = Math.sin(14*u+level*50)+.45*Math.cos(39*u+level*120);
      const h = y*(level+.04*wave-.14*Math.pow(2*u-1, 2))+noise;
      rect(color, x, h, 1, y-h+1);
      if (level >= .83 && rand() < .13) {
        const tall = Math.floor(3+rand()*y*.08);
        for (let j = 0; j < tall; j++) {
          const d = Math.floor((tall-j)*(.1+rand()*.27));
          rect(color, x-d, h-j, 2*d+1);
        }
      }
    }
  }
  for (let x = 0; x < w; x++) {
    const h = y - 7*Math.sin(2*Math.PI*x/w)**2 + Math.cos(x*.16)*2;
    rect('#101326', x, h, 1, y+24-h);
    const tuft = Math.floor(rand()**3*6);
    rect('#235058', x, h-tuft, 1, tuft+1);
    if (rand()<.08) rect(rand()<.6 ? '#ffac75' : '#ffe29d', x, h-tuft-1, 2);
    if (rand()<.15) rect('#1c273d', x, h+2+rand()*9, 2);
  }
}
