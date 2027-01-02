---
name: zloz-design
description: Design, implement or audit the Zloz (Złóż) Teams canvas, DDD and EventStorming tools, agent review, shared history and board entry flows. Use for Zloz UX, visual, motion, accessibility or interaction work. Distinguish the standalone workbench from Teams.
---

# Zloz design

Begin with a person, their task, their role and what a second participant should see. State which surface and revision you can inspect. For a review, preserve the UI and produce findings with evidence. For implementation, keep changes within the requested flow.

## Find the right layer

- Start at the repository root. Check AGENTS.md and `apps/zloz-team/docs/product-north-star.md`. Verify the branch and identify differences from the release under discussion. Keep demo measurements, local Teams sessions and hosted evidence distinct.
- In `apps/zloz-team/src/editor`, follow `main.ts` into the relevant domain module. Look in `ddd.ts`, `ddd-panel.ts`, `ddd-routes.ts`, `capture.ts`, `workshop.ts`, `history-review.ts` or `agent-presence.ts`. Inspect `src/styles/workspace.css.ts` and `src/appearance/icons.ts` before adding a control.
- Prefer existing foldkit-zloz graph, selection, placement and connection primitives. Keep the model authoritative, route observations through scoped subscriptions and past-tense messages, and perform side effects in Commands. Keep personal camera and display settings out of graph operations. Use the existing Phosphor adapter and vanilla-extract theme tokens.

## Make the board usable

1. **Protect the working area.** Keep the canvas spatially stable as fonts, identity, presence, sync status and panels arrive. Anchor controls near their objects. Prefer a contextual action or existing menu over a permanent rail. Preserve zoom, selection and the route back after inspection.
2. **Keep the instrument legible.** Square domain cards, plain type, clear boundaries and meaningful role labels. Avoid decorative accent strips. Use familiar icons for frequent commands. Give each a stable accessible name, keyboard hint when applicable and focus/hover explanation. Preserve labelled mode. Use words for unfamiliar domain concepts, loss, scope and irreversible decisions.
3. **Respond immediately.** Typing, shortcuts, drag tracking and repeated capture should never wait for animation. Use motion to explain a change. Keep hit targets available, support interruption and honour both system and personal reduced motion. Check the final static state conveys the same meaning.
4. **Make collaboration trustworthy.** Distinguish saved, pending, uncertain, read-only and disconnected. Distinguish a person from their connections and an agent from its owner. Preserve drafts on failure. Never pan to another actor without opt-in. For ADR 0137, review a proposal on an existing relationship, verify evidence and stale context, and keep graph and Undo invariant under acceptance or withdrawal.

## Verify the experience

Use [the scenario guide](references/board-review.md) for a broad audit or the rows relevant to a smaller change. Pair every important pointer flow with a keyboard path, visible focus, predictable Escape and a recovery check. Check accessible names, target spacing, focus occlusion, contrast and non-colour cues against WCAG 2.2 AA. Treat automated scans as partial evidence.

Report what worked, then prioritise observed harm. For each finding give the task, environment, reproduction, visible consequence, likely source, smallest useful change and a falsifiable retest. Separate measured facts, hypotheses and proposals. Name skipped environments and avoid claiming human usability from scripted speed.

## Optional specialist reviews

When available, use the smallest helpful subset of [Emil Kowalski’s skills](https://github.com/emilkowalski/skills). The initial review used revision `f5ea3bc7340940483154e298c5c30905bad43b94`.

| Question | Skill | Zloz check |
| --- | --- | --- |
| Is an action easy to repeat? | emil-design-eng | Open adjacent menus, switch tools, dismiss and repeat without losing focus. |
| Does real data break it? | break-ui | Use the longest valid labels and empty, crowded or unavailable states. |
| Is existing motion useful? | improve-animations, audit mode | Trace the trigger, cancellation, end state, reduced motion and cost. |
| What moved unexpectedly? | fix-layout-shift | Trace the canvas origin and controls as the page settles and peers reconnect. |
| Is interaction predictable? | apple-design | Check direct manipulation, spatial continuity, reversibility and feedback. |

Keep audits observational. A specialist's preferred library, visual style or automatic repair workflow is optional. Preserve the user's scope and the board's existing contracts.
