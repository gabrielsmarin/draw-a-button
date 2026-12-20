// <draw-a-button colour="#ff5a36" background="#fafaf9"></draw-a-button>
// Sketch inside the element. On release it fires `system` with detail = { sketch, values, notes, tokens, dtcg, contract, markdown }.
import { sketchToButton, flatTokens, toDTCG, toContract, toMarkdown } from '@draw-a-button/core';

const css = `:host{display:block;position:relative;min-height:160px;touch-action:none;cursor:crosshair}
canvas{position:absolute;inset:0;width:100%;height:100%}`;

export class DrawAButton extends HTMLElement {
  static observedAttributes = ['colour', 'background'];
  #ctx; #pts = []; #down = false; #result = null;

  connectedCallback() {
    const root = this.attachShadow({ mode: 'open' });
    root.innerHTML = `<style>${css}</style><canvas part="canvas" aria-label="Drawing area: sketch a button" role="img"></canvas>`;
    const cv = root.querySelector('canvas');
    this.#ctx = cv.getContext('2d');
    new ResizeObserver(() => { const r = this.getBoundingClientRect(), d = devicePixelRatio || 1; cv.width = r.width * d; cv.height = r.height * d; this.#ctx.setTransform(d, 0, 0, d, 0, 0); this.#draw(); }).observe(this);
    const at = (e) => { const r = this.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
    this.addEventListener('pointerdown', (e) => { this.#down = true; this.#pts = [at(e)]; this.setPointerCapture(e.pointerId); });
    this.addEventListener('pointermove', (e) => { if (this.#down) { this.#pts.push(at(e)); this.#draw(); } });
    const end = () => { if (!this.#down) return; this.#down = false; this.#read(); };
    this.addEventListener('pointerup', end); this.addEventListener('pointercancel', end);
  }
  attributeChangedCallback() { if (this.#result) this.#read(this.#result.points); }
  get colour() { return this.getAttribute('colour') || '#ff5a36'; }
  get result() { return this.#result; }
  clear() { this.#pts = []; this.#result = null; this.#draw(); }

  #read(points = this.#pts) {
    const s = sketchToButton(points, this.colour, { background: this.getAttribute('background') || undefined });
    if (!s) { this.#pts = []; this.#draw(); return; }
    this.#result = { ...s, points, tokens: flatTokens(s), dtcg: toDTCG(s), contract: toContract(s), markdown: toMarkdown(s) };
    this.#pts = []; this.#draw();
    this.dispatchEvent(new CustomEvent('system', { detail: this.#result, bubbles: true, composed: true }));
  }
  #draw() {
    const c = this.#ctx; if (!c) return; const r = this.getBoundingClientRect(); c.clearRect(0, 0, r.width, r.height);
    if (this.#down && this.#pts.length > 1) { c.strokeStyle = this.colour; c.lineWidth = 3; c.lineCap = c.lineJoin = 'round'; c.beginPath(); c.moveTo(...this.#pts[0]); this.#pts.forEach((p) => c.lineTo(...p)); c.stroke(); return; }
    const s = this.#result; if (!s) return;
    const { x, y, width: w, height: h } = s.sketch, rad = Math.min(s.values.radius, h / 2);
    c.fillStyle = s.values.fill; c.beginPath(); c.roundRect(x, y, w, h, rad); c.fill();
    c.fillStyle = s.values.on; c.font = `500 ${Math.max(14, Math.min(28, h * 0.34))}px system-ui, sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillText(s.sketch.iconOnly ? '→' : 'Button', x + w / 2, y + h / 2 + 1);
  }
}
if (!customElements.get('draw-a-button')) customElements.define('draw-a-button', DrawAButton);
