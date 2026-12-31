// Keeps three places in step: the design on claude.ai, its local copy, and the code built from it. The design is
// private, so this script cannot fetch it. It works from what Claude just read or sent (the --hook mode).
//
//   node sync-design.mjs                    table: files not yet on claude.ai, screens whose code is behind
//   node sync-design.mjs --from <folder>    copy newer design files into the local copy and print what changed
//   node sync-design.mjs --done <screen> …  record that the code of these screens matches the design now
//   --force                                 with --from: also overwrite files edited here and not yet sent
//
// The ledger is .claude/page-sync.json. `artifact` is the design's id, `folder` the local copy, `files` the hash of
// each file when both sides were last equal, `screens` the hash of each screen when the code last matched it. A
// screen's `note` can be edited by hand and is kept.
import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { parseArgs } from "node:util";

const ROOT = process.env.PAGE_SYNC_ROOT ?? resolve(import.meta.dirname, "../../../..");
const LEDGER = join(ROOT, ".claude/page-sync.json");
const DESIGN_FILE = /^(?:[\w-]+\.dc\.html|canvas\.json)$/;

const ledger = { files: {}, screens: {}, ...JSON.parse(readFileSync(LEDGER, "utf8")) };
const FOLDER = join(ROOT, ledger.folder);
const lines = [];
const say = (line) => lines.push(line);

const sha = (content) => createHash("sha256").update(content).digest("hex");
const local = (name) => (existsSync(join(FOLDER, name)) ? readFileSync(join(FOLDER, name)) : null);
const localSha = (name) => (local(name) ? sha(local(name)) : undefined);
const localNames = () => readdirSync(FOLDER).filter((name) => DESIGN_FILE.test(name));
const save = () => writeFileSync(LEDGER, `${JSON.stringify(ledger, null, 2)}\n`);
/** Local name of a path on claude.ai, or undefined when it is not a design file. */
const designName = (served = "") => {
  const name = served.replace(/^project\//, "");
  return name !== served && DESIGN_FILE.test(name) ? name : undefined;
};

/**
 * The hash of each screen, and of the parts all screens share. Here every .dc.html file is one screen and nothing is
 * shared. Adapt it when one file holds several screens: hash each screen's block, and the rest of the file as `shared`.
 */
function readScreens() {
  const names = localNames().filter((name) => name.endsWith(".dc.html"));
  return {
    screens: Object.fromEntries(names.map((name) => [name.replace(".dc.html", ""), localSha(name)])),
    shared: "",
  };
}

/** Copy new content into the local folder. A file edited here and not yet sent stays, unless `force`. */
function pull(name, content, force) {
  const incoming = sha(content);
  const current = localSha(name);
  if (current !== incoming) {
    if (current && current !== ledger.files[name] && incoming !== ledger.files[name] && !force)
      return say(
        `CONFLICT   ${name}: both sides changed. Not copied. Compare them and ask the user which one to keep.`,
      );
    if (current && incoming === ledger.files[name] && !force)
      return say(`kept       ${name}: the local copy is newer and not yet on claude.ai`);
    const diff = current
      ? spawnSync("diff", ["-U1", join(FOLDER, name), "-"], { input: content, encoding: "utf8" }).stdout
      : "";
    writeFileSync(join(FOLDER, name), content);
    // Design files can have very long lines.
    const changes = diff.split("\n").slice(2, 42);
    say([`copied     ${name}`, ...changes.map((line) => `    ${line.slice(0, 200)}`)].join("\n").trimEnd());
  }
  ledger.files[name] = incoming;
}

/** Compare the files on claude.ai (the result of `list_files`) with the local copy. */
function compareRemote(files) {
  const remote = new Map(files.map((file) => [designName(file.path), file.sha256]).filter(([name]) => name));
  if (remote.size === 0) return;
  const toFetch = [];
  for (const [name, remoteSha] of remote) {
    if (remoteSha === localSha(name)) ledger.files[name] = remoteSha;
    else if (remoteSha === ledger.files[name]) say(`local is newer    ${name}: send it with publish_files`);
    else toFetch.push(name);
  }
  if (toFetch.length > 0)
    say(`claude.ai is newer: ${toFetch.join(", ")}. Get them with read_file (parameter paths), then run --from.`);
  for (const name of localNames().filter((name) => !remote.has(name)))
    say(`only here         ${name}: send it, or delete it if the design dropped it`);
  if (lines.length === 0) say("claude.ai and the local copy are the same.");
}

/** Runs after Claude used a claude-artifacts tool on this design. */
function handleHook({ tool_name: tool = "", tool_input: input = {}, tool_response: response }) {
  if (!ledger.artifact || !String(input.slug).includes(ledger.artifact)) return;
  if (tool.endsWith("publish_files")) {
    for (const { as, path } of input.files ?? []) {
      const name = designName(as);
      if (name && path) pull(name, readFileSync(path));
    }
    for (const name of (input.remove ?? []).map(designName).filter(Boolean)) {
      delete ledger.files[name];
      say(`removed on claude.ai  ${name}: the local file is still here, delete it by hand if it is not needed`);
    }
  } else if (tool.endsWith("edit_version")) {
    const name = designName(input.path);
    if (!name) return;
    if (localSha(name) !== ledger.files[name])
      return say(`CONFLICT   ${name}: just edited on claude.ai, and the local copy has its own edits. Not copied.`);
    const edited = input.edits.reduce((text, edit) => {
      if (text.split(edit.old_text).length !== 2)
        throw new Error(`${name}: the text to replace is not there exactly once`);
      return text.replace(edit.old_text, () => edit.new_text);
    }, local(name).toString());
    pull(name, edited);
  } else if (tool.endsWith("list_files")) {
    const texts = [response, response?.content].flat().map((part) => part?.text ?? part);
    for (const text of texts.filter((part) => typeof part === "string" && part.includes('"sha256"')))
      compareRemote(JSON.parse(text).files);
  }
}

function report() {
  const unsent = Object.keys(ledger.files).filter((name) => localSha(name) !== ledger.files[name]);
  const added = localNames().filter((name) => !ledger.files[name]);
  say(`${ledger.folder}/ against claude.ai (as of the last comparison)`);
  for (const name of [...unsent, ...added]) say(`  not sent yet  ${name}`);
  if (unsent.length + added.length === 0) say("  nothing waiting to be sent");

  const { screens, shared } = readScreens();
  say(`\nCode against ${ledger.folder}/`);
  for (const code of new Set([...Object.keys(screens), ...Object.keys(ledger.screens)])) {
    const done = ledger.screens[code];
    let state = "in step";
    if (!screens[code]) state = "the design dropped this screen";
    else if (!done) state = "not built";
    else if (done.screen !== screens[code]) state = "SCREEN CHANGED, bring the code up to the design";
    else if (done.shared !== shared) state = "shared parts changed, check whether it matters here";
    say(`  ${code.padEnd(16)} ${state}${done?.note ? `. ${done.note}` : ""}`);
  }
}

const { values, positionals } = parseArgs({
  allowPositionals: true,
  options: {
    from: { type: "string" },
    force: { type: "boolean" },
    done: { type: "boolean" },
    hook: { type: "boolean" },
  },
});

if (values.hook) {
  handleHook(JSON.parse(readFileSync(0, "utf8")));
  const additionalContext = `[page-sync]\n${lines.join("\n")}`;
  if (lines.length > 0)
    console.log(JSON.stringify({ hookSpecificOutput: { hookEventName: "PostToolUse", additionalContext } }));
  save();
} else {
  if (values.from) {
    const names = readdirSync(values.from).filter((name) => DESIGN_FILE.test(name));
    if (names.length === 0) throw new Error(`No design file in ${values.from}`);
    for (const name of names) pull(name, readFileSync(join(values.from, name)), values.force);
    say("");
  }
  if (values.done) {
    const { screens, shared } = readScreens();
    const syncedAt = new Date().toISOString().slice(0, 10);
    for (const code of positionals) {
      if (!screens[code]) throw new Error(`The design has no screen ${code}`);
      ledger.screens[code] = { ...ledger.screens[code], screen: screens[code], shared, syncedAt };
    }
  }
  if (values.from || values.done) save();
  report();
  console.log(lines.join("\n"));
}
