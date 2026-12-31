#!/usr/bin/env bash
# Set up the Claude Code toolkit on a new machine.
#   ./install.sh                     -> Brewfile + RTK + core profile
#   ./install.sh design ai-sdlc      -> core + extra profiles (see profiles/*.txt)
#   ./install.sh --list              -> list profiles
#   add --dry-run to print the commands without running them
set -euo pipefail

ROOT="$(cd "$(dirname "$0")" && pwd)"
CLAUDE_DIR="${CLAUDE_CONFIG_DIR:-$HOME/.claude}"

DRY=0; PROFILES=(core)
for a in "$@"; do
  case "$a" in
    --dry-run) DRY=1 ;;
    --list) ls "$ROOT/profiles" | sed 's/\.txt$//'; exit 0 ;;
    core) ;;
    -*) sed -n '2,6p' "$0"; exit 1 ;;
    *) [ -f "$ROOT/profiles/$a.txt" ] || { echo "No profile '$a'. Available: $(ls "$ROOT/profiles" | sed 's/\.txt$//' | tr '\n' ' ')"; exit 1; }
       PROFILES+=("$a") ;;
  esac
done

FAILED=()
# </dev/null: child commands must not consume the stdin of the `while read` loop below
run() { echo "+ $*"; [ "$DRY" = 1 ] || "$@" </dev/null || { echo "  ! failed, continuing"; FAILED+=("$*"); }; }
need() { command -v "$1" >/dev/null || { echo "Missing '$1'. $2"; exit 1; }; }

need brew 'Install Homebrew: /bin/bash -c "$(curl -fsSL https://raw.githubusercontent.com/Homebrew/install/HEAD/install.sh)"'
echo "== CLI (Brewfile)"
run brew bundle --file "$ROOT/Brewfile"
need claude "Install Claude Code first: https://claude.com/claude-code"

echo "== RTK hook"
run rtk init -g --auto-patch   # PreToolUse hook + RTK.md + @RTK.md in CLAUDE.md

MKTS="$([ "$DRY" = 1 ] || claude plugin marketplace list 2>/dev/null || true)"
add_marketplace() {   # $1 name, $2 github-repo
  grep -q "❯ $1\$" <<<"$MKTS" && return
  run claude plugin marketplace add "$2"
  MKTS+=$'\n'"❯ $1"
}

for p in "${PROFILES[@]}"; do
  echo "== profile $p"
  while read -r kind a b _; do
    case "$kind" in
      ""|\#*) ;;
      plugin) add_marketplace "${a#*@}" "$b"; run claude plugin install "$a" --scope user ;;
      skill)  [ "$a" = . ] && a="$ROOT"   # "." = this repo's skills/
              run npx -y skills add "$a" -s "$b" -g -a claude-code -y ;;
      repo)   if [ -d "$HOME/.$b/.git" ]; then run git -C "$HOME/.$b" pull --ff-only
              else run git clone "$a" "$HOME/.$b"; fi ;;
      rule)   run mkdir -p "$CLAUDE_DIR/rules"
              run rsync -a --ignore-existing "$ROOT/rules/$a" "$CLAUDE_DIR/rules/" ;;  # never overwrite a hand-edited rule
      *) echo "  ! unknown line in $p.txt: $kind $a $b"; FAILED+=("$p.txt: $kind") ;;
    esac
  done < "$ROOT/profiles/$p.txt"
done

if [ ${#FAILED[@]} -gt 0 ]; then
  echo "${#FAILED[@]} command(s) failed:"; printf '  %s\n' "${FAILED[@]}"; exit 1
fi
echo "Done (${PROFILES[*]}). Restart Claude Code to load the new plugins and skills."
