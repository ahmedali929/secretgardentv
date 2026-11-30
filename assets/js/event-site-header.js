'use strict';

(() => {
  const header = document.querySelector('#site-header');
  if (!header) return;

  const toggle = header.querySelector('.mobile-nav-toggler');
  const drawer = header.querySelector('.mobile-menu');
  const closeButton = drawer.querySelector('.close-btn');
  const backdrop = drawer.querySelector('.menu-backdrop');
  const desktopLinks = header.querySelector('.main-menu .navigation');

  // Copy only the links, avoiding duplicate collapse IDs and toggle controls.
  drawer.querySelector('.menu-outer').append(
    desktopLinks.cloneNode(true)
  );

  const background = [
    header.querySelector('.header-top'),
    header.querySelector('.header-lower'),
    ...document.querySelectorAll('#event-content, footer'),
  ].filter(Boolean);

  const previousInert = new Map();
  let menuOpen = false;

  function setMenu(open, restoreFocus = true) {
    if (open === menuOpen) return;
    menuOpen = open;

    document.body.classList.toggle('mobile-menu-visible', open);
    toggle.setAttribute('aria-expanded', String(open));
    drawer.setAttribute('aria-hidden', String(!open));

    if (open) {
      drawer.setAttribute('aria-modal', 'true');

      for (const element of background) {
        previousInert.set(element, element.inert);
        element.inert = true;
      }

      closeButton.focus();
    } else {
      drawer.removeAttribute('aria-modal');

      for (const [element, value] of previousInert) {
        element.inert = value;
      }
      previousInert.clear();

      if (restoreFocus) toggle.focus();
    }
  }

  toggle.addEventListener('click', () => setMenu(true));
  closeButton.addEventListener('click', () => setMenu(false));
  backdrop.addEventListener('click', () => setMenu(false));

  drawer.addEventListener('click', (event) => {
    if (event.target.closest('a')) setMenu(false);
  });

  document.addEventListener('keydown', (event) => {
    if (!menuOpen) return;

    if (event.key === 'Escape') {
      event.preventDefault();
      setMenu(false);
      return;
    }

    if (event.key !== 'Tab') return;

    const items = [...drawer.querySelectorAll('a[href], button')]
      .filter((element) => !element.disabled && element.getClientRects().length);

    const first = items[0];
    const last = items[items.length - 1];

    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  });

  const desktop = window.matchMedia('(min-width: 1024px)');

  desktop.addEventListener('change', (event) => {
    if (event.matches && menuOpen) {
      setMenu(false, false);
      desktopLinks.querySelector('a').focus();
    }
  });

  // Preserve the header's space when its lower bar becomes fixed.
  const topBar = header.querySelector('.header-top');
  const lowerBar = header.querySelector('.header-lower');
  let headerHeight = 0;

  function updateScroll() {
    header.classList.toggle(
      'fixed-header',
      window.scrollY >= headerHeight
    );
  }

  function measureHeader() {
    headerHeight = topBar.offsetHeight + lowerBar.offsetHeight;
    header.style.minHeight = `${headerHeight}px`;
    updateScroll();
  }

  new ResizeObserver(measureHeader).observe(lowerBar);
  new ResizeObserver(measureHeader).observe(topBar);
  window.addEventListener('scroll', updateScroll, { passive: true });
  window.addEventListener('resize', measureHeader);
  measureHeader();

  // Reuse the existing footer signup flow and mirror its feedback.
  const headerSignup = header.querySelector('#site-newsletter');
  const footerSignup = document.querySelector('#event-newsletter');
  const headerStatus = header.querySelector('#site-newsletter-status');
  const footerStatus = document.querySelector('#event-newsletter-status');

  function syncNewsletter() {
    headerSignup.disabled = footerSignup.disabled;
    headerStatus.textContent = footerStatus.textContent;
  }

  headerSignup.addEventListener('click', () => footerSignup.click());

  const observer = new MutationObserver(syncNewsletter);
  observer.observe(footerSignup, {
    attributes: true,
    attributeFilter: ['disabled'],
  });
  observer.observe(footerStatus, {
    childList: true,
    characterData: true,
    subtree: true,
  });

  syncNewsletter();
})();