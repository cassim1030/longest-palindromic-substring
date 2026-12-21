// Longest palindromic substring length per line.
// Manacher's algorithm (d1 odd radii, d2 even radii) over the raw bytes:
// linear time, no sentinel characters, so ^ # $ in a line are ordinary.
// Case, spaces and punctuation count exactly as written.
import { readdirSync, readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";

const inDir = process.env.MAKEFUN_INPUT_DIR || "/input";
const outDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";
const name = readdirSync(inDir).find((f) => f.endsWith(".in"))!;
const buf = readFileSync(join(inDir, name));

// Lines end with LF; the empty piece after the final LF is not a line,
// but empty lines inside the file are lines (answer 0).
const lines: Array<[number, number]> = [];
let start = 0;
let maxLen = 0;
for (let i = 0; i < buf.length; i++) {
  if (buf[i] === 10) {
    lines.push([start, i]);
    if (i - start > maxLen) maxLen = i - start;
    start = i + 1;
  }
}
if (start < buf.length) {
  lines.push([start, buf.length]);
  if (buf.length - start > maxLen) maxLen = buf.length - start;
}

// Radii arrays sized to the longest line actually present, never a
// fixed cap: however long a line is, every position gets a radius
// slot, and short-line inputs do not over-allocate.
const d1 = new Int32Array(maxLen);
const d2 = new Int32Array(maxLen);

function longest(s: number, e: number): number {
  const n = e - s;
  if (n < 2) return n;
  let best = 1;
  let l = 0, r = -1; // rightmost odd palindrome spans [l, r]
  for (let i = 0; i < n; i++) {
    let k = i > r ? 1 : Math.min(d1[l + r - i], r - i + 1);
    while (i - k >= 0 && i + k < n && buf[s + i - k] === buf[s + i + k]) k++;
    d1[i] = k--;
    if (i + k > r) { l = i - k; r = i + k; }
    if (2 * d1[i] - 1 > best) best = 2 * d1[i] - 1;
    if (best === n) return n;
  }
  l = 0; r = -1; // rightmost even palindrome spans [l, r]
  for (let i = 0; i < n; i++) {
    let k = i > r ? 0 : Math.min(d2[l + r - i + 1], r - i + 1);
    while (i - k - 1 >= 0 && i + k < n && buf[s + i - k - 1] === buf[s + i + k]) k++;
    d2[i] = k--;
    if (i + k > r) { l = i - k - 1; r = i + k; }
    if (2 * d2[i] > best) best = 2 * d2[i];
    if (best === n) return n;
  }
  return best;
}

const out: string[] = new Array(lines.length);
for (let i = 0; i < lines.length; i++) out[i] = String(longest(lines[i][0], lines[i][1]));
mkdirSync(outDir, { recursive: true });
writeFileSync(join(outDir, name.replace(/\.in$/, ".out")), out.join("\n") + "\n");
