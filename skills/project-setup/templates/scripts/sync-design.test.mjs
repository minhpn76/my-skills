// Run: node --test .claude/skills/page-sync/scripts/
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { mkdirSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { beforeEach, test } from "node:test";

const sha = (text) => createHash("sha256").update(text).digest("hex");
let root;

const design = (name) => readFileSync(join(root, "design", name), "utf8");
const write = (name, text) => writeFileSync(join(root, "design", name), text);
const run = (args = [], input = "") => {
  const { status, stdout, stderr } = spawnSync("node", [join(import.meta.dirname, "sync-design.mjs"), ...args], {
    input,
    encoding: "utf8",
    env: { ...process.env, PAGE_SYNC_ROOT: root },
  });
  assert.equal(status, 0, stderr);
  return stdout;
};
const hook = (tool, input, tool_response) =>
  run(
    ["--hook"],
    JSON.stringify({ tool_name: `mcp__x__${tool}`, tool_input: { slug: "art", ...input }, tool_response }),
  );
/** A folder holding design files as if just downloaded. */
const download = (files) => {
  const dir = mkdtempSync(join(tmpdir(), "design-"));
  for (const [name, text] of Object.entries(files)) writeFileSync(join(dir, name), text);
  return dir;
};

beforeEach(() => {
  root = mkdtempSync(join(tmpdir(), "page-sync-"));
  mkdirSync(join(root, "design"));
  mkdirSync(join(root, ".claude"));
  write("Home.dc.html", "home");
  write("Cart.dc.html", "cart");
  const files = { "Home.dc.html": sha("home"), "Cart.dc.html": sha("cart") };
  writeFileSync(join(root, ".claude/page-sync.json"), JSON.stringify({ artifact: "art", folder: "design", files }));
  run(["--done", "Home"]);
});

test("reports the screens whose code is behind", () => {
  assert.match(run(), /Cart +not built[\s\S]*Home +in step/);
  write("Home.dc.html", "home 2");
  assert.match(run(), /not sent yet +Home[\s\S]*Home +SCREEN CHANGED/);
});

test("--from copies newer files and never overwrites local edits", () => {
  assert.match(run(["--from", download({ "Home.dc.html": "A" })]), /copied +Home/);
  assert.equal(design("Home.dc.html"), "A");
  write("Home.dc.html", "local edit");
  assert.match(run(["--from", download({ "Home.dc.html": "B" })]), /CONFLICT/);
  assert.match(run(["--from", download({ "Home.dc.html": "A" })]), /local copy is newer/);
  assert.equal(design("Home.dc.html"), "local edit");
  run(["--force", "--from", download({ "Home.dc.html": "B" })]);
  assert.equal(design("Home.dc.html"), "B");
});

test("the hook copies what Claude sends to claude.ai", () => {
  const dir = download({ "Home.dc.html": "new", "other.txt": "x" });
  const files = [
    { as: "project/Home.dc.html", path: join(dir, "Home.dc.html") },
    { as: "project/../../outside.dc.html", path: join(dir, "other.txt") },
  ];
  assert.equal(hook("publish_files", { slug: "another", files }), "");
  assert.equal(design("Home.dc.html"), "home");
  assert.match(hook("publish_files", { files }), /copied/);
  assert.equal(design("Home.dc.html"), "new");
  hook("edit_version", { path: "project/Home.dc.html", edits: [{ old_text: "new", new_text: "$& $1" }] });
  assert.equal(design("Home.dc.html"), "$& $1");
  assert.match(run(), /nothing waiting to be sent/);
});

test("the hook compares the file list on claude.ai with the local copy", () => {
  const remote = (homeSha) => {
    const files = [
      { path: "project/Home.dc.html", sha256: homeSha },
      { path: "project/Cart.dc.html", sha256: sha("cart") },
      { path: "index.html", sha256: "x", of_type: true },
    ];
    return [{ type: "text", text: JSON.stringify({ files }) }];
  };
  assert.match(hook("list_files", {}, remote(sha("home"))), /are the same/);
  assert.match(hook("list_files", {}, remote("other")), /claude\.ai is newer: Home\.dc\.html\./);
  write("Home.dc.html", "local edit");
  assert.match(hook("list_files", {}, { content: remote(sha("home")) }), /local is newer/);
});
