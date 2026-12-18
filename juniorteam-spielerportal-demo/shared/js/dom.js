/**
 * Kleine DOM-Hilfe. Erzeugt Elemente ausschließlich über textContent und
 * Attribute, nie über innerHTML – so können Spitznamen oder importierte
 * Texte keinen Code einschleusen.
 */
export function h(tag, attrs = {}, ...children) {
  const el = document.createElement(tag);
  for (const [key, value] of Object.entries(attrs || {})) {
    if (value === null || value === undefined || value === false) continue;
    if (key === 'class') el.className = value;
    else if (key === 'dataset') Object.assign(el.dataset, value);
    else if (key.startsWith('on') && typeof value === 'function') el.addEventListener(key.slice(2).toLowerCase(), value);
    else if (key === 'value') el.value = value;
    else if (value === true) el.setAttribute(key, '');
    else el.setAttribute(key, String(value));
  }
  append(el, children);
  return el;
}

function append(parent, children) {
  for (const child of children) {
    if (child === null || child === undefined || child === false) continue;
    if (Array.isArray(child)) append(parent, child);
    else if (child instanceof Node) parent.appendChild(child);
    else parent.appendChild(document.createTextNode(String(child)));
  }
}

/** Erzeugt ein SVG-Symbol aus einfachen Pfaddaten (Strichgrafik). */
export function icon(paths, { size = 24, label = null } = {}) {
  const ns = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(ns, 'svg');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('width', size);
  svg.setAttribute('height', size);
  svg.setAttribute('fill', 'none');
  svg.setAttribute('stroke', 'currentColor');
  svg.setAttribute('stroke-width', '2');
  svg.setAttribute('stroke-linecap', 'round');
  svg.setAttribute('stroke-linejoin', 'round');
  if (label) { svg.setAttribute('role', 'img'); svg.setAttribute('aria-label', label); }
  else svg.setAttribute('aria-hidden', 'true');
  for (const d of [].concat(paths)) {
    const p = document.createElementNS(ns, 'path');
    p.setAttribute('d', d);
    svg.appendChild(p);
  }
  return svg;
}

/** Strichsymbole der App (eigene, einfache Formen). */
export const ICONS = {
  home: ['M3 11l9-8 9 8', 'M5 10v10h14V10'],
  trophy: ['M8 4h8v5a4 4 0 0 1-8 0z', 'M8 6H4v2a4 4 0 0 0 4 4', 'M16 6h4v2a4 4 0 0 1-4 4', 'M12 13v4', 'M8 21h8', 'M10 17h4v4h-4z'],
  run: ['M13 4a2 2 0 1 0 0.01 0', 'M7 21l3-6 3 2v4', 'M10 15l1-5 4 2 3-1', 'M11 10l-3-1-3 3'],
  user: ['M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8z', 'M4 21a8 8 0 0 1 16 0'],
  ball: ['M12 3a9 9 0 1 0 0.01 0', 'M12 8l4 3-1.5 4.5h-5L8 11z', 'M12 3v5', 'M21 11l-5 0', 'M3 11h5', 'M9.5 15.5L7 20', 'M14.5 15.5L17 20'],
  check: ['M5 12l5 5 9-10'],
  card: ['M7 3h10a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z', 'M12 7.5a2.5 2.5 0 1 0 0.01 0', 'M8.5 15h7', 'M8.5 18h7'],
  gear: ['M12 9a3 3 0 1 0 0.01 0', 'M12 5.5a6.5 6.5 0 1 0 0.01 0', 'M12 2.5v3', 'M12 18.5v3', 'M2.5 12h3', 'M18.5 12h3', 'M5.3 5.3l2.1 2.1', 'M16.6 16.6l2.1 2.1', 'M5.3 18.7l2.1-2.1', 'M16.6 7.4l2.1-2.1'],
  star: ['M12 3l2.8 5.7 6.2.9-4.5 4.4 1.1 6.2L12 17.3l-5.6 2.9 1.1-6.2L3 9.6l6.2-.9z'],
  download: ['M12 4v11', 'M7 10l5 5 5-5', 'M5 20h14'],
  upload: ['M12 20V9', 'M7 14l5-5 5 5', 'M5 4h14'],
  back: ['M15 5l-7 7 7 7'],
};

/** Hängt Kinder an (wie h): null/false werden übersprungen, Listen aufgelöst. */
export function appendChildren(parent, ...children) {
  append(parent, children);
  return parent;
}
