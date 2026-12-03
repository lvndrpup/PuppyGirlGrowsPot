<!-- Keep this short. Shared rules live in AGENTS.md. Add a line only when Claude gets something wrong twice. -->
@AGENTS.md

## Claude Code specifics
- OpenSpec: `/openspec-explore` -> `/openspec-propose` -> `/openspec-apply-change` -> `/openspec-archive-change`.
- Before opening a PR, run the `adversarial-reviewer` subagent on the branch. Give it only the branch and
  OpenSpec change name, not your reasoning. Fix or answer its findings, then use the `open-pr` skill.
  A PR that changes only the wording of docs can skip the reviewer; say so in the PR.
- Check the page in the in-app browser (preview server from AGENTS.md "Commands") at 375 px and desktop width.
