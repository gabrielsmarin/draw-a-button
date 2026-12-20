// From a sketch and a colour to a button system: tokens, guardrails and a contract.
import { contrast, luminance, mix, onColor, toward, normalizeHex } from './color.js';
import { RADIUS } from './sketch.js';

/**
 * @param {{corner:'square'|'rounded'|'pill', name?:string}} sketch result of readSketch, or just {corner}
 * @param {string} colour brand colour, hex
 * @param {{background?:string}} [opts] page background the buttons sit on
 */
export function buildSystem(sketch, colour, opts = {}) {
  const col = normalizeHex(colour), bg = normalizeHex(opts.background ?? '#fafaf9');
  const light = luminance(bg) > 0.4, notes = [];

  let fill = col, n = 0;
  const on = onColor(col), f0 = contrast(on, fill);
  if (f0 < 4.5) {
    const d = on === '#ffffff' ? '#000000' : '#ffffff';
    while (contrast(on, fill) < 4.5 && n < 40) { fill = mix(fill, d, 0.05); n++; }
    notes.push({ status: 'fixed', rule: 'label-contrast', text: `Label on primary was ${f0.toFixed(1)}:1, so the fill moved to ${fill.toUpperCase()} (${contrast(on, fill).toFixed(1)}:1).` });
  } else notes.push({ status: 'pass', rule: 'label-contrast', text: `Label on primary: ${on === '#ffffff' ? 'white' : 'dark'} text at ${f0.toFixed(1)}:1.` });

  const text = toward(col, bg, 4.5);
  notes.push(text !== col
    ? { status: 'fixed', rule: 'text-contrast', text: `Outline and text buttons: ${col.toUpperCase()} had ${contrast(col, bg).toFixed(1)}:1 on this page, so a text tone ${text.toUpperCase()} was derived (${contrast(text, bg).toFixed(1)}:1).` }
    : { status: 'pass', rule: 'text-contrast', text: `Outline and text buttons: ${contrast(text, bg).toFixed(1)}:1 on this page.` });
  notes.push(contrast(fill, bg) < 3
    ? { status: 'warn', rule: 'non-text-contrast', text: `Fill vs page is ${contrast(fill, bg).toFixed(1)}:1, under 3:1. The label carries the button; consider a stronger shade.` }
    : { status: 'pass', rule: 'non-text-contrast', text: `Fill vs page: ${contrast(fill, bg).toFixed(1)}:1, passes 3:1 for non-text contrast.` });
  notes.push({ status: 'fixed', rule: 'target-size', text: 'Small is 32px tall, so a 44px hit area is added around it.' });

  // hover and pressed move away from the label colour, so the label only gains contrast
  const shift = on === '#ffffff' ? '#000000' : '#ffffff';
  const radius = RADIUS[sketch.corner];
  const values = {
    radius,
    fill, on,
    hover: mix(fill, shift, 0.12),
    pressed: mix(fill, shift, 0.22),
    text,
    tint: mix(bg, text, light ? 0.08 : 0.16),
    disabledFill: mix(bg, light ? '#000000' : '#ffffff', 0.08),
    disabledText: mix(bg, light ? '#000000' : '#ffffff', 0.38),
  };
  return { source: { sketch: (sketch.name ?? sketch.corner).toLowerCase(), colour: col.toUpperCase(), background: bg.toUpperCase() }, values, notes };
}

/** Flat token names, as used in the docs and the contract. */
export function flatTokens(sys) {
  const v = sys.values, U = (s) => s.toUpperCase();
  return {
    'component.button.radius': v.radius === 999 ? '999px' : `${v.radius}px`,
    'component.button.color.background.primary.default': U(v.fill),
    'component.button.color.background.primary.hover': U(v.hover),
    'component.button.color.background.primary.pressed': U(v.pressed),
    'component.button.color.text.primary': U(v.on),
    'component.button.color.text.secondary': U(v.text),
    'component.button.color.border.secondary': U(v.text),
  };
}

/** W3C Design Tokens Community Group format, ready for Style Dictionary or Tokens Studio. */
export function toDTCG(sys) {
  const v = sys.values, c = (value) => ({ $type: 'color', $value: value.toUpperCase() });
  return {
    component: {
      button: {
        radius: { $type: 'dimension', $value: v.radius === 999 ? '999px' : `${v.radius}px` },
        color: {
          background: { primary: { default: c(v.fill), hover: c(v.hover), pressed: c(v.pressed) } },
          text: { primary: c(v.on), secondary: c(v.text) },
          border: { secondary: c(v.text) },
        },
      },
    },
  };
}

/** The component contract, spec v0.1 (spec/component-contract/0.1). */
export function toContract(sys) {
  const v = sys.values, U = (s) => s.toUpperCase(), c = (value, d) => ({ $type: 'color', $value: U(value), ...(d && { $description: d }) });
  const px = (n, d) => ({ $type: 'dimension', $value: `${n}px`, ...(d && { $description: d }) });
  const ref = (path) => `{component.button.${path}}`;
  const state = (bg, fg, border) => ({ ...(bg && { background: ref(bg) }), text: ref(fg), ...(border && { border: ref(border) }) });
  return {
    $schema: 'https://draw-a-button.dev/component-contract/0.1/schema.json',
    contract: '0.1',
    component: {
      id: 'button', name: 'Button', version: '1.0.0', status: 'stable',
      description: 'Starts an action. Use a link when the action only navigates.',
      guidelines: 'button.md',
      source: { generator: 'draw-a-button', sketch: sys.source.sketch, colour: sys.source.colour, background: sys.source.background },
    },
    properties: {
      label: { type: 'string', required: true, description: 'Visible text of the button.', rules: ['Sentence case', 'Verb first, such as "Add money"', 'Two or three words'], platforms: { ios: 'title', compose: 'text' } },
      variant: { type: 'enum', values: ['primary', 'secondary', 'tertiary'], default: 'primary', description: 'Visual emphasis.' },
      size: { type: 'enum', values: ['small', 'medium', 'large'], default: 'medium', description: 'Height and type size.' },
      icon: { type: 'icon', description: 'Optional leading icon.' },
      iconOnly: { type: 'boolean', default: false, description: 'Hides the label and shows only the icon.' },
      ariaLabel: { type: 'string', description: 'Accessible name when the label is hidden.' },
      disabled: { type: 'boolean', default: false, description: 'Blocks interaction and dims the button.' },
      onPress: { type: 'event', description: 'Fires on click, tap, Enter or Space.' },
    },
    variants: {
      primary: {
        description: 'The one main action in a view.', usage: 'One per view.',
        states: {
          default: state('color.background.primary.default', 'color.text.primary'),
          hover: state('color.background.primary.hover', 'color.text.primary'),
          pressed: state('color.background.primary.pressed', 'color.text.primary'),
          focus: { ...state('color.background.primary.default', 'color.text.primary'), focusRing: ref('color.focus') },
          disabled: state('color.background.disabled', 'color.text.disabled'),
        },
      },
      secondary: {
        description: 'An alternative action next to a primary.',
        states: {
          default: state(null, 'color.text.secondary', 'color.border.secondary'),
          hover: state('color.background.subtle', 'color.text.secondary', 'color.border.secondary'),
          pressed: state('color.background.subtle', 'color.text.secondary', 'color.border.secondary'),
          focus: { ...state(null, 'color.text.secondary', 'color.border.secondary'), focusRing: ref('color.focus') },
          disabled: state(null, 'color.text.disabled', 'color.text.disabled'),
        },
      },
      tertiary: {
        description: 'Low-emphasis actions such as Skip or Edit.',
        states: {
          default: state(null, 'color.text.secondary'),
          hover: state('color.background.subtle', 'color.text.secondary'),
          pressed: state('color.background.subtle', 'color.text.secondary'),
          focus: { ...state(null, 'color.text.secondary'), focusRing: ref('color.focus') },
          disabled: state(null, 'color.text.disabled'),
        },
      },
    },
    tokens: {
      component: {
        button: {
          radius: px(v.radius, `From a ${sys.source.sketch} sketch.`),
          color: {
            background: {
              primary: { default: c(v.fill), hover: c(v.hover), pressed: c(v.pressed) },
              subtle: c(v.tint, 'Hover and pressed fill for secondary and tertiary.'),
              disabled: c(v.disabledFill),
            },
            text: { primary: c(v.on), secondary: c(v.text), disabled: c(v.disabledText) },
            border: { secondary: c(v.text) },
            focus: c(v.text, 'Focus ring, 2px, offset 3px.'),
          },
          height: { small: px(32), medium: px(44), large: px(52) },
          font: { size: { small: px(13), medium: px(15), large: px(17) }, weight: { $type: 'fontWeight', $value: 500 } },
          target: { min: px(44, 'Minimum hit area. Small adds it around the visible button.') },
        },
      },
    },
    accessibility: {
      standard: 'WCAG 2.2 AA',
      role: 'button',
      name: 'label, or ariaLabel when iconOnly is true',
      keyboard: [{ key: 'Enter', action: 'onPress' }, { key: 'Space', action: 'onPress' }, { key: 'Tab', action: 'moves focus' }],
      rules: [
        { id: 'label-contrast', criterion: '1.4.3', requirement: 'Primary label has at least 4.5:1 on its fill.', check: { type: 'contrast', foreground: ref('color.text.primary'), background: ref('color.background.primary.default'), min: 4.5 } },
        { id: 'label-contrast-pressed', criterion: '1.4.3', requirement: 'Primary label keeps 4.5:1 when pressed.', check: { type: 'contrast', foreground: ref('color.text.primary'), background: ref('color.background.primary.pressed'), min: 4.5 } },
        { id: 'text-contrast', criterion: '1.4.3', requirement: 'Secondary and tertiary text has at least 4.5:1 on the page.', check: { type: 'contrast', foreground: ref('color.text.secondary'), background: sys.source.background, min: 4.5 } },
        { id: 'focus-visible', criterion: '1.4.11', requirement: 'The focus ring has at least 3:1 on the page.', check: { type: 'contrast', foreground: ref('color.focus'), background: sys.source.background, min: 3 } },
        { id: 'target-size', criterion: '2.5.8', requirement: 'Every button has a hit area of at least 44 by 44px.', check: { type: 'minSize', token: ref('target.min'), min: 44 } },
        { id: 'icon-only-name', criterion: '4.1.2', requirement: 'An icon-only button has an accessible name.', check: { type: 'requiredWhen', property: 'ariaLabel', when: { iconOnly: true } } },
        { id: 'one-primary', criterion: '3.2.4', requirement: 'Use one primary button per view so the main action is consistent.' },
      ],
    },
  };
}

/** Guideline in Markdown, the same file the playground offers as button.md. */
export function toMarkdown(sys, today = new Date().toISOString().slice(0, 10)) {
  const T = flatTokens(sys), s = sys.source, r = T['component.button.radius'];
  const acc = sys.notes.map((n) => (n.status === 'pass' ? '- [x] ' : '- [~] ') + n.text).join('\n');
  return `---\nname: Button\nstatus: generated\nsource: sketch (${s.sketch}), ${s.colour}\ncontract: button.json\nupdated: ${today}\n---\n\n# Button\n\n> Buttons start an action. This one was generated from a ${s.sketch} sketch in ${s.colour}.\n\n## When to use\n\n- **Primary** for the one main action in a view. Use only one per view.\n- **Secondary** for an alternative action next to a primary.\n- **Tertiary** for low-emphasis actions such as Skip or Edit.\n- Use a link, not a button, when the action only navigates.\n\n## Anatomy\n\n- Container with \`component.button.radius\` (${r})\n- Label, sentence case, verb first\n- Optional leading icon, 18px at Medium\n\n## Sizes\n\n| Size | Height | Font | Notes |\n|---|---|---|---|\n| Small | 32px | 13px | 44px hit area added |\n| Medium | 44px | 15px | Default |\n| Large | 52px | 17px | Hero and empty states |\n\n## Tokens\n\n| Token | Value |\n|---|---|\n${Object.entries(T).map(([k, v]) => `| \`${k}\` | ${v} |`).join('\n')}\n\n## Accessibility\n\n${acc}\n- [x] Icon-only buttons need an \`aria-label\`.\n- [x] Focus ring is 2px, offset 3px, in the secondary text colour.\n\n## Do and don't\n\n- **Do** write labels as verbs: "Add money", "Pay".\n- **Don't** place two primary buttons side by side.\n- **Don't** use icon-only buttons for destructive actions.\n`;
}

/** CSS custom properties, for any page. */
export function toCSS(sys, selector = ':root') {
  const v = sys.values;
  return `${selector} {\n  --button-radius: ${v.radius}px;\n  --button-bg: ${v.fill};\n  --button-bg-hover: ${v.hover};\n  --button-bg-pressed: ${v.pressed};\n  --button-fg: ${v.on};\n  --button-fg-secondary: ${v.text};\n  --button-tint: ${v.tint};\n}\n`;
}
