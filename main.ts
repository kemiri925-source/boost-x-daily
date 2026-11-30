// Boost make.fun's newest posts on X — entry program (Node 22, standard library only).
//
// The entry itself is the posts: up to 4 quote posts of my own on X, all from
// @cancan2799, each quoting a different one of make.fun's newest posts on
// x.com/makefunai, with make.fun / @makefunai and my play code in each one's
// own words. Their addresses live in POSTS.json at the repository root.
// All this program has to do is hand POSTS.json to the grader untouched:
// read it, check it is well formed, and write the exact same bytes to
// /output/POSTS.json, then exit 0. Nothing this program writes is scored.
//
// Outside the grader's container, MAKEFUN_BOT_DIR and MAKEFUN_OUTPUT_DIR
// stand in for /bot and /output:
//   mkdir -p out && MAKEFUN_BOT_DIR=. MAKEFUN_OUTPUT_DIR=out node main.ts

import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const BOT_DIR = process.env.MAKEFUN_BOT_DIR ?? '/bot';
const OUTPUT_DIR = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// An X post address looks like https://x.com/<handle>/status/<digits>.
// Anything else in the list is not one of our posts, so refuse it rather
// than handing a bad list to the grader.
const POST_URL = /^https:\/\/x\.com\/[A-Za-z0-9_]+\/status\/[0-9]+$/;

function fail(message: string): never {
  console.error(`POSTS.json rejected: ${message}`);
  process.exit(1);
}

const sourcePath = join(BOT_DIR, 'POSTS.json');
const raw = readFileSync(sourcePath, 'utf8');

let parsed: unknown;
try {
  parsed = JSON.parse(raw);
} catch (err) {
  fail(`not valid JSON (${(err as Error).message})`);
}

if (typeof parsed !== 'object' || parsed === null || Array.isArray(parsed)) {
  fail('top level must be an object with a "posts" array');
}

const posts = (parsed as { posts?: unknown }).posts;
if (!Array.isArray(posts)) {
  fail('"posts" must be an array of X post addresses');
}
if (posts.length === 0 || posts.length > 4) {
  fail(`expected 1-4 posts, found ${posts.length}`);
}

const seen = new Set<string>();
let handle: string | null = null;
for (const post of posts) {
  if (typeof post !== 'string' || !POST_URL.test(post)) {
    fail(`not an X post address: ${JSON.stringify(post)}`);
  }
  if (seen.has(post)) {
    fail(`duplicate post address: ${post}`);
  }
  seen.add(post);
  // The bounty requires every post from one X account, so all four
  // addresses must carry the same handle.
  const postHandle = post.split('/')[3];
  if (handle === null) {
    handle = postHandle;
  } else if (postHandle !== handle) {
    fail(`posts must all be from one account, found ${handle} and ${postHandle}`);
  }
}

// Copy the file byte-for-byte: the grader reads the exact bytes we were
// given, so re-serialising the parsed JSON would change them for no reason.
mkdirSync(OUTPUT_DIR, { recursive: true });
writeFileSync(join(OUTPUT_DIR, 'POSTS.json'), raw, 'utf8');
console.log(`Wrote ${posts.length} post addresses to ${join(OUTPUT_DIR, 'POSTS.json')}`);
