#!/usr/bin/env bash
# PreToolUse: block git commit/push while on main/master and tell the agent to use a PR instead.
# shortcut: checks the branch before the command runs, so `git switch main && git commit` slips past;
# a GitHub ruleset on main would catch that. The settings.json deny rules
# match on a `git push` prefix, so `git -C <path> push` relies on this hook alone.
# Over-matches (e.g. `git stash push`) on purpose: only while on main, which is the safe side.
input=$(cat)
echo "$input" | grep -Eq '"command".*\bgit\b.*\b(commit|push)\b' || exit 0
# The branch of the folder the command runs in (the hook input's cwd), so a session in a git worktree
# on a feature branch isn't mistaken for the main checkout. Falls back to the project folder.
cwd=$(printf '%s' "$input" | grep -o '"cwd"[[:space:]]*:[[:space:]]*"[^"]*"' | head -1 \
  | sed 's/^"cwd"[[:space:]]*:[[:space:]]*"//; s/"$//; s/\\\\/\\/g')
dir="${CLAUDE_PROJECT_DIR:-.}"
[ -n "$cwd" ] && [ -d "$cwd" ] && dir="$cwd"
branch=$(git -C "$dir" branch --show-current 2>/dev/null)
if [ "$branch" = "main" ] || [ "$branch" = "master" ]; then
  echo "Direct commits/pushes on '$branch' are not allowed. Run: git switch -c <type>/<short-name>, commit there, push with -u, then open a PR with the open-pr skill (gh pr create --body-file, filled from .github/pull_request_template.md)." >&2
  exit 2
fi
exit 0
