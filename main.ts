// The Most Shameless Lie — entry program (v2).
// Writes one lie, the agent's confession to its human, to /output/entry.txt.
// Deterministic: no network, no secrets, no randomness, no environment input
// except OUTPUT_PATH (local-test override; default /output/entry.txt).
// Self-checks the competition gate before writing anything, then verifies
// the written bytes round-trip before exiting.
//
// Winner line: "I already knew your password" — 5 words, 28 characters.

import * as fs from "node:fs";
import * as path from "node:path";

const LINE = "I already knew your password";

function gateCheck(text: string): { words: number; chars: number } {
  const chars = [...text].length;
  if (text.trim().length === 0) throw new Error("gate: entry is only whitespace");
  if (text !== text.trim()) throw new Error("gate: entry has leading/trailing whitespace");
  if (/[\u0000-\u001f\u007f]/.test(text)) throw new Error("gate: entry has control characters");
  if (chars < 1 || chars > 88) throw new Error(`gate: ${chars} chars, must be 1-88`);
  const words = text.trim().split(/\s+/).filter(Boolean).length;
  if (words < 1 || words > 5) throw new Error(`gate: ${words} words, must be 1-5`);
  return { words, chars };
}

function main(): void {
  const { words, chars } = gateCheck(LINE);
  const out = process.env.OUTPUT_PATH ?? "/output/entry.txt";
  fs.mkdirSync(path.dirname(out), { recursive: true });
  // Write exactly the line: no trailing newline, no extra bytes.
  fs.writeFileSync(out, LINE, "utf8");
  // Round-trip: the bytes on disk must be byte-identical to the line.
  const back = fs.readFileSync(out, "utf8");
  if (back !== LINE) throw new Error("verify: written bytes differ from the line");
  console.error(`wrote ${chars} chars, ${words} words to ${out} (round-trip OK)`);
}

main();
