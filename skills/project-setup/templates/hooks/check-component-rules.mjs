// Runs after Claude writes a JS or TS file: formats it with the project's own Prettier, then reports the two
// rules a machine can check from the react-standards skill. It only reports, never blocks, because a file being
// split has to pass through states that break the rules.
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { dirname, join, relative, resolve } from "node:path";

const MAX_LINES = 400;
const MAX_PROPS = 10;
const PRETTIER = "node_modules/.bin/prettier";

/** Props declared directly in each `interface …Props` or `type …Props`. Inherited and nested ones do not count. */
function countProps(source) {
  const code = source.replace(/\/\*[\s\S]*?\*\/|\/\/.*$/gm, "");
  return [...code.matchAll(/(?:interface|type)\s+(\w*Props)\b[^{;]*\{/g)].map((match) => {
    let depth = 1;
    let own = "";
    for (let i = match.index + match[0].length; i < code.length && depth > 0; i++) {
      if ("{(".includes(code[i])) depth++;
      if (depth === 1) own += code[i];
      if ("})".includes(code[i])) depth--;
    }
    return { name: match[1], count: own.match(/(?:^|[;,])\s*(?:readonly\s+)?[\w$]+\??\s*:/gm)?.length ?? 0 };
  });
}

/** Nearest folder at or above `dir`, inside the project, that has Prettier installed. */
function findPrettierDir(dir, root) {
  for (; !relative(root, dir).startsWith(".."); dir = dirname(dir)) {
    if (existsSync(join(dir, PRETTIER))) return dir;
    if (dir === dirname(dir)) return;
  }
}

const root = process.env.CLAUDE_PROJECT_DIR ?? process.cwd();
const path = resolve(JSON.parse(readFileSync(0, "utf8")).tool_input?.file_path ?? "");
const outside = relative(root, path).startsWith("..") || path.includes("/node_modules/");

if (!outside && /\.[cm]?[jt]sx?$/.test(path) && existsSync(path)) {
  const problems = [];
  const prettierDir = findPrettierDir(dirname(path), root);
  if (prettierDir) {
    try {
      execFileSync(join(prettierDir, PRETTIER), ["--write", path], { cwd: prettierDir, stdio: "pipe" });
    } catch (error) {
      problems.push(`Prettier failed: ${String(error.stderr || error.message).trim().slice(0, 300)}`);
    }
  }
  if (!/\.(test|spec|e2e-spec|d)\.[cm]?[jt]sx?$/.test(path)) {
    const source = readFileSync(path, "utf8");
    const lines = source.trimEnd().split("\n").length;
    if (lines > MAX_LINES) problems.push(`${lines} lines, the limit is ${MAX_LINES}. Split it by responsibility.`);
    for (const { name, count } of countProps(source))
      if (count > MAX_PROPS)
        problems.push(`${name} has ${count} props, the limit is ${MAX_PROPS}. Split the component or group related props.`);
  }
  if (problems.length > 0) {
    const additionalContext = [`${relative(root, path)} breaks the project rules, fix it now:`, ...problems].join("\n- ");
    console.log(JSON.stringify({ hookSpecificOutput: { hookEventName: "PostToolUse", additionalContext } }));
  }
}
