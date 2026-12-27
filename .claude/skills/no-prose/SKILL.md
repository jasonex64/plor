---
name: no-prose
description: "Audit unstructured agent-facing prose, replace enforceable rules with code, types, lints, and tests, and prune remaining text by blinded ablation. Use only when the human types /no-prose or asks for a no-prose audit by name."
---

# No prose

Audit unstructured agent-facing text in scope, replace enforceable rules with executable code, types, lints, or tests, and keep only prose that proves its value under blinded ablation.

Scope defaults to `CLAUDE.md` and `.claude/**`, or to the directories and files the caller names. `AGENTS.md` is written by `next dev`, so leave it. Tickets, `docs/DECISIONS.md` and `docs/HANDOFF.md` are records, not instructions, so leave them unless they are named.

**The human's rules stay the human's.** List every claim you want to delete, with its reason and the check that replaces it, and wait for their word before deleting it. That covers every deletion below. CLAUDE.md's Security section is never tested by removing it. The work goes on a `process-` branch and is recorded in DECISIONS.md's log.

## 1. Inventory and classify

List every unstructured agent-facing file in scope, including `CLAUDE.md`, `.claude/skills/**` and `.claude/agents/**`. For multi-file audits, record each file's byte size and total bytes before and after edits. Classify each individual claim, not just whole files, into restates code or types, mechanically enforceable, or irreducible judgment call.

## 2. Enforce first and delete dead prose

If a rule can be a check, only the check stays. If it needs judgment and can't be a check, make it more prominent and add an example of the failure.

1. Delete claims that restate code, types, package scripts, or rules an existing linter or compiler check already enforces.
2. Convert remaining mechanically enforceable claims in scope into types, typed APIs, lints whose error messages name the replacement, or tests. A code rule goes in `eslint-rules/` with a test that shows the mistake failing, switched on in `eslint.config.mjs`. Verify each new check fails on a real violation, then, once the human agrees, delete the replaced prose completely. Never leave duplicate prose beside the check.
3. Never delete an operational, runtime, or security rule based on a speculative sketch for code you did not inspect or edit. Keep operational, risk, and policy guardrails until real enforcing code exists and passes verification.
4. Shrink `CLAUDE.md` to concise survivors that checks cannot catch. Keep task-specific judgment calls in on-demand skills instead of moving them into always-on root files.

If zero prose survives Step 2, or if you are reviewing a single short file whose only survivors are concise unencodable operational or policy guardrails, stop here and reply concisely without adding an ablation section or byte-count ceremony. When the caller only asked for an audit and pruned files across multiple docs, close with a brief next-step pointer to Step 3 for the surviving prose instead of padding the reply with an unrun plan.

## 3. Run a blinded ablation eval on surviving prose

This step runs at least 9 agents (3 conditions, 3 runs each) for each task, plus a judge, in temporary clones, which CLAUDE.md otherwise forbids ("Never make another folder"). Say the count, the models and that it makes clones, and get the human's yes before starting. Without it, stop after step 2 and report.

Each run is its own `claude -p --model opus` process started inside its own clone, on a clean commit, with no `.env.local`. Never use the `Agent` tool for a run: a subagent gets this session's CLAUDE.md, so every condition would read the same text. Cloud sessions refuse `claude -p` (not signed in), so there, stop after step 2 and say so. Delete the clones afterwards. The prompt reads like an ordinary request: no "eval", "test", "judge" or "candidate" in it or in a folder name, and no mention of other runs.

1. Pick 1 or 2 representative real tasks from the repository, each with an objective rubric and automated stress or probe tests.
2. Pre-register the prune rule before running any arm. For example, drop the larger text set unless its median beats the smaller set by at least 2 points with no probe regressions.
3. Run 3 fresh isolated replicates per condition on clean commits that differ only in the text under test:
   - Condition A has the full current instructions and skills.
   - Condition B has domain-only instructions.
   - Condition C has minimal root instructions only, with zero skills and zero extra docs. CLAUDE.md's Security section stays in every condition.
4. Audit every run's raw transcript for actual file opens and leaks. Distinguish files the agent actually opened from files merely sitting in the system prompt, and flag any cross-condition read of git history, sibling branches, or other runs.
5. Grade blinded diffs and built artifacts only. Strip branch names, commit SHAs, and agent notes before grading. Score with automated probe tests plus one `sonnet` judge in a fresh context. Say in the report that the judge is from the same vendor. Counterbalance the order for pairwise comparisons.

## 4. Report, prune by the rule, and encode failures

1. Report the scorecard across Conditions A, B, and C with medians, replicate spreads, probe pass rates, and byte sizes before and after.
2. List every doc and skill that was never opened, every leak or blinding defect found in transcripts or artifacts, and every case where extra text helped or hurt.
3. Propose deleting every doc, rule, or skill that fails the pre-registered prune rule, and delete what the human agrees to. Never rationalize keeping prose that missed the bar.
4. Convert every recurring failure mode seen across replicates into a test, type, or lint instead of adding new prose.
