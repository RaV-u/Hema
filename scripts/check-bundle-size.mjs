import { readFileSync, readdirSync } from "node:fs";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { gzipSync } from "node:zlib";

export const defaults = { entry: 20 * 1024, total: 250 * 1024 };

export function checkBudget(assets, limits = defaults) {
  for (const [name, limit] of Object.entries(limits)) {
    if (!Number.isSafeInteger(limit) || limit <= 0) throw new Error(`Invalid ${name} budget: ${limit}`);
  }
  const rows = Object.entries(assets)
    .filter(([name]) => /\.(js|css)$/.test(name))
    .map(([name, data]) => ({ name, raw: Buffer.byteLength(data), gzip: gzipSync(data).length }));
  const js = rows.filter(row => row.name.endsWith(".js"));
  const entry = js.filter(row => /^index-.*\.js$/.test(row.name));
  if (entry.length !== 1) throw new Error("Expected exactly one index-*.js entry in dist/assets; run npm run build first.");
  const total = js.reduce((sum, row) => sum + row.gzip, 0);
  const errors = [];
  if (entry[0].gzip > limits.entry) errors.push(`Entry JS gzip: ${entry[0].gzip} bytes exceeds ${limits.entry} bytes`);
  if (total > limits.total) errors.push(`Total JS gzip: ${total} bytes exceeds ${limits.total} bytes`);
  return { rows, total, errors };
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try {
    const dir = fileURLToPath(new URL("../dist/assets/", import.meta.url));
    const assets = Object.fromEntries(readdirSync(dir, { withFileTypes: true })
      .filter(item => item.isFile() && /\.(js|css)$/.test(item.name))
      .map(item => [item.name, readFileSync(resolve(dir, item.name))]));
    const result = checkBudget(assets, {
      entry: Number(process.env.HEMA_ENTRY_GZIP_MAX_BYTES ?? defaults.entry),
      total: Number(process.env.HEMA_TOTAL_JS_GZIP_MAX_BYTES ?? defaults.total),
    });
    console.table(result.rows);
    console.log(`Total JS gzip: ${result.total} bytes`);
    for (const error of result.errors) console.error(error);
    if (result.errors.length) process.exitCode = 1;
  } catch (error) {
    console.error(`Bundle check failed: ${error.message}`);
    process.exitCode = 1;
  }
}
