// Fastest Nested JSON Flattener to Dotted CSV
// Spec: JSON array of objects -> CSV with sorted dotted columns.
// Nested plain objects flatten with '.'; arrays stay compact JSON;
// null/missing -> empty; RFC 4180 quoting; input row order preserved.
//
// Usage:
//   node main.mjs < input.json > output.csv
//   node main.mjs input.json output.csv
//   node main.mjs            (no stdin: /input/*.in -> /output/*.out)

import { readFileSync, writeFileSync, readdirSync, mkdirSync } from "node:fs";

const NEEDS_QUOTE = /[",\n\r]/;

function escapeField(s) {
  return NEEDS_QUOTE.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
}

// Flatten one object into `pairs` ([key, stringValue] in traversal order,
// so a later duplicate dotted key wins) and register columns in `cols`.
function flatten(obj, prefix, pairs, cols) {
  for (const k in obj) {
    const v = obj[k];
    const key = prefix === "" ? k : prefix + "." + k;
    if (v === null) {
      cols.add(key);
      pairs.push(key, "");
    } else if (typeof v === "object") {
      if (Array.isArray(v)) {
        cols.add(key);
        pairs.push(key, escapeField(JSON.stringify(v)));
      } else {
        flatten(v, key, pairs, cols);
      }
    } else if (typeof v === "string") {
      cols.add(key);
      pairs.push(key, escapeField(v));
    } else {
      // number | boolean
      cols.add(key);
      pairs.push(key, String(v));
    }
  }
}

function convert(text) {
  if (text.trim() === "") return "";
  const data = JSON.parse(text);
  const rows = Array.isArray(data) ? data : [data];
  if (rows.length === 0) return "";

  const cols = new Set();
  const flatRows = new Array(rows.length);
  for (let i = 0; i < rows.length; i++) {
    const pairs = [];
    const row = rows[i];
    if (row !== null && typeof row === "object" && !Array.isArray(row)) {
      flatten(row, "", pairs, cols);
    }
    flatRows[i] = pairs;
  }

  const columns = [...cols].sort();
  const colIndex = new Map();
  for (let i = 0; i < columns.length; i++) colIndex.set(columns[i], i);

  const out = new Array(rows.length + 1);
  out[0] = columns.map(escapeField).join(",");
  const n = columns.length;
  for (let i = 0; i < flatRows.length; i++) {
    const pairs = flatRows[i];
    const cells = new Array(n).fill("");
    for (let j = 0; j < pairs.length; j += 2) {
      cells[colIndex.get(pairs[j])] = pairs[j + 1]; // pre-escaped in flatten
    }
    out[i + 1] = cells.join(",");
  }
  return out.join("\n") + "\n";
}

const argIn = process.argv[2];
const argOut = process.argv[3];

if (argIn) {
  const result = convert(readFileSync(argIn, "utf8"));
  if (argOut) writeFileSync(argOut, result);
  else process.stdout.write(result);
} else if (!process.stdin.isTTY) {
  process.stdout.write(convert(readFileSync(0, "utf8")));
} else {
  // Batch mode per brief: /input/<id>.in -> /output/<id>.out
  mkdirSync("/output", { recursive: true });
  for (const name of readdirSync("/input")) {
    if (name.endsWith(".in")) {
      writeFileSync(
        "/output/" + name.slice(0, -3) + ".out",
        convert(readFileSync("/input/" + name, "utf8")),
      );
    }
  }
}
