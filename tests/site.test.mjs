import test from "node:test";
import assert from "node:assert/strict";
import { readFile, access } from "node:fs/promises";

const root = new URL("../", import.meta.url);
const html = await readFile(new URL("index.html", root), "utf8");

test("local links and document fragments have real targets", async () => {
  const ids = [...html.matchAll(/\bid="([^"]+)"/g)].map((match) => match[1]);
  assert.equal(new Set(ids).size, ids.length, "Document IDs must be unique");
  for (const [, href] of html.matchAll(/(?:href|src)="([^"]+)"/g)) {
    if (href.startsWith("#")) assert.ok(ids.includes(href.slice(1)), `Missing target: ${href}`);
    else if (href.startsWith("./") && href !== "./") await access(new URL(href, root));
  }
});

test("the baseline works without JavaScript or third-party assets", () => {
  assert.match(html, /lang="en"/);
  assert.match(html, /name="viewport"/);
  assert.match(html, /class="skip-link"/);
  assert.match(html, /<noscript>/);
  assert.match(html, /Biography \/ Coming soon/);
  assert.match(html, /https:\/\/github.com\/ntwillsmith\/ntwillsmith.github.io/);
  assert.doesNotMatch(html, /<(?:script|link|img)[^>]+(?:src|href)="https?:/);
});

test("publishing requires a deliberate manual workflow dispatch", async () => {
  const workflow = await readFile(new URL(".github/workflows/pages.yml", root), "utf8");
  assert.match(workflow, /workflow_dispatch:/);
  assert.doesNotMatch(workflow, /^\s+(?:push|pull_request):/m);
  assert.match(workflow, /refs\/heads\/main/);
});
