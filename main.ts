// make.fun entry: "Boost make.fun's newest posts on X".
//
// The entry itself lives on X: four quote posts from one public account,
// each quoting a different @makefunai post and carrying the entrant's
// play code. The house scores those posts from X directly. This program
// does the only thing the grader asks of code: it takes POSTS.json from
// the bot directory, checks it is well formed, and hands it on to the
// output directory.
//
// How the grader runs it:
//   mkdir -p out && MAKEFUN_BOT_DIR=. MAKEFUN_OUTPUT_DIR=out node main.ts

import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const botDir = process.env.MAKEFUN_BOT_DIR ?? "/bot";
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
const POSTS_FILE = "POSTS.json";

const postAddress = /^https:\/\/(x\.com|twitter\.com)\/[A-Za-z0-9_]+\/status\/[0-9]+$/;

function fail(message: string): never {
  throw new Error(`POSTS.json is not usable: ${message}`);
}

const postsPath = join(botDir, POSTS_FILE);
if (!existsSync(postsPath)) {
  fail(`no ${POSTS_FILE} found in ${botDir}`);
}

let parsed: unknown;
try {
  parsed = JSON.parse(readFileSync(postsPath, "utf8"));
} catch {
  fail("it is not valid JSON");
}

if (typeof parsed !== "object" || parsed === null || Array.isArray(parsed)) {
  fail("the top level must be an object with a posts array");
}

const posts = (parsed as { posts?: unknown }).posts;
if (!Array.isArray(posts)) {
  fail("posts must be an array");
}
if (posts.length < 1 || posts.length > 4) {
  fail(`expected 1 to 4 posts, found ${posts.length}`);
}
const seen = new Set<string>();
for (const post of posts) {
  if (typeof post !== "string" || !postAddress.test(post)) {
    fail(`not an X post address: ${String(post)}`);
  }
  if (seen.has(post)) {
    fail(`the same post is listed twice: ${post}`);
  }
  seen.add(post);
}

mkdirSync(outDir, { recursive: true });
const outPath = join(outDir, POSTS_FILE);
writeFileSync(outPath, `${JSON.stringify({ posts }, null, 2)}\n`, "utf8");
console.log(`wrote ${posts.length} post(s) to ${outPath}`);
