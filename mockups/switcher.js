(() => {
  const pages = [
    ['index.html', 'All mock-ups'],
    ['headliner.html', '1. Headliner'],
    ['line-up.html', '2. The Line-up'],
    ['voltage.html', '3. Voltage'],
    ['zine.html', '6. Cut & Paste'],
    ['main-stage.html', '8. Main Stage'],
    ['monochrome.html', '9. Monochrome'],
    ['blackout.html', '9A. Blackout'],
    ['split-screen.html', '9B. Split Screen'],
    ['contact-sheet.html', '9C. Contact Sheet'],
    ['cut-out.html', '9D. Cut-Out'],
    ['redline.html', '10. Redline'],
  ];
  const here = location.pathname.split('/').pop();
  document.querySelector('.switcher').replaceChildren(...pages.map(([href, label]) => {
    const a = document.createElement('a');
    a.href = href;
    a.textContent = label;
    if (href === here) a.setAttribute('aria-current', 'page');
    return a;
  }));
})();
