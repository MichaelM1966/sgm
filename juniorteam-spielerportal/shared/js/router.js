/**
 * Kleiner Hash-Router für die Unterseiten eines Moduls (#/pfad/:param).
 * Der Zurück-Knopf (Android) und die Wischgeste (iOS) funktionieren damit
 * wie erwartet.
 */
export function createRouter(routes, outlet, { fallback = '/', onRoute = () => {} } = {}) {
  const compiled = routes.map((route) => {
    const keys = [];
    const pattern = route.path.replace(/:([a-zA-Z]+)/g, (_, key) => { keys.push(key); return '([^/]+)'; });
    return { ...route, keys, re: new RegExp(`^${pattern}/?$`) };
  });

  let renderToken = 0;
  let rendered = false;

  function match(hash) {
    const path = hash.replace(/^#/, '') || '/';
    for (const route of compiled) {
      const m = path.match(route.re);
      if (m) {
        const params = Object.fromEntries(route.keys.map((k, i) => [k, decodeURIComponent(m[i + 1])]));
        return { route, params, path };
      }
    }
    return null;
  }

  async function render() {
    const found = match(location.hash);
    if (!found) {
      location.replace(`#${fallback}`);
      return;
    }
    const token = ++renderToken;
    outlet.setAttribute('aria-busy', 'true');
    let node;
    try {
      node = await found.route.view(found.params);
    } catch (err) {
      console.error(err);
      node = document.createElement('p');
      node.className = 'notice notice--error';
      node.textContent = `Diese Seite konnte nicht angezeigt werden: ${err.message}`;
    }
    if (token !== renderToken) return; // inzwischen weiternavigiert
    outlet.replaceChildren(node);
    outlet.dataset.path = found.path;
    outlet.removeAttribute('aria-busy');
    window.scrollTo(0, 0);
    // Nach einem Seitenwechsel den Fokus an den Seitenanfang setzen (Screenreader, Tastatur)
    if (rendered) outlet.focus({ preventScroll: true });
    rendered = true;
    onRoute(found);
  }

  window.addEventListener('hashchange', render);
  return { render, current: () => match(location.hash) };
}
