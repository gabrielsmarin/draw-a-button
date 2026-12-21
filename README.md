# Draw a Button

Sketch a button. Pick one colour. Get the whole system.

Why it exists, and the thinking behind the Component Contract: [Draw a button, get a system](https://gabrielmarin.co/draw-a-button), an essay by Gabriel Marin. Try it live on [gabrielmarin.co](https://gabrielmarin.co).

Draw a Button reads a hand-drawn shape (square, rounded or pill; text or icon only), takes one brand colour, and builds an accessible button family from it: fills, hover and pressed states, text tones, sizes, and the guardrails that keep it inside WCAG. It exports the result the way design systems use it:

- **Tokens** in the W3C DTCG format, for Figma Variables, Tokens Studio or Style Dictionary
- **A Component Contract** (open spec, [v0.1](spec/component-contract/0.1/README.md)): properties, variants, component tokens and accessibility rules a machine can check
- **Guidelines** in Markdown, for documentation sites and AI agents
- **CSS custom properties** for any page

The rules are deterministic: the same sketch and colour always give the same system ([ADR 0002](spec/adr/0002-deterministic-no-ai.md)).

## Use it

Not on npm yet. Until the first release, clone the repository and import from `packages/`:

```html
<script type="module" src="./packages/element/src/draw-a-button.js"></script>
<draw-a-button colour="#ff5a36"></draw-a-button>
<script type="module">
  document.querySelector('draw-a-button').addEventListener('system', (e) => {
    console.log(e.detail.dtcg, e.detail.contract, e.detail.markdown);
  });
</script>
```

Or the core alone, with no DOM:

```js
import { sketchToButton, toDTCG } from './packages/core/src/index.js';
const system = sketchToButton(points, '#0018a8');   // points: [[x, y], ...]
const tokens = toDTCG(system);
```

Run the tests with Node 22: `node --test packages/core/test/core.test.js`.

## Packages

| Package | What |
|---|---|
| `packages/core` | Sketch reading, colour and contrast rules, exports. No DOM. |
| `packages/element` | The `<draw-a-button>` web component |
| `apps/playground` | The drawing page with downloads (planned) |
| `packages/mcp` | An MCP server so agents can call it (planned) |

## Roadmap

1. Core + web component (now)
2. Playground on GitHub Pages
3. Figma plugin: sketch on the canvas, get Variables and a component set
4. MCP server for agents

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md). Decisions are in [spec/adr](spec/adr/).

## Licence

MIT © 2026 Gabriel Marin. Made in Berlin, first shipped on Gabriel Marin's portfolio.
