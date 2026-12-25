// Local wall time, without location access. The hilltop shares the tree's root.
function paintSky(canvas, width, root, ground) {
  const date = new Date(), hour = date.getHours() + date.getMinutes()/60;
  // Sky from zenith to horizon, then the four ridges from far to near.
  const night = ['#090f23','#162345','#273d69','#535385','#8573a0','#454977','#31365e','#22294e','#171e38'];
  const dawn = ['#22284b','#535997','#d27e99','#ffb377','#ffe29c','#926384','#59486f','#333758','#1d2642'];
  const day = ['#153562','#327eb8','#71beda','#b1e0dc','#fff4ce','#6598a9','#426382','#284464','#192d49'];
  const dusk = ['#13152e','#373668','#945382','#f7857b','#ffca84','#915075','#573d69','#302d55','#18213b'];
  const phases = [[0,night],[5,night],[6,dawn],[9,day],[16,day],[18,dusk],[20,night],[24,night]];
  const next = phases.findIndex(([time]) => time > hour);
  const [start, from] = phases[next-1], [end, to] = phases[next];
  const blend = (hour-start)/(end-start);
  const palette = from.map((color, i) => {
    const channels = [1,3,5].map(k => {
      const a = parseInt(color.slice(k,k+2),16), b = parseInt(to[i].slice(k,k+2),16);
      return Math.round(a+(b-a)*blend);
    });
    return 'rgb('+channels.join(',')+')';
  });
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
  [0,.28,.54,.72,.88].forEach((at,i) => sky.addColorStop(at, palette[i]));
  rect(sky, 0, 0, w, y);
  const daylight = Math.min(1, Math.max(0, (6-Math.abs(hour-12))/2));
  ctx.globalAlpha = 1-daylight;
  for (let i = 0; i < w*y/950; i++) {
    const x = rand()*w, h = rand()*y*.57;
    rect(i%4 ? '#b6b1dc' : '#fff4cb', x, h);
    if (i%14 === 0) { rect('#e4cede', x-1, h, 3); rect('#fff6d5', x, h-1, 1, 3); }
  }
  const moon = hour < 6 || hour >= 18;
  const progress = ((hour+6)%12)/12;
  const x = w*(.1+.8*progress), h = y*(.73-.45*Math.sin(Math.PI*progress));
  const r = Math.min(w*.078, y*.086);
  ctx.globalAlpha = 1;
  for (let j = -Math.floor(r); j <= r; j++) {
    const dx = Math.sqrt(r*r-j*j);
    const shade = moon ? '#fff8dd' : j < 0 ? '#fff4bc' : '#ffde91';
    const cut = moon ? Math.sqrt(Math.max(0,r*r-(j+r*.28)**2))-r*.55 : 0;
    rect(shade, x-dx, h+j, moon ? Math.min(2*dx, Math.max(0,dx-cut)) : 2*dx);
  }
  // Flat banks of backlit clouds, broken up into short, stepped runs.
  for (let i = 0; i < w/25; i++) {
    const x = rand()*w, h = (.32+rand()*.42)*y, length = 5+rand()*w*.14;
    for (let k = 0; k < 5; k++) {
      const left = x + rand()*length*.6, depth = 1+rand()*4;
      rect(moon ? '#a797ea20' : '#fff2e33d', left, h-depth, length*.55, depth);
    }
    rect(moon ? '#b69bd44a' : '#ffe1bf91', x, h, length);
  }
  for (const [i, level] of [.72,.78,.83,.9].entries()) {
    const color = palette[5+i];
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
    rect(ground, x, h, 1, y+24-h);
    const tuft = Math.floor(rand()**3*6);
    rect('#235058', x, h-tuft, 1, tuft+1);
    if (rand()<.08) rect(rand()<.6 ? '#ffac75' : '#ffe29d', x, h-tuft-1, 2);
    if (rand()<.15) rect('#1c273d', x, h+2+rand()*9, 2);
  }
}
