// Check a Component Contract v0.1: references resolve and every machine check passes.
import { contrast, normalizeHex } from './color.js';

const get = (tokens, path) => path.split('.').reduce((o, k) => (o == null ? o : o[k]), tokens);

/** Resolve "{a.b.c}" (following aliases) or return a literal as is. */
export function resolve(contract, value, seen = new Set()) {
  const m = typeof value === 'string' && value.match(/^\{(.+)\}$/);
  if (!m) return value;
  if (seen.has(m[1])) throw new Error(`Circular alias: ${m[1]}`);
  seen.add(m[1]);
  const t = get(contract.tokens, m[1]);
  if (!t || !('$value' in t)) throw new Error(`Unresolved reference: ${value}`);
  return resolve(contract, t.$value, seen);
}

/** @returns {{ok:boolean, errors:string[], results:{id:string,status:string,value?:number}[]}} */
export function checkContract(contract) {
  const errors = [], results = [];
  if (contract.contract !== '0.1') errors.push(`Unsupported contract version: ${contract.contract}`);
  const variantProp = contract.properties?.variant;
  const names = Object.keys(contract.variants || {});
  if (variantProp && JSON.stringify(variantProp.values) !== JSON.stringify(names)) errors.push('properties.variant.values must equal the variant names');
  for (const [v, def] of Object.entries(contract.variants || {}))
    for (const [st, slots] of Object.entries(def.states || {}))
      for (const [slot, r] of Object.entries(slots)) {
        try { resolve(contract, r); } catch (e) { errors.push(`variants.${v}.states.${st}.${slot}: ${e.message}`); }
      }
  for (const rule of contract.accessibility?.rules || []) {
    const c = rule.check;
    if (!c) { results.push({ id: rule.id, status: 'review' }); continue; }
    try {
      if (c.type === 'contrast') {
        const value = contrast(normalizeHex(resolve(contract, c.foreground)), normalizeHex(resolve(contract, c.background)));
        results.push({ id: rule.id, status: value >= c.min ? 'pass' : 'fail', value: Math.round(value * 100) / 100 });
      } else if (c.type === 'minSize') {
        const value = parseFloat(resolve(contract, c.token));
        results.push({ id: rule.id, status: value >= c.min ? 'pass' : 'fail', value });
      } else if (c.type === 'requiredWhen') {
        const ok = !!contract.properties?.[c.property] && Object.keys(c.when).every((k) => contract.properties?.[k]);
        results.push({ id: rule.id, status: ok ? 'pass' : 'fail' });
      } else errors.push(`Unknown check type: ${c.type}`);
    } catch (e) { errors.push(`accessibility.${rule.id}: ${e.message}`); }
  }
  return { ok: !errors.length && results.every((r) => r.status !== 'fail'), errors, results };
}
