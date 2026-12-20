# Component Contract · v0.1 (draft)

A component contract is one JSON file that describes a UI component well enough for a designer, an engineer and an AI agent to build or check it the same way. It has four parts:

1. **Properties** — the API: what can be set on the component.
2. **Variants** — the named versions, and which tokens each one uses in each state.
3. **Component tokens** — the tokens the component owns, written in the W3C DTCG format.
4. **Accessibility rules** — what must hold, the WCAG criterion behind it, and a check a machine can run.

The keywords MUST, SHOULD and MAY are used as in RFC 2119.

## File

- Name: `<component>.contract.json`, next to the component's guideline `<component>.md`.
- A contract MUST validate against [`schema.json`](schema.json).
- `"contract": "0.1"` MUST state the spec version.

```json
{
  "$schema": "https://draw-a-button.dev/component-contract/0.1/schema.json",
  "contract": "0.1",
  "component": { "id": "button", "name": "Button", "version": "1.0.0", "status": "stable" },
  "properties": {},
  "variants": {},
  "tokens": {},
  "accessibility": {}
}
```

## 1. `component`

| Key | Required | Meaning |
|---|---|---|
| `id` | yes | Kebab-case, unique in the system. Token paths start with `component.<id>`. |
| `name` | yes | Human name. |
| `version` | yes | SemVer of this component. A breaking change to properties or tokens is a major. |
| `status` | yes | `draft`, `beta`, `stable` or `deprecated`. |
| `description` | no | One sentence: what it is for. |
| `guidelines` | no | Relative path to the Markdown guideline. |

## 2. `properties`

An object keyed by property name (camelCase). Each property:

| Key | Required | Meaning |
|---|---|---|
| `type` | yes | `string`, `boolean`, `number`, `enum`, `icon`, `slot` or `event`. |
| `values` | for `enum` | Allowed values. |
| `default` | no | MUST be one of `values` for an enum. |
| `required` | no | Default `false`. |
| `description` | yes | What it changes, in one sentence. |
| `rules` | no | Content rules in plain language, such as "Verb first". |
| `platforms` | no | Name per platform when it differs: `{ "ios": "title", "compose": "text" }`. |

A property that selects a variant MUST be named `variant` and its `values` MUST equal the keys of `variants`.

## 3. `variants`

An object keyed by variant name. Each variant:

| Key | Required | Meaning |
|---|---|---|
| `description` | yes | When to use it. |
| `usage` | no | Limits, such as "One per view". |
| `states` | yes | Object keyed by state (`default`, `hover`, `pressed`, `focus`, `disabled`, or others the component declares). Each state maps a visual slot (`background`, `text`, `border`, `icon`, `focusRing`…) to a token reference. |

References use the DTCG alias syntax: `"{component.button.color.background.primary.default}"`. Every reference MUST resolve to a token in `tokens`.

## 4. `tokens`

The component tier only, as a DTCG group rooted at `component.<id>`. Each token has `$type` and `$value`, and MAY have `$description`.

- `$value` SHOULD be an alias to a semantic token (`"{semantic.color.action.primary}"`) when the system has one, and MAY be a literal when the component is standalone (as Draw a Button output is).
- Supported `$type` in v0.1: `color`, `dimension`, `number`, `fontWeight`, `duration`, `shadow`.
- A tool that writes tokens to Figma Variables, Style Dictionary or code MUST keep the path as the token name, with `.` as the separator.

## 5. `accessibility`

| Key | Required | Meaning |
|---|---|---|
| `standard` | yes | `"WCAG 2.2 AA"` in v0.1. |
| `role` | yes | ARIA role, such as `button`. |
| `name` | yes | Where the accessible name comes from, such as `"label, or ariaLabel when iconOnly"`. |
| `keyboard` | no | List of `{ "key", "action" }`. |
| `rules` | yes | List of rules (below). |

Each rule:

| Key | Required | Meaning |
|---|---|---|
| `id` | yes | Kebab-case, stable. |
| `criterion` | yes | WCAG success criterion, such as `"1.4.3"`. |
| `requirement` | yes | The rule in one plain sentence. |
| `check` | no | A machine-checkable test (below). Rules without one are reviewed by people. |
| `result` | no | Filled by a tool: `{ "status": "pass" | "fail" | "fixed", "value": 5.2, "note": "…" }`. |

Checks in v0.1:

- `{ "type": "contrast", "foreground": "<ref>", "background": "<ref or literal>", "min": 4.5 }`
- `{ "type": "minSize", "token": "<ref>", "min": 44 }`
- `{ "type": "requiredWhen", "property": "ariaLabel", "when": { "iconOnly": true } }`

A contract is **conformant** when it validates against the schema, every reference resolves, and every `check` passes.

## Mappings

| Contract | DTCG | Figma | Storybook | Code |
|---|---|---|---|---|
| `properties` | — | Component properties | `argTypes` | Props / parameters |
| `variants` | — | Variant property | Stories | `variant` prop |
| `tokens` | Group under `component.<id>` | Variables collection | — | CSS vars, Swift, Compose themes |
| `accessibility.rules` | — | Annotations | a11y addon | Tests in CI |

## Versioning

v0.x may change. Feedback through the issue template "Contract spec".
