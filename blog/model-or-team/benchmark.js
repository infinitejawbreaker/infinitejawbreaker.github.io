// Horizontal position always represents elapsed time. Stack nearby runs so
// every marker has its own 24px target, including on narrow screens.
const tip = document.createElement('div');
tip.className = 'run-tip';
tip.hidden = true;
document.body.append(tip);
let pinned = null;
let current = null;

function show(dot) {
  current = dot;
  tip.hidden = !dot;
  if (!dot) return;
  tip.textContent = dot.dataset.tip;
  const rect = dot.getBoundingClientRect();
  const left = rect.left + rect.width / 2 - tip.offsetWidth / 2;
  const above = rect.top - tip.offsetHeight - 5;
  tip.style.left = Math.max(8, Math.min(left, document.documentElement.clientWidth - tip.offsetWidth - 8)) + 'px';
  tip.style.top = (above > 5 ? above : rect.bottom + 5) + 'px';
}

function pin(dot) {
  pinned?.setAttribute('aria-pressed', 'false');
  pinned = dot;
  pinned?.setAttribute('aria-pressed', 'true');
  show(pinned);
}

function layout(track) {
  const dots = [...track.querySelectorAll('.dot')].sort((a,b) => a.offsetLeft - b.offsetLeft);
  const clusters = [];
  for (const dot of dots) {
    const last = clusters.at(-1);
    if (!last || dot.offsetLeft - last.at(-1).offsetLeft >= 25) clusters.push([dot]);
    else last.push(dot);
  }
  const height = Math.max(...clusters.map(group => group.length)) * 25 + 7;
  track.style.setProperty('--height', height + 'px');
  for (const group of clusters) {
    group.forEach((dot, i) => {
      dot.style.setProperty('--offset', (i - (group.length - 1) / 2) * 25 + 'px');
    });
  }
}

const observer = new ResizeObserver(entries => {
  for (const entry of entries) layout(entry.target);
  if (current) show(current);
});
for (const track of document.querySelectorAll('.track')) {
  track.dataset.end = track.closest('.series').querySelector('.ticks').lastElementChild.textContent;
  observer.observe(track);
}
for (const dot of document.querySelectorAll('.dot')) {
  dot.setAttribute('aria-pressed','false');
  dot.addEventListener('pointerenter', e => { if (e.pointerType !== 'touch') show(dot); });
  dot.addEventListener('pointerleave', () => show(pinned));
  dot.addEventListener('focus', () => show(dot));
  dot.addEventListener('blur', () => pin(null));
  dot.addEventListener('click', () => pin(pinned === dot ? null : dot));
}
document.addEventListener('pointerdown', e => { if (!e.target.closest('.dot')) pin(null); });
document.addEventListener('keydown', e => { if (e.key === 'Escape') pin(null); });
window.addEventListener('scroll', () => { if (current) pin(null); }, {passive:true});

// Follow links from the comparison chart straight to the relevant run table.
function openModel(hash) {
  const model = document.getElementById(hash.slice(1));
  if (!model?.matches('details')) return;
  model.open = true;
  model.querySelector('summary').focus({preventScroll:true});
  model.scrollIntoView({block:'start'});
}
document.querySelectorAll('.series h3 a').forEach(link => {
  link.addEventListener('click', () => openModel(link.hash));
});
window.addEventListener('hashchange', () => openModel(location.hash));
openModel(location.hash);
