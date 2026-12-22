// The koala blinks, and every fourth time a wave runs over its tiles (app.css has the motion). It rests out of
// sight, when paused, and when less motion is asked for.
const koala = document.querySelector('.koala'), button = koala.querySelector('button');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
let visible = false, paused = false, blinks = 0;

function refresh() {
  button.hidden = reduced.matches;
  koala.classList.add('on');
  koala.classList.toggle('rest', paused || !visible);
}
// the end of a blink's loop is the koala at rest: a wave starts and is over within the next one
koala.addEventListener('animationiteration', e => {
  if (e.animationName === 'k-lid' && e.target.matches('.lid:last-child')) koala.classList.toggle('wave', ++blinks % 4 === 1);
});
button.onclick = () => {
  paused = !paused;
  button.ariaLabel = button.title = paused ? 'Play logo animation' : 'Pause logo animation';
  refresh();
};
button.title = button.ariaLabel;
reduced.addEventListener('change', refresh);
new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; refresh(); }).observe(koala);
