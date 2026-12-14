import test from "node:test";
import assert from "node:assert/strict";
import { fetchPublicProjects, filterProjects, normalizeRepository } from "../projects.js";

const repo = (name, extra = {}) => ({ owner: { login: "ntwillsmith" }, name, description: "", language: null, topics: [], ...extra });
const projects = [
  repo("zeta", { language: "JavaScript", topics: ["web"], description: "A small tool" }),
  repo("alpha", { language: "Python", fork: true }),
  repo("archive", { archived: true }),
  repo("ntwillsmith.github.io"),
].map(normalizeRepository);

test("combines multiword search, language, and ownership filters", () => {
  assert.deepEqual(filterProjects(projects, { search: " WEB tool ", language: "JavaScript", type: "original" }).map((p) => p.name), ["zeta"]);
  assert.equal(filterProjects(projects, { search: "not present" }).length, 0);
  assert.equal(filterProjects(projects, { language: "Python", type: "original" }).length, 0);
  assert.deepEqual(filterProjects(projects, { type: "fork" }).map((p) => p.name), ["alpha"]);
  assert.deepEqual(filterProjects(projects, { type: "archived" }).map((p) => p.name), ["archive"]);
});

test("pins the portfolio, puts archives last, and does not mutate input", () => {
  const before = projects.map((p) => p.name);
  assert.deepEqual(filterProjects(projects).map((p) => p.name), ["ntwillsmith.github.io", "alpha", "zeta", "archive"]);
  assert.deepEqual(projects.map((p) => p.name), before);
});

test("normalizes missing metadata and rejects unexpected owners or names", () => {
  const project = normalizeRepository(repo("example", { html_url: "javascript:alert(1)", topics: [3, "web"] }));
  assert.equal(project.url, "https://github.com/ntwillsmith/example");
  assert.equal(project.description, "");
  assert.equal(project.language, "");
  assert.deepEqual(project.topics, ["web"]);
  assert.throws(() => normalizeRepository(repo("example", { owner: { login: "another-user" } })));
  assert.throws(() => normalizeRepository(repo("../example")));
});

test("omits hidden repositories without cutting pagination short", async () => {
  const calls = [];
  const result = await fetchPublicProjects(async (url, options) => {
    calls.push(url);
    assert.equal(options.credentials, "omit");
    return { ok: true, json: async () => calls.length === 1
      ? [repo("skills-getting-started-with-github-copilot"), ...Array.from({ length: 99 }, (_, i) => repo(`project-${i}`))]
      : [repo("last")] };
  });
  assert.equal(result.length, 100);
  assert.ok(result.every((project) => project.name !== "skills-getting-started-with-github-copilot"));
  assert.equal(result.at(-1).name, "last");
  assert.match(calls[1], /page=2$/);
});

test("rejects rate limits, malformed responses, and incomplete loads", async () => {
  await assert.rejects(fetchPublicProjects(async () => ({ ok: false, status: 403 })), /limit/);
  await assert.rejects(fetchPublicProjects(async () => ({ ok: false, status: 500 })), /HTTP 500/);
  await assert.rejects(fetchPublicProjects(async () => ({ ok: true, json: async () => ({}) })), /unexpected response/);
  let page = 0;
  await assert.rejects(fetchPublicProjects(async () => {
    page++;
    if (page === 2) throw new Error("Connection interrupted");
    return { ok: true, json: async () => Array.from({ length: 100 }, (_, i) => repo(`project-${i}`)) };
  }), /Connection interrupted/);
});
