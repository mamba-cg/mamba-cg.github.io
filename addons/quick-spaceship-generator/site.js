const slideImage = document.querySelector('#slide-image');
const slideTitle = document.querySelector('#slide-title');
const slideCount = document.querySelector('#slide-count');
const slideDownload = document.querySelector('#slide-download');
const announcement = document.querySelector('#slide-announcement');
const toggle = document.querySelector('#slide-toggle');
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const heroGallery = document.querySelector('.hero-gallery');
const finishCarousel = document.querySelector('.finish-carousel');
const finishTrack = finishCarousel?.querySelector('.finish-carousel__track');
const finishGroup = finishTrack?.querySelector('.finish-carousel__group');
if (finishTrack && finishGroup) {
  const repeatedFinishes = finishGroup.cloneNode(true);
  repeatedFinishes.setAttribute('aria-hidden', 'true');
  finishTrack.append(repeatedFinishes);
  finishCarousel.classList.add('is-moving');
}
let currentSlide = 0;
let timer;
let playing = !reducedMotion.matches;
let galleryVisible = false;

// The landing page no longer includes the legacy artwork gallery. Keep its
// slideshow optional so its missing controls cannot stop the previews below.
if (slideImage && slideTitle && slideCount && slideDownload && announcement && toggle
  && heroGallery && document.querySelector('#slide-prev') && document.querySelector('#slide-next')
  && document.querySelector('#gallery-grid') && document.querySelector('#art-dialog')) {
const wrap = index => (index + shipSlides.length) % shipSlides.length;
const imagePath = (slug, thumbnail = false) => `assets/${slug}${thumbnail ? '-thumb' : ''}.webp`;

function showSlide(index, announce = false) {
  currentSlide = wrap(index);
  const [slug, title] = shipSlides[currentSlide];
  if (slideImage.getAttribute('src') !== imagePath(slug)) {
    slideImage.src = imagePath(slug);
    if (!reducedMotion.matches) {
      slideImage.getAnimations().forEach(animation => animation.cancel());
      slideImage.animate([{ opacity: .58 }, { opacity: 1 }], { duration: 280 });
    }
  }
  slideImage.alt = title;
  slideDownload.href = imagePath(slug);
  slideDownload.download = slug + '.webp';
  slideTitle.textContent = title;
  slideCount.textContent = `${currentSlide + 1} of ${shipSlides.length}`;
  if (announce) announcement.textContent = `${currentSlide + 1} of ${shipSlides.length}. ${title}`;
}

function scheduleSlide() {
  clearTimeout(timer);
  if (!playing || !galleryVisible || document.hidden || dialog.open) return;
  timer = setTimeout(() => {
    showSlide(currentSlide + 1);
    scheduleSlide();
  }, 6200);
}

function updatePlayback() {
  toggle.setAttribute('aria-label', playing ? 'Pause slideshow' : 'Play slideshow');
  toggle.firstElementChild.textContent = playing ? 'Ⅱ' : '▶';
  scheduleSlide();
}

function navigateSlide(offset) {
  showSlide(currentSlide + offset, true);
  scheduleSlide();
}

document.querySelector('#slide-prev').addEventListener('click', () => navigateSlide(-1));
document.querySelector('#slide-next').addEventListener('click', () => navigateSlide(1));
toggle.addEventListener('click', () => {
  playing = !playing;
  updatePlayback();
});
reducedMotion.addEventListener('change', ({ matches }) => {
  if (matches) playing = false;
  updatePlayback();
});
observeVisibility(heroGallery, visible => {
  galleryVisible = visible;
  scheduleSlide();
});
showSlide(0);
updatePlayback();

const grid = document.querySelector('#gallery-grid');
const dialog = document.querySelector('#art-dialog');
const artImage = document.querySelector('#art-image');
const artTitle = document.querySelector('#art-title');
const artDownload = document.querySelector('#art-download');
let currentArt = 0;
let artworkTrigger;

function showArtwork(index) {
  currentArt = wrap(index);
  const [slug, title] = shipSlides[currentArt];
  artImage.src = imagePath(slug);
  artDownload.href = artImage.src;
  artDownload.download = slug + ".webp";
  artImage.alt = title;
  artTitle.textContent = title;
}

for (const [index, [slug, title]] of shipSlides.entries()) {
  const button = document.createElement('button');
  const thumb = document.createElement('img');
  const label = document.createElement('span');
  button.type = 'button';
  button.className = 'gallery-card';
  button.setAttribute('aria-haspopup', 'dialog');
  thumb.src = imagePath(slug, true);
  thumb.alt = '';
  thumb.loading = 'lazy';
  thumb.width = 420;
  thumb.height = 236;
  label.textContent = title;
  button.append(thumb, label);
  button.addEventListener('click', () => {
    artworkTrigger = button;
    showArtwork(index);
    dialog.showModal();
    scheduleSlide();
  });
  grid.append(button);
}

document.querySelector('#art-close').addEventListener('click', () => dialog.close());
document.querySelector('#art-prev').addEventListener('click', () => showArtwork(currentArt - 1));
document.querySelector('#art-next').addEventListener('click', () => showArtwork(currentArt + 1));
dialog.addEventListener('keydown', event => {
  if (event.key === 'ArrowLeft') showArtwork(currentArt - 1);
  if (event.key === 'ArrowRight') showArtwork(currentArt + 1);
});
dialog.addEventListener('click', event => {
  if (event.target === dialog) dialog.close();
});
dialog.addEventListener('close', () => {
  artworkTrigger?.focus();
  scheduleSlide();
});
}


const atlasCards = Array.from(document.querySelectorAll('#atlas-list > li'));
const search = document.querySelector('#ship-search');
const family = document.querySelector('#ship-family');
function updateAtlas() {
  const term = search.value.trim().toLowerCase();
  let count = 0;
  for (const card of atlasCards) {
    const match = (family.value === 'All ships' || family.value === card.dataset.family)
      && card.textContent.toLowerCase().includes(term);
    card.hidden = !match;
    if (match) count++;
  }
  document.querySelector('#atlas-status').textContent = count
    ? `${count} ${count === 1 ? 'ship' : 'ships'}`
    : 'No ships match this search. Try another name or family.';
}
search.addEventListener('input', updateAtlas);
family.addEventListener('change', updateAtlas);
updateAtlas();

const formationMap = document.querySelector('#formation-map');
const formationChoice = document.querySelector('#formation-choice');
const fleetIcons = Array.from({ length: 9 }, () => {
  const hull = document.createElement('i');
  formationMap.append(hull);
  return hull;
});
function formationPosition(mode, i) {
  const side = i % 2 ? -1 : 1;
  const row = Math.ceil(i / 2);
  const angle = mode === 'Escort' ? (i - 1) * Math.PI / 4 : i * Math.PI * 2 / 9;
  switch (mode) {
    case 'Grid': return [24 + (i % 3) * 26, 22 + Math.floor(i / 3) * 28];
    case 'Column': return [50, 9 + i * 10];
    case 'Wedge': return [50 + side * row * 9, 18 + row * 16];
    case 'Ring': return [50 + Math.cos(angle) * 32, 50 + Math.sin(angle) * 35];
    case 'Escort': return i === 0 ? [50, 50] : [50 + Math.cos(angle) * 32, 50 + Math.sin(angle) * 35];
    default: return [18 + (i % 2) * 25 + (Math.floor(i / 2) % 2) * 9 + Math.floor(i / 4) * 15,
      62 - (Math.floor(i / 2) % 2) * 20 - Math.floor(i / 4) * 16 + (i % 2) * 12];
  }
}
function drawFormation() {
  fleetIcons.forEach((hull, index) => {
    const [x, y] = formationPosition(formationChoice.value, index);
    hull.style.left = `${x}%`;
    hull.style.top = `${y}%`;
    hull.classList.toggle('leader', index === 0 && formationChoice.value === 'Escort');
  });
  formationMap.setAttribute('aria-label', `Nine ships in ${formationChoice.value.toLowerCase()} formation`);
}
const formationButton = document.querySelector('#formation-tour');
let formationPlaying = !reducedMotion.matches;
let formationVisible = false;
let formationTimer;

function scheduleFormation() {
  clearTimeout(formationTimer);
  formationButton.textContent = formationPlaying ? 'Pause sequence' : 'Play sequence';
  if (!formationPlaying || !formationVisible) return;
  formationTimer = setTimeout(() => {
    formationChoice.selectedIndex = (formationChoice.selectedIndex + 1) % formationChoice.length;
    drawFormation();
    scheduleFormation();
  }, 6500);
}
formationButton.addEventListener('click', () => {
  formationPlaying = !formationPlaying;
  scheduleFormation();
});
formationChoice.addEventListener('change', () => {
  formationPlaying = false;
  scheduleFormation();
  drawFormation();
});
observeVisibility(formationMap, visible => {
  formationVisible = visible;
  scheduleFormation();
});
drawFormation();

const flightCanvas = document.querySelector('#flight-canvas');
const flightSource = document.querySelector('#flight-source');
const flightMode = document.querySelector('#flight-mode');
const flightButton = document.querySelector('#flight-play');
const pen = flightCanvas.getContext('2d');
let flightProgress = .32;
let flightFrame = 0;
let flightStart = 0;

function positionOnPath(t) {
  const curved = flightMode.value !== 'Straight';
  return [65 + t * 770, 126 + (curved ? Math.sin(t * Math.PI * 2) * 61 : 0)];
}
function drawFlight() {
  pen.clearRect(0, 0, 900, 260);
  pen.beginPath();
  for (let j = 0; j <= 120; j++) pen.lineTo(...positionOnPath(j / 120));
  pen.setLineDash([5, 8]);
  pen.strokeStyle = '#6d8899';
  pen.lineWidth = 2;
  pen.stroke();
  pen.setLineDash([]);
  const count = flightSource.value === 'Fleet' ? 3 : 1;
  for (let i = 0; i < count; i++) {
    const stagger = flightMode.value === 'Individual Paths';
    const t = Math.max(0, Math.min(1, flightProgress * (stagger ? 1.24 : 1) - (stagger ? i * .12 : 0)));
    const [x, y] = positionOnPath(t);
    const next = positionOnPath(t + .001);
    pen.save();
    pen.translate(x, y);
    pen.rotate(Math.atan2(next[1] - y, next[0] - x));
    if (i && !stagger) pen.translate(-28, i === 1 ? -24 : 24);
    pen.beginPath();
    pen.moveTo(17, 0); pen.lineTo(-12, -8); pen.lineTo(-5, 0); pen.lineTo(-12, 8);
    pen.closePath();
    pen.fillStyle = i ? '#8de6e3' : '#ffc077';
    pen.fill();
    pen.restore();
  }
}
function stopFlight() {
  cancelAnimationFrame(flightFrame);
  flightFrame = 0;
  flightButton.textContent = 'Play flight';
}
function advanceFlight(time) {
  flightProgress = Math.min(1, (time - flightStart) / 4100);
  drawFlight();
  if (flightProgress < 1) flightFrame = requestAnimationFrame(advanceFlight);
  else {
    stopFlight();
    scheduleNextFlight();
  }
}
const flightSequence = [
  ['Single ship', 'Straight'], ['Single ship', 'Group Path'],
  ['Fleet', 'Straight'], ['Fleet', 'Group Path'], ['Fleet', 'Individual Paths']
];
let flightTour = !reducedMotion.matches;
let flightVisible = false;
let flightIndex = 0;
let flightTimer;
let tourStarted = false;

function playFlight() {
  if (flightProgress >= 1) flightProgress = 0;
  flightStart = performance.now() - flightProgress * 4100;
  flightButton.textContent = 'Pause flight';
  flightFrame = requestAnimationFrame(advanceFlight);
}
function showFlightStep() {
  [flightSource.value, flightMode.value] = flightSequence[flightIndex];
  flightProgress = 0;
  drawFlight();
  playFlight();
}
function scheduleNextFlight() {
  clearTimeout(flightTimer);
  if (!flightVisible || !flightTour) return;
  flightButton.textContent = 'Pause sequence';
  flightTimer = setTimeout(() => {
    flightIndex = (flightIndex + 1) % flightSequence.length;
    showFlightStep();
  }, 2400);
}
flightButton.addEventListener('click', () => {
  const wasPlaying = flightTour || Boolean(flightFrame);
  flightTour = false;
  clearTimeout(flightTimer);
  stopFlight();
  if (!wasPlaying) playFlight();
});
[flightSource, flightMode].forEach(control => control.addEventListener('change', () => {
  flightTour = false;
  clearTimeout(flightTimer);
  stopFlight();
  flightProgress = .32;
  drawFlight();
}));
drawFlight();
observeVisibility(flightCanvas, visible => {
  flightVisible = visible;
  clearTimeout(flightTimer);
  if (!visible) return stopFlight();
  if (!flightTour) return;
  if (!tourStarted) {
    tourStarted = true;
    showFlightStep();
  } else if (flightProgress >= 1) {
    scheduleNextFlight();
  } else {
    playFlight();
  }
});
reducedMotion.addEventListener('change', ({ matches }) => {
  if (!matches) return;
  formationPlaying = false;
  scheduleFormation();
  flightTour = false;
  clearTimeout(flightTimer);
  stopFlight();
});

const shipImageReveals = document.querySelectorAll('[data-ship-reveal]');
if (shipImageReveals.length) {
  const reduceImageMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduceImageMotion || !('IntersectionObserver' in window)) {
    shipImageReveals.forEach(image => image.classList.add('is-visible'));
  } else {
    document.documentElement.classList.add('ship-reveal-ready');
    const shipImageObserver = new IntersectionObserver((entries, observer) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      }
    }, { threshold: 0.08, rootMargin: '0px 0px -8% 0px' });
    shipImageReveals.forEach(image => shipImageObserver.observe(image));
  }
}

// Each preview keeps its place while the visitor reads another section.
function observeVisibility(element, callback) {
  let inView = false;
  const notify = () => callback(inView && !document.hidden);
  new IntersectionObserver(([entry]) => {
    inView = entry.isIntersecting && entry.intersectionRatio >= .35;
    notify();
  }, { threshold: [0, .35] }).observe(element);
  document.addEventListener('visibilitychange', notify);
}

// Measure again after opening each panel because it moves later summaries.
const unreadSummaries = new Set(document.querySelectorAll('details > summary'));
let readingFrame = 0;
function revealReadingArea() {
  readingFrame = 0;
  const readingEdge = document.documentElement.clientHeight - 96;
  for (const summary of unreadSummaries) {
    const rect = summary.getBoundingClientRect();
    if (rect.bottom <= 0 || rect.top >= readingEdge) continue;
    unreadSummaries.delete(summary);
    summary.parentElement.open = true;
  }
}
function queueReadingUpdate() {
  if (!readingFrame && unreadSummaries.size) readingFrame = requestAnimationFrame(revealReadingArea);
}
for (const summary of unreadSummaries) {
  summary.addEventListener('click', () => unreadSummaries.delete(summary), { once: true });
}
window.addEventListener('scroll', queueReadingUpdate, { passive: true });
window.addEventListener('resize', queueReadingUpdate);
window.addEventListener('pageshow', queueReadingUpdate);
new ResizeObserver(queueReadingUpdate).observe(document.querySelector('main'));
queueReadingUpdate();
