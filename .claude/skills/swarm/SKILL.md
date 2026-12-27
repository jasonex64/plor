---
name: swarm
description: "Fan out N parallel workers, drain them, and return one report. Use only when the human types /swarm or says to swarm something."
---

# Swarm

## Start

Open a todolist with one entry per phase before launching anything.

1. Frame
2. Fan out
3. Aggregate
4. Report

## Phase A: Frame

1. State the done predicate and the artifact or report the swarm must return.
2. Choose the shape. Partition into slices, race N workers on identical briefs, or mix both. For a race or mixed shape, declare `first pass`, `rank all`, or `best-of` before spawning.
3. Pick each worker's model by CLAUDE.md, "Agent setup": `sonnet` to judge code, `haiku` to search or make mechanical edits, `fable` for design and art. Pass `model` on every call. For a model race, name each arm's model up front.
4. Give each worker that writes its own files, which no other worker touches, or its own scratch folder outside the repo, deleted once the report is written. Never make a worktree (CLAUDE.md, "Slots, lanes and the inbox"). When workers verify or measure commits, each brief names the exact SHAs. A measurement brief also names the method (sample count, what one sample is, order). The worker records both in its result. It reads a commit with `git show <sha>:<path>` and never switches the shared checkout.
5. Before spawning, post one line: how many workers, on which models, and why that many. Use the fewest that cover the slices.

## Phase B: Fan out

Spawn all N workers in one message with the `Agent` tool, `subagent_type: "general-purpose"` and the step 3 model, in the background where the tool offers it. Use `subagent_type: "Explore"` for a worker that only searches.

At most one worker runs the e2e tests, and only one run at a time.

Every brief stands alone. Include the goal, scope, exact slice or race arm, how to verify, and what to report. Reports use `PASS`, `ISSUES`, or `BLOCKED` with evidence. A worker that can prove a defect reports `ISSUES` and lists every issue it can prove, not only the first.

If a worker drops out, proceed with N-1 and note it.

## Phase C: Aggregate

Read the terminal results. Drop a result that does not record the SHAs and method its brief names, and respawn that worker once. After a second miss, record a gap. A gap does not count as a pass. For coverage, every required slice needs a result. For a race, apply the selection rule declared up front. Use first pass, rank all, or best-of. Do not paste raw worker dumps.

## Phase D: Report

Return one consolidated in-chat report with a result table, issue one-liners, gaps or dropouts, and the race rule when used.
