import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readSketch, sketchToButton, toDTCG, toContract, color } from '../src/index.js';

const rect = (w, h, r = 0, x = 10, y = 10) => {
  const p = [], N = 400;
  // walk a rounded rectangle perimeter
  const seg = [];
  for (let i = 0; i <= N; i++) {
    const t = i / N, L = 2 * (w + h), s = t * L;
    let px, py;
    if (s < w) { px = x + s; py = y; } else if (s < w + h) { px = x + w; py = y + (s - w); }
    else if (s < 2 * w + h) { px = x + w - (s - w - h); py = y + h; } else { px = x; py = y + h - (s - 2 * w - h); }
    seg.push([px, py]);
  }
  if (!r) return seg;
  // pull points near corners onto an arc of radius r
  const cs = [[x + r, y + r], [x + w - r, y + r], [x + w - r, y + h - r], [x + r, y + h - r]];
  return seg.map(([px, py]) => {
    for (const [cx, cy] of cs) {
      const inX = (px < x + r && cx === x + r) || (px > x + w - r && cx === x + w - r);
      const inY = (py < y + r && cy === y + r) || (py > y + h - r && cy === y + h - r);
      if (inX && inY) { const a = Math.atan2(py - cy, px - cx); return [cx + r * Math.cos(a), cy + r * Math.sin(a)]; }
    }
    return [px, py];
  });
};

test('square corners read as square', () => assert.equal(readSketch(rect(200, 60)).corner, 'square'));
test('fully round ends read as pill', () => assert.equal(readSketch(rect(200, 60, 30)).corner, 'pill'));
test('small radius reads as rounded', () => assert.equal(readSketch(rect(200, 60, 12)).corner, 'rounded'));
test('near-square box is icon only', () => assert.equal(readSketch(rect(60, 60, 30)).iconOnly, true));
test('tiny scribble is ignored', () => assert.equal(readSketch(rect(10, 8)), null));

test('label contrast is always ≥ 4.5:1', () => {
  for (const c of ['#ffcc00', '#e8e8e6', '#ff5a36', '#00857c', '#0018a8', '#7b4dff']) {
    const s = sketchToButton(rect(200, 60, 30), c);
    assert.ok(color.contrast(s.values.on, s.values.fill) >= 4.5, c);
    assert.ok(color.contrast(s.values.text, '#fafaf9') >= 4.5, c);
  }
});

test('DTCG and contract carry the same radius', () => {
  const s = sketchToButton(rect(200, 60, 12), '#0018a8');
  assert.equal(toDTCG(s).component.button.radius.$value, '8px');
  assert.equal(toContract(s).tokens.component.button.radius.$value, '8px');
});

test('rejects invalid colours', () => assert.throws(() => sketchToButton(rect(200, 60), 'blue')));

import { checkContract } from '../src/index.js';
test('generated contract v0.1 is conformant for every swatch', () => {
  for (const c of ['#ffcc00', '#e8e8e6', '#ff5a36', '#00857c', '#0018a8', '#7b4dff']) {
    for (const r of [0, 12, 30]) {
      const k = toContract(sketchToButton(rect(200, 60, r), c));
      const out = checkContract(k);
      assert.ok(out.ok, `${c} r${r}: ${JSON.stringify(out)}`);
    }
  }
});
test('a broken reference is reported', () => {
  const k = toContract(sketchToButton(rect(200, 60), '#0018a8'));
  k.variants.primary.states.default.background = '{component.button.color.nope}';
  assert.equal(checkContract(k).ok, false);
});
test('a failing contrast is reported', () => {
  const k = toContract(sketchToButton(rect(200, 60), '#0018a8'));
  k.tokens.component.button.color.text.primary.$value = '#1A1A1A';
  assert.equal(checkContract(k).results.find((r) => r.id === 'label-contrast').status, 'fail');
});
