const progressBar = document.getElementById('scrollProgress');
const syncProgress = () => {
  if (!progressBar) return;
  const max = document.documentElement.scrollHeight - window.innerHeight;
  const ratio = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
  progressBar.style.transform = `scaleX(${ratio})`;
};

window.addEventListener('scroll', syncProgress, { passive: true });
syncProgress();

document.querySelectorAll('.skip-link').forEach((link) => {
  link.addEventListener('click', () => {
    const id = link.getAttribute('href');
    if (!id || id === '#') return;
    const target = document.querySelector(id);
    if (target) {
      target.focus({ preventScroll: true });
    }
  });
});
