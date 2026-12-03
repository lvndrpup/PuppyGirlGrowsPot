---
name: open-pr
description: Opens a pull request for the current branch with the repo PR template filled in. Use whenever work is ready for review or the user says "open a PR", "make a PR", "ship it".
---
1. If on `main`, stop and create a branch first: `git switch -c <type>/<short-name>`.
2. Check the Definition of Done in AGENTS.md. Run `node --test` and keep the output.
3. If the `adversarial-reviewer` subagent hasn't reviewed this branch yet, run it now and fix or answer its 🔴
   findings. Skip this when the branch changes only the wording of docs, and say so in the PR.
4. Copy `.github/pull_request_template.md` to a temp file. Fill each section from the OpenSpec change
   (proposal.md, tasks.md) and `git diff main...HEAD`. Remove all HTML comments and any section that doesn't apply.
5. Push with `git push -u origin HEAD`.
6. `gh pr create --title "<conventional-commit title>" --body-file <temp file>`. Report the PR URL.
   Never merge: Lavender merges, and merging deploys the live site.
