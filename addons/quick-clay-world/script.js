/* Videos play while they are on the screen, so they do not load or run all at once. */
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const watcher = new IntersectionObserver(list => list.forEach(e => {
  if (e.isIntersecting && !calm) e.target.play().catch(() => {}); else e.target.pause();
}), { threshold: .35 });
document.querySelectorAll('video:not(.film)').forEach(video => {
  if (calm) { video.autoplay = false; video.controls = true; }
  watcher.observe(video);
});
