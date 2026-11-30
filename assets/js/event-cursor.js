'use strict';

(() => {
  const dot = document.querySelector('.event-cursor--dot');
  const ring = document.querySelector('.event-cursor--ring');
  if (!dot || !ring) return;

  const enabled = window.matchMedia(
    '(min-width: 1025px) and (hover: hover) and ' +
    '(pointer: fine) and (prefers-reduced-motion: no-preference)'
  );

  const interactive = 'a, button, summary, [role="button"]';

  let mouseX = 0;
  let mouseY = 0;
  let ringX = 0;
  let ringY = 0;
  let visible = false;
  let frame = 0;
  let lastTime = 0;

  function position(element, x, y, radius) {
    element.style.transform =
      `translate3d(${x - radius}px, ${y - radius}px, 0)`;
  }

  function setHover(target) {
    const active = Boolean(
      target instanceof Element && target.closest(interactive)
    );

    dot.classList.toggle('is-hovered', active);
    ring.classList.toggle('is-hovered', active);
  }

  function hide() {
    visible = false;
    window.cancelAnimationFrame(frame);
    frame = 0;
    lastTime = 0;

    for (const element of [dot, ring]) {
      element.classList.remove('is-visible', 'is-hovered');
    }
  }

  function animate(time) {
    frame = 0;
    if (!visible || !enabled.matches) return;

    const elapsed = lastTime ? Math.min(time - lastTime, 64) : 16.67;
    lastTime = time;

    const easing = 1 - Math.pow(8 / 9, elapsed / 16.67);
    ringX += (mouseX - ringX) * easing;
    ringY += (mouseY - ringY) * easing;

    const settled =
      Math.abs(mouseX - ringX) < 0.1 &&
      Math.abs(mouseY - ringY) < 0.1;

    if (settled) {
      ringX = mouseX;
      ringY = mouseY;
    }

    position(ring, ringX, ringY, 15);

    if (!settled) {
      frame = window.requestAnimationFrame(animate);
    } else {
      lastTime = 0;
    }
  }

  document.addEventListener('pointermove', (event) => {
    if (!enabled.matches || event.pointerType !== 'mouse') {
      hide();
      return;
    }

    mouseX = event.clientX;
    mouseY = event.clientY;

    if (!visible) {
      visible = true;
      ringX = mouseX;
      ringY = mouseY;

      position(ring, ringX, ringY, 15);
      dot.classList.add('is-visible');
      ring.classList.add('is-visible');
    }

    position(dot, mouseX, mouseY, 5);
    setHover(event.target);

    if (!frame) {
      frame = window.requestAnimationFrame(animate);
    }
  }, { passive: true });

  document.addEventListener('pointerover', (event) => {
    if (visible) setHover(event.target);
  });

  document.documentElement.addEventListener('pointerleave', hide);
  window.addEventListener('blur', hide);

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) hide();
  });

  enabled.addEventListener('change', hide);
})();
