const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const plates = Array.from(document.querySelectorAll('.plate'));
const motion = document.querySelector('#motion');
const still = document.querySelector('#still');
const strip = document.querySelector('.strip');
let selected = plates.findIndex(plate => plate.getAttribute('aria-pressed') === 'true');

function configurePlayback(video) {
  const button = video.parentElement.querySelector('.toggle');
  let automatic = !reduced.matches;
  let visible = false;

  function updateButton() {
    button.hidden = video.hidden;
    button.textContent = video.paused ? 'Play' : 'Pause';
    button.setAttribute('aria-label', button.textContent + ' animation');
  }

  function sync() {
    if (visible && automatic && !video.hidden) {
      video.play().catch(updateButton);
    } else {
      video.pause();
    }
    updateButton();
  }

  button.addEventListener('click', () => {
    automatic = video.paused;
    sync();
  });
  video.addEventListener('play', updateButton);
  video.addEventListener('pause', updateButton);
  video.addEventListener('error', () => {
    button.hidden = true;
    if (video === motion) video.hidden = true;
  });
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    sync();
  }, { threshold: .12 }).observe(video.parentElement);
  reduced.addEventListener('change', () => {
    automatic = !reduced.matches;
    sync();
  });
  return sync;
}

configurePlayback(document.querySelector('.hero video'));
const syncGallery = configurePlayback(motion);

function showNeighbors() {
  const count = getComputedStyle(strip).gridTemplateColumns.split(' ').length;
  const start = Math.max(0, Math.min(selected - Math.floor(count / 2), plates.length - count));
  plates.forEach((plate, index) => {
    plate.hidden = index < start || index >= start + count;
  });
}

function selectPlate(index) {
  plates[selected].setAttribute('aria-pressed', 'false');
  selected = (index + plates.length) % plates.length;
  const plate = plates[selected];
  plate.setAttribute('aria-pressed', 'true');
  const {key, title, summary, look, movie} = plate.dataset;
  still.src = plate.querySelector('img').src;
  still.alt = title;
  motion.pause();
  motion.hidden = movie !== '1';
  if (!motion.hidden) {
    motion.poster = still.src;
    motion.src = 'assets/' + key + '.mp4';
    motion.setAttribute('aria-label', title + ' animation');
  }
  syncGallery();
  document.querySelector('#title').textContent = title;
  document.querySelector('#description').textContent = summary;
  document.querySelector('#look').textContent = look;
  document.querySelector('#position').textContent = (selected + 1) + ' / ' + plates.length;
  showNeighbors();
  if (!reduced.matches) {
    document.querySelector('.print').animate([{opacity: .45}, {opacity: 1}], {duration: 400});
  }
}

plates.forEach((plate, index) => plate.addEventListener('click', () => selectPlate(index)));
document.querySelector('#prev').addEventListener('click', () => selectPlate(selected - 1));
document.querySelector('#next').addEventListener('click', () => selectPlate(selected + 1));
showNeighbors();
window.addEventListener('resize', showNeighbors);
let startX;
strip.addEventListener('touchstart', event => { startX = event.touches[0].clientX; }, {passive: true});
strip.addEventListener('touchend', event => {
  const offset = event.changedTouches[0].clientX - startX;
  if (Math.abs(offset) > 40) selectPlate(selected - Math.sign(offset));
});

const entrance = new IntersectionObserver(entries => {
  for (const entry of entries) {
    if (!entry.isIntersecting) continue;
    entry.target.classList.add('enter');
    entrance.unobserve(entry.target);
  }
});
document.querySelectorAll('.intro, .print, .notes, .panel, .guide-copy, .menu, .setup > div, .studio, .textures figure, .cover, .palette-tip')
  .forEach(element => entrance.observe(element));
