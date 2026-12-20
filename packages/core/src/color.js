// Colour helpers. Hex in, hex out. WCAG 2.x relative luminance and contrast.

/** @param {string} h '#rrggbb' */
export const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));

/** @param {number[]} a */
export const hex = (a) =>
  '#' + a.map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');

/** Linear mix of two colours. t = 0 gives a, t = 1 gives b. */
export const mix = (a, b, t) => {
  const x = rgb(a), y = rgb(b);
  return hex(x.map((v, i) => v + (y[i] - v) * t));
};

export const luminance = (h) => {
  const c = rgb(h).map((v) => {
    v /= 255;
    return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
};

/** WCAG contrast ratio, 1 to 21. */
export const contrast = (a, b) => {
  const x = luminance(a), y = luminance(b);
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
};

/** White or near-black, whichever reads better on c. */
export const onColor = (c, dark = '#111214') => (contrast('#ffffff', c) >= contrast(dark, c) ? '#ffffff' : dark);

/** Step c toward black or white until it reaches `target` contrast on bg. */
export const toward = (c, bg, target) => {
  let x = c, n = 0;
  const d = luminance(bg) > 0.4 ? '#000000' : '#ffffff';
  while (contrast(x, bg) < target && n < 60) { x = mix(x, d, 0.05); n++; }
  return x;
};

export const normalizeHex = (c) => {
  if (!/^#?[0-9a-f]{3}([0-9a-f]{3})?$/i.test(c)) throw new TypeError(`Not a hex colour: ${c}`);
  let h = c.replace('#', '').toLowerCase();
  if (h.length === 3) h = [...h].map((x) => x + x).join('');
  return '#' + h;
};
