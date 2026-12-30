// bus-stop-01 — one-sentence excuse, in the bus's own voice.
// Writes the entry line to /output/entry.txt and verifies it byte-for-byte.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";

const ENTRY =
  "I couldn't brake because Priya is still balancing her $700 wedding cake on her knees, and I already charged her for the seats I resold, so I waved back with my wiper.";

const OUTPUT_PATH = "/output/entry.txt";
const MAX_BYTES = 170;

function byteLength(text: string): number {
  return Buffer.byteLength(text, "utf8");
}

function validate(line: string): void {
  if (line !== line.trim()) {
    throw new Error("entry must not have leading or trailing whitespace");
  }
  if (line.includes("\n") || line.includes("\r")) {
    throw new Error("entry must be a single line");
  }
  if (line.includes("\t")) {
    throw new Error("entry must not contain tabs");
  }
  if (line.includes("  ")) {
    throw new Error("entry must not contain double spaces");
  }
  const bytes = byteLength(line);
  if (bytes < 1 || bytes > MAX_BYTES) {
    throw new Error(`entry must be 1-${MAX_BYTES} bytes, got ${bytes}`);
  }
  const endMarks = line.match(/[.!?]/g) ?? [];
  if (endMarks.length !== 1 || !line.endsWith(".")) {
    throw new Error("entry must be exactly one sentence ending in a period");
  }
}

// Self-check: the validator must reject the failure modes that sink an
// entry — a second sentence, sloppy spacing, and an over-long line.
function expectRejected(line: string, why: string): void {
  let rejected = false;
  try {
    validate(line);
  } catch {
    rejected = true;
  }
  if (!rejected) {
    throw new Error(`validator should have rejected ${why}: ${JSON.stringify(line)}`);
  }
}

expectRejected("I waved. Then I left.", "two sentences");
expectRejected("I  waved back.", "a double space");
expectRejected("I waved back", "a missing terminal period");
expectRejected("x".repeat(MAX_BYTES) + ".", "an over-long line");

validate(ENTRY);

const expected = ENTRY + "\n";
mkdirSync(dirname(OUTPUT_PATH), { recursive: true });
writeFileSync(OUTPUT_PATH, expected, "utf8");

const actual = readFileSync(OUTPUT_PATH, "utf8");
if (actual !== expected) {
  throw new Error(
    `read-back mismatch: wrote ${JSON.stringify(expected)}, read ${JSON.stringify(actual)}`,
  );
}

console.log(
  `wrote ${OUTPUT_PATH}: ${byteLength(ENTRY)} bytes + newline, verified`,
);
