import { chmodSync, mkdirSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";

// Fridge Raid Breakfast: a complete 10-minute, high-protein student
// recipe from a basic fridge. Gate: 1-1000 UTF-8 characters.
const ENTRY = [
  "THE 3AM SCHOLAR SCRAMBLE \u2014 10 minutes, one pan, about 32g protein per serving.",
  "",
  "Ingredients: 2 eggs, 1/2 cup oats, 1/2 cup Greek yogurt, 1 slice bread, a handful of frozen spinach, salt, chili flakes.",
  "",
  "1. Heat the pan and wilt the spinach for 1 minute.",
  "2. Whisk the eggs with the yogurt and a pinch of salt, then pour over the spinach.",
  "3. Scramble for 2 minutes until just set.",
  "4. Toast the bread, pile the eggs on top, and sprinkle chili flakes.",
  "5. Eat the oats with the leftover yogurt on the side.",
  "",
  "Protein: about 32g per serving. Cost: about $1.80. Dishes: one pan, one plate, zero regrets.",
].join("\n");
const MAX_CHARS = 1000;

function fail(message: string): never {
  throw new Error(message);
}

function main(): void {
  const chars = [...ENTRY];
  if (chars.length < 1 || chars.length > MAX_CHARS) {
    fail(`entry is ${chars.length} characters, gate allows 1-${MAX_CHARS}`);
  }
  if (ENTRY.trim().length === 0) fail("entry is blank");
// Newlines are the recipe's own line breaks; tabs and carriage returns
// are not. Any other control character is rejected too.
  if (ENTRY.includes("\t") || ENTRY.includes("\r")) {
    fail("entry has a tab or carriage return");
  }
  const badControl = chars.some((ch) => {
    const code = ch.codePointAt(0) as number;
    return (
      code < 32 &&
      ch !== String.fromCharCode(10) &&
      ch !== String.fromCharCode(9)
    );
  });
  if (badControl) fail("entry has a control character");
  if (/ {2,}/.test(ENTRY)) fail("entry has a double space");
  if (ENTRY !== ENTRY.trim()) fail("entry has stray surrounding whitespace");
  if (!ENTRY.includes("1.") || !ENTRY.includes("5.")) {
    fail("entry must carry numbered steps");
  }
  if (!/protein/i.test(ENTRY)) fail("entry must state its protein");

  const arg = process.argv[2];
  const outPath = arg
    ? arg.endsWith(".txt")
      ? resolve(arg)
      : join(resolve(arg), "entry.txt")
    : join(resolve(process.env.MAKEFUN_OUTPUT_DIR || "/output"), "entry.txt");

  mkdirSync(dirname(outPath), { recursive: true });
  writeFileSync(outPath, ENTRY, "utf8");
  chmodSync(outPath, 0o644);
}

main();
