
'use strict';

(() => {
  const main = document.querySelector('#event-content');
  const nav = main?.querySelector('.event-section-nav');
  if (!nav) return;

  const links = [...nav.querySelectorAll('a[href^="#"]')];
  const select = nav.querySelector('select');
  const headerBar = document.querySelector('#site-header .header-lower');
  const root = document.documentElement;
  const desktop = window.matchMedia('(min-width: 1280px)');

  const destinations = links.map((link) => ({
    link,
    section: document.getElementById(link.hash.slice(1)),
  }));

  if (destinations.some(({ section }) => !section)) return;

  let scheduled = false;
  let activeId = '';

  function setVariable(name, value) {
    if (root.style.getPropertyValue(name) !== value) {
      root.style.setProperty(name, value);
    }
  }

  function update() {
    scheduled = false;

    const headerHeight = headerBar?.getBoundingClientRect().height || 0;
    const menuHeight = desktop.matches ? 0 : nav.offsetHeight;

    setVariable('--event-header-height', `${headerHeight}px`);
    setVariable('--event-section-menu-height', `${menuHeight}px`);

    // Match the anchor landing position below the sticky bars.
    const readingLine = headerHeight + menuHeight + 24;
    let active = destinations[0];

    for (const destination of destinations) {
      if (destination.section.getBoundingClientRect().top <= readingLine) {
        active = destination;
      }
    }

    if (active.section.id !== activeId) {
      activeId = active.section.id;

      for (const { link, section } of destinations) {
        if (section.id === activeId) {
          link.setAttribute('aria-current', 'location');
        } else {
          link.removeAttribute('aria-current');
        }
      }

      select.value = activeId;
    }

    // Keep the desktop rail from overlapping the footer.
    const contentBounds = main.getBoundingClientRect();
    const navBounds = nav.getBoundingClientRect();

    nav.classList.toggle(
      'is-outside-content',
      desktop.matches && (
        contentBounds.top > navBounds.top ||
        contentBounds.bottom < navBounds.bottom + 16
      )
    );
  }

  function scheduleUpdate() {
    if (scheduled) return;
    scheduled = true;
    window.requestAnimationFrame(update);
  }

  select.addEventListener('change', () => {
    // Native anchor navigation preserves hashes and smooth scrolling.
    window.location.hash = select.value;
  });

  window.addEventListener('scroll', scheduleUpdate, { passive: true });
  window.addEventListener('resize', scheduleUpdate);
  window.addEventListener('hashchange', scheduleUpdate);
  window.addEventListener('pageshow', scheduleUpdate);
  desktop.addEventListener('change', scheduleUpdate);

  const observer = new ResizeObserver(scheduleUpdate);
  observer.observe(main);
  observer.observe(nav);
  if (headerBar) observer.observe(headerBar);

  nav.hidden = false;
  update();
})();