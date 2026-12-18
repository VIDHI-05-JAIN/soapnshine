import { readFileSync } from 'node:fs';
const items = JSON.parse(readFileSync(new URL('../src/data/products.json', import.meta.url)));
const ids = new Set();
const errors = [];
for (const p of items) {
  if (!p.id || ids.has(p.id)) errors.push(`duplicate/missing id: ${p.id}`);
  ids.add(p.id);
  if (!p.name) errors.push(`${p.id}: missing name`);
  if (!Number.isInteger(p.price) || p.price <= 0) errors.push(`${p.id}: price must be a positive whole number`);
  if (!/^#[0-9a-f]{6}$/i.test(p.tint)) errors.push(`${p.id}: tint must be a #rrggbb colour`);
  if (!p.group) errors.push(`${p.id}: missing group`);
}
if (errors.length) { console.error(errors.join('\n')); process.exit(1); }
console.log(`products.json OK — ${items.length} soaps`);
