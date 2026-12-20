import {logo} from './mallee-mark.mjs';

const button = document.querySelector('.tree button');
const canvas = button.querySelector('canvas');
const ctx = canvas.getContext('2d');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');

if (ctx) {
  const cols = canvas.width / 10;
  const frame = logo(cols, canvas.height / 16, 10 / 16);
  ctx.font = 'bold 16px Menlo, Consolas, monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  let visible = false, paused = false, elapsed = 0, last = 0, request;

  function draw(now) {
    if (!last || now - last >= 1000 / 25) {
      if (last) elapsed += now - last;
      last = now;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      frame(elapsed).forEach((cell, i) => {
        if (!cell) return;
        ctx.fillStyle = cell.css;
        ctx.fillText(cell.glyph, (i % cols) * 10 + 5, Math.floor(i / cols) * 16 + 8);
      });
      button.hidden = false;
    }
    request = requestAnimationFrame(draw);
  }

  function refresh() {
    cancelAnimationFrame(request);
    last = 0;
    if (reduced.matches) button.hidden = true;
    else if (paused) button.hidden = false;
    else if (visible && !document.hidden) request = requestAnimationFrame(draw);
  }

  button.onclick = () => {
    paused = !paused;
    button.ariaLabel = button.title = paused ? 'Play logo animation' : 'Pause logo animation';
    refresh();
  };
  button.title = button.ariaLabel;
  reduced.addEventListener('change', refresh);
  document.addEventListener('visibilitychange', refresh);
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    refresh();
  }).observe(button.parentElement);
}
