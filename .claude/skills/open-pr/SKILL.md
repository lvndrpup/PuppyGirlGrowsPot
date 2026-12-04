---
name: open-pr
description: Opens a pull request for the current branch with the repo PR template filled in, and merges it once CI passes. Use whenever work is ready for review or the user says "open a PR", "make a PR", "ship it".
---
1. If on `main`, stop and create a branch first: `git switch -c <type>/<short-name>`.
2. Check the Definition of Done in AGENTS.md. Run `node --test` and keep the output.
3. If the `adversarial-reviewer` subagent hasn't reviewed this branch yet, run it now and fix or answer its 🔴
   findings. Skip this when the branch changes only the wording of docs, and say so in the PR.
4. Copy `.github/pull_request_template.md` to a temp file. Fill each section from the OpenSpec change
   (proposal.md, tasks.md) and `git diff main...HEAD`. Remove all HTML comments and any section that doesn't apply.
5. Push with `git push -u origin HEAD`.
6. `gh pr create --title "<conventional-commit title>" --body-file <temp file>`. Report the PR URL.
7. Wait for CI (`gh pr checks <n> --watch`). When `test` passes and no 🔴 finding is open, merge:
   `gh pr merge <n> --squash --delete-branch`, then `git switch main && git pull`. Merging deploys the live site,
   so don't merge on red CI or with a dose change Lavender hasn't OK'd.
