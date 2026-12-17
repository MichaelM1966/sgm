/**
 * Einfaches Verlaufsdiagramm (SVG, ohne Bibliothek): eigene Ergebnisse über
 * die Zeit. Zeigt nur eigene Werte, keine Vergleiche mit anderen.
 */
const NS = 'http://www.w3.org/2000/svg';

function el(tag, attrs) {
  const node = document.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, String(v));
  return node;
}

export function historyChart(points, { label, format = String, lowerIsBetter = false }) {
  const width = 320;
  const height = 140;
  const pad = { l: 40, r: 12, t: 12, b: 20 };
  const values = points.map((p) => p.value);
  let min = Math.min(...values);
  let max = Math.max(...values);
  if (min === max) { min -= 1; max += 1; }
  const x = (i) => pad.l + (points.length === 1 ? 0 : (i / (points.length - 1)) * (width - pad.l - pad.r));
  // bei „niedriger ist besser“ (Zeit) zeigt oben = besser
  const y = (v) => {
    const ratio = (v - min) / (max - min);
    return pad.t + (lowerIsBetter ? ratio : 1 - ratio) * (height - pad.t - pad.b);
  };

  const svg = el('svg', { viewBox: `0 0 ${width} ${height}`, role: 'img', 'aria-label': label, class: 'history-chart' });
  svg.appendChild(el('line', { x1: pad.l, x2: width - pad.r, y1: height - pad.b, y2: height - pad.b, class: 'history-chart__axis' }));
  const top = lowerIsBetter ? min : max;
  const bottom = lowerIsBetter ? max : min;
  for (const [v, yy] of [[top, pad.t + 4], [bottom, height - pad.b]]) {
    const t = el('text', { x: pad.l - 6, y: yy, 'text-anchor': 'end', class: 'history-chart__label' });
    t.textContent = format(v);
    svg.appendChild(t);
  }
  svg.appendChild(el('polyline', {
    points: points.map((p, i) => `${x(i).toFixed(1)},${y(p.value).toFixed(1)}`).join(' '),
    class: 'history-chart__line',
  }));
  points.forEach((p, i) => svg.appendChild(el('circle', { cx: x(i).toFixed(1), cy: y(p.value).toFixed(1), r: 4, class: 'history-chart__dot' })));
  return svg;
}
