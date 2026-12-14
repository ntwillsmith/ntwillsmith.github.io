import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { runInNewContext } from "node:vm";

const source = await readFile(new URL("../theme.js", import.meta.url), "utf8");

function setup({ saved = null, dark = false, blocked = false } = {}) {
  const root = { dataset: {} };
  const meta = {};
  const status = {};
  const attributes = {};
  const events = {};
  const warnings = [];
  const button = {
    hidden: true,
    setAttribute: (name, value) => { attributes[name] = value; },
    addEventListener: (name, handler) => { events[name] = handler; },
  };
  const media = {
    matches: dark,
    addEventListener: (name, handler) => { events.systemChange = handler; },
  };
  const storage = {
    getItem: () => { if (blocked) throw new Error("Storage blocked"); return saved; },
    setItem: (key, value) => {
      if (blocked) throw new Error("Storage blocked");
      assert.equal(key, "portfolio-theme");
      saved = value;
    },
  };
  runInNewContext(source, {
    document: {
      documentElement: root,
      querySelector: (selector) => selector.includes("meta[") ? meta : selector === "#theme-toggle" ? (events.ready ? button : null) : status,
      addEventListener: (name, handler) => { events.ready = handler; },
    },
    window: { matchMedia: () => media, localStorage: storage },
    console: { warn: (...args) => warnings.push(args) },
  });
  return { root, meta, status, button, attributes, events, media, warnings, saved: () => saved };
}

test("applies the system palette before DOM ready and follows system changes", () => {
  const page = setup({ dark: true });
  assert.equal(page.root.dataset.theme, "dark");
  assert.equal(page.meta.content, "#15231d");
  page.events.ready();
  assert.equal(page.button.hidden, false);
  assert.equal(page.attributes["aria-pressed"], "true");
  page.media.matches = false;
  page.events.systemChange();
  assert.equal(page.root.dataset.theme, "light");
  assert.equal(page.attributes["aria-pressed"], "false");
});

test("restores a saved choice instead of the system setting", () => {
  for (const saved of ["light", "dark"]) {
    const page = setup({ saved, dark: saved === "light" });
    assert.equal(page.root.dataset.theme, saved);
    page.media.matches = !page.media.matches;
    page.events.systemChange();
    assert.equal(page.root.dataset.theme, saved);
  }
  assert.equal(setup({ saved: "invalid", dark: true }).root.dataset.theme, "dark");
});

test("toggling saves the explicit choice and overrides subsequent system changes", () => {
  const page = setup();
  page.events.ready();
  page.events.click();
  assert.equal(page.root.dataset.theme, "dark");
  assert.equal(page.saved(), "dark");
  assert.equal(page.attributes["aria-pressed"], "true");
  assert.equal(page.button.title, "Switch to light mode");
  assert.match(page.status.textContent, /Preference saved/);
  page.events.systemChange();
  assert.equal(page.root.dataset.theme, "dark");
  page.events.click();
  assert.equal(page.saved(), "light");
  assert.equal(page.attributes["aria-pressed"], "false");
});

test("blocked storage is reported and does not disable the toggle", () => {
  const page = setup({ blocked: true });
  page.events.ready();
  page.events.click();
  assert.equal(page.root.dataset.theme, "dark");
  assert.match(page.status.textContent, /could not save/);
  assert.equal(page.warnings.length, 2);
  page.events.click();
  assert.equal(page.root.dataset.theme, "light");
});
