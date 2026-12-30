// The newest site, without the reader reloading. A build names its script by what is in it (assets/index-<hash>.js),
// so a new build is a new name in index.html. This asks the server for index.html past the browser's cache and, when
// it names another script than the one running, loads the page again: at once while the tab is opening (nothing has
// been read yet), otherwise at the reader's next move to another page, never under what they are reading. Nothing is
// kept between visits. A page that was itself just reloaded is not reloaded again, so it can never loop.

/** The entry script a page of HTML names. */
const entryOf = (html) => (/<script[^>]+src="([^"]*assets\/index-[^"]+\.js)"/.exec(html) || [])[1] || '';

export function keepFresh() {
  if (import.meta.env.DEV || typeof window === 'undefined' || !window.fetch) return;
  const running = entryOf(document.documentElement.innerHTML);
  if (!running) return;
  const nav = performance.getEntriesByType && performance.getEntriesByType('navigation')[0];
  const reloaded = !!nav && nav.type === 'reload';
  let stale = false;
  let last = 0;
  const check = (atStart) => {
    if (stale || Date.now() - last < 60000) return;
    last = Date.now();
    fetch(`./index.html?fresh=${ Date.now() }`, { cache: 'no-store' })
      .then((response) => (response.ok ? response.text() : ''))
      .then((html) => {
        const newest = entryOf(html);
        if (!newest || newest === running) return;
        stale = true;
        if (atStart && !reloaded) window.location.reload();
      })
      .catch(() => { /* offline: the page that is here stays */ });
  };
  check(true);
  // A tab left open: asked again when it is looked at again, and at each move to another page.
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') check(false); });
  window.addEventListener('hashchange', (event) => {
    const page = (url) => (url.split('#')[1] || '');
    if (stale && page(event.oldURL) !== page(event.newURL)) window.location.reload(); else check(false);
  });
}
