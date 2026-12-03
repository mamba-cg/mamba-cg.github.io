const video = document.querySelector('#demo-video');
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

if (!reducedMotion.matches) {
  video.play().catch(() => {
    // The native controls remain available if the browser blocks autoplay.
  });
}

for (const button of document.querySelectorAll('.step')) {
  button.hidden = false;
  button.addEventListener('click', () => {
    const seek = () => {
      video.pause();
      video.currentTime = Number(button.dataset.time);
    };
    if (video.readyState >= 1) {
      seek();
    } else {
      video.addEventListener('loadedmetadata', seek, { once: true });
      video.load();
    }
    video.scrollIntoView({ block: 'center', behavior: reducedMotion.matches ? 'instant' : 'smooth' });
    video.focus({ preventScroll: true });
  });
}

if (!reducedMotion.matches && 'IntersectionObserver' in window) {
  const appear = new IntersectionObserver((entries, observer) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.animate(
        [{ opacity: .67, transform: 'translateY(12px)' }, { opacity: 1, transform: 'none' }],
        { duration: 360, easing: 'ease-out' }
      );
      observer.unobserve(entry.target);
    }
  }, { threshold: .12 });
  for (const tile of document.querySelectorAll('.phase, .specimens figure, .feature-list article, .closing')) {
    appear.observe(tile);
  }
}
