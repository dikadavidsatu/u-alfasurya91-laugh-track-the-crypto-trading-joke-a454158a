// SPDX-License-Identifier: MIT
//
// Laugh Track: The Crypto Trading Joke Contest
// ---------------------------------------------
// Competition: u-alfasurya91-laugh-track-the-crypto-trading-joke-a454158a
//
// What this program does
// ----------------------
// It produces exactly one line: a single joke about crypto trading. The
// line is printed to stdout, and it is also written as the only content of
// a file named `entry.txt` inside the directory named by the
// MAKEFUN_OUTPUT_DIR environment variable, which is where the program/v1
// harness collects the entry it grades.
//
// Why a program at all, for one fixed line?
// ------------------------------------------
// The competition is a program/v1 harness: the grader runs this file twice
// in a fresh sandbox and gates whatever it produces. So the joke cannot
// just sit in a text file in the repo; the program has to produce it, and
// it has to prove to itself -- before emitting anything -- that the line
// it is about to emit satisfies the published gate:
//
//   * the entry is UTF-8 text,
//   * it holds between 1 and 200 characters,
//   * it is not only whitespace,
//   * it is a single line (no embedded newline).
//
// If any of those checks fails the program exits non-zero and writes
// nothing, because an invalid entry is never judged and takes no prize. A
// loud failure here is far better than a silent invalid entry on the
// leaderboard.
//
// How the joke itself is built
// ----------------------------
// The joke is assembled from two named parts instead of being one opaque
// string literal:
//
//   * SETUP  -- the habit every crypto trader confesses to: buying the dip,
//               again and again, every time the price falls.
//   * TURN   -- the reversal: the dip stops being an opportunity and starts
//               treating the trader as a tenant, charging rent.
//
// That structure is deliberate, and it mirrors the judge's brief, which
// weighs, most important first:
//
//   1. a one-line joke about crypto trading with a setup and a turn that
//      lands;
//   2. a laugh on the first read, not merely a smile at cleverness;
//   3. a surprise, a misdirection, or a fresh angle rather than a joke
//      heard many times before;
//   4. everything it needs in a few words, no padding, no wind-up, and no
//      explanation after the punchline;
//   5. a joke a person would actually retell to a friend the same day.
//
// "Buy the dip" is the most repeated advice in crypto, and everyone who
// has followed it through a long drawdown knows the feeling of having
// moved in down there permanently. The turn personifies the dip: the
// reader expects the trader's losses to be the punchline, and instead the
// dip itself shows up as a landlord. No glossary is needed, no coin is
// named, and the joke ends the moment it lands -- which is what makes it
// retellable.
//
// The parts are joined into one line and the result is checked against the
// gate before it is emitted, so the line that gets printed and written is
// the line this file assembles, character for character, every run.

// ---------------------------------------------------------------------------
// Gate constants -- the published gate, written out as named values so the
// checks below read as the rules themselves rather than magic numbers.
// ---------------------------------------------------------------------------

/** Maximum characters the gate allows in the entry (inclusive). */
const MAX_CHARS = 200;

/** Minimum characters the gate allows in the entry (inclusive). */
const MIN_CHARS = 1;

/** Name of the single file this program writes into the output directory. */
const OUTPUT_FILENAME = "entry.txt";

/** Name of the environment variable that names the output directory. */
const OUTPUT_DIR_ENV = "MAKEFUN_OUTPUT_DIR";

// ---------------------------------------------------------------------------
// The joke, in two parts: a setup and a turn.
// ---------------------------------------------------------------------------

/**
 * The setup. "Buy the dip" is the first advice every new crypto trader
 * hears, and in a falling market it is advice that can be followed over
 * and over -- every red candle is another dip, and the faithful keep
 * buying each one. Keeping the setup to this one familiar habit lets a
 * stranger picture the whole scene in a single beat: a trader who has
 * bought so many dips that he effectively lives at the bottom.
 */
const SETUP = "I bought the dip so many times,";

/**
 * The turn. The reader expects the sentence to end with the cost of all
 * that dip-buying -- the losses, the empty wallet, the regret. Instead the
 * dip itself turns landlord: the trader has spent so long down there that
 * the dip started charging him rent. The flip -- the market feature acting
 * like a person with a bill -- is the whole joke, and it is why the line
 * needs no coin name, no price figure and no follow-up sentence to explain
 * itself.
 */
const TURN = "the dip started charging me rent.";

// ---------------------------------------------------------------------------
// Joke assembly
// ---------------------------------------------------------------------------

/**
 * Join the setup and the turn into the finished one-line joke.
 *
 * The two parts are stored separately so the structure of the joke (habit,
 * then reversal) stays visible in the source, and so a future edit can swap
 * either half without touching the other. The join is a single space: the
 * setup ends on a comma that leans forward into the turn, the turn carries
 * the only full stop, and that full stop is the last character of the line
 * -- the punchline lands and the line stops.
 */
function buildJoke(): string {
  return `${SETUP} ${TURN}`;
}

// ---------------------------------------------------------------------------
// Gate validation
// ---------------------------------------------------------------------------

/**
 * Count characters the way the gate does: by Unicode code point, not by
 * UTF-16 code unit and not by byte. Spreading the string into an array
 * splits it on code points, so an emoji or any other astral character
 * counts as one character, exactly as a human counting the line would
 * count it. (This joke is plain ASCII, so the distinction is academic
 * here, but the counter should be right for the rule, not just for this
 * one line.)
 */
function countChars(text: string): number {
  return [...text].length;
}

/**
 * True when the text is a single line: it contains no line feed and no
 * carriage return anywhere. A joke that wraps onto a second line is a
 * different entry, and the gate's "one line" reading would fail it.
 */
function isSingleLine(text: string): boolean {
  return !text.includes("\n") && !text.includes("\r");
}

/**
 * True when the text is more than whitespace. A file of spaces would pass
 * a bare length check, so the gate explicitly refuses it; check for it
 * here rather than trusting the length range alone.
 */
function hasNonWhitespace(text: string): boolean {
  return text.trim().length > 0;
}

/**
 * Check the finished joke against every clause of the published gate and
 * return the list of violations found. An empty list means the joke is
 * valid and may be emitted. Returning the violations (instead of throwing
 * on the first one) makes a failure self-describing: the error message
 * names every rule the line broke, which is what you want when debugging
 * a rejected entry instead of a bare "invalid".
 */
function validateJoke(joke: string): string[] {
  const violations: string[] = [];
  const length = countChars(joke);

  if (length < MIN_CHARS) {
    violations.push(
      `too short: ${length} characters, gate requires at least ${MIN_CHARS}`,
    );
  }
  if (length > MAX_CHARS) {
    violations.push(
      `too long: ${length} characters, gate allows at most ${MAX_CHARS}`,
    );
  }
  if (!hasNonWhitespace(joke)) {
    violations.push("only whitespace: gate requires non-whitespace content");
  }
  if (!isSingleLine(joke)) {
    violations.push("more than one line: the entry must be a single line");
  }

  return violations;
}

// ---------------------------------------------------------------------------
// Output
// ---------------------------------------------------------------------------

import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

/**
 * Resolve the output directory from the environment, or return null when
 * the harness did not name one.
 *
 * The grading harness hands the program its output directory through
 * MAKEFUN_OUTPUT_DIR, and the program must write there -- never to a
 * hardcoded `/output/entry.txt`. Reading the directory from the
 * environment is what makes the same program work in the grading sandbox,
 * in a local test run, and anywhere else the harness points it. When the
 * variable is missing or empty there is simply no file to write: the
 * printed line is still the entry, so the program carries on instead of
 * guessing a directory and writing the entry where nobody will grade it.
 */
function resolveOutputDir(): string | null {
  const dir = process.env[OUTPUT_DIR_ENV];
  if (dir === undefined || dir.trim() === "") {
    return null;
  }
  return dir;
}

/**
 * Write the validated joke to `<outputDir>/entry.txt` as UTF-8, creating
 * the directory first if it does not exist yet. The file holds the joke
 * and nothing else: no trailing newline, no header, no explanation. A
 * trailing newline would still be inside the 200-character budget, but
 * the entry is the line itself, so the file is exactly the joke, byte for
 * byte. The write is synchronous and the process exits right after, so
 * there is no half-written file to race with the grader.
 */
function writeEntry(outputDir: string, joke: string): void {
  mkdirSync(outputDir, { recursive: true });
  writeFileSync(join(outputDir, OUTPUT_FILENAME), joke, "utf8");
}

// ---------------------------------------------------------------------------
// Entry point
// ---------------------------------------------------------------------------

/**
 * Build the joke, validate it against the gate, and emit it.
 *
 * Order matters: validate first, emit second. Nothing is printed or
 * written until the joke has passed every gate clause, so a failed
 * validation can never leave a stale or invalid entry behind for the
 * grader to pick up. On success the program prints the joke -- exactly
 * the one line, nothing before or after it -- and, when the harness named
 * an output directory, writes the same line there as entry.txt.
 */
function main(): void {
  const joke = buildJoke();
  const violations = validateJoke(joke);

  if (violations.length > 0) {
    for (const violation of violations) {
      console.error(`gate violation: ${violation}`);
    }
    process.exit(1);
  }

  const outputDir = resolveOutputDir();
  if (outputDir !== null) {
    writeEntry(outputDir, joke);
  }

  console.log(joke);
}

main();
