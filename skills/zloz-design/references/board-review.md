# Board review scenarios

Use disposable fixtures. Record commit, viewport in CSS pixels, browser, motion, colour scheme, role and data. Start with the Teams runtime fixtures in `apps/zloz-team/test/runtime.test.ts`. Check the current test names and opt-in switches. Follow the local setup in the Teams runbook. Never copy session credentials or raw participant data into evidence.

## Review by journey

| Task | Exercise | Evidence of success |
| --- | --- | --- |
| Enter | Find an older Returns board, create a named workshop, import valid and conflicting data. | Search survives return. Import shows omissions and can be cancelled. Viewer understands access. |
| Orient | Switch C4, DDD and EventStorming. Toggle labels and focus mode. Open the inspector and return. | Personal settings leave peers alone. The focused item stays visible. A keyboard user can return to the same object. |
| Model | Create Orders and Billing, add an aggregate and a member, connect contexts. Try a long shared prefix and an unbroken identifier. | Full identity is recoverable by keyboard and pointer. Trace source, role and target through crossings. Test visible and interactive paths. |
| Facilitate | Capture ten distinct events, reorder one without dragging, resolve a hotspot and undo. Interrupt a draft. | Order and role survive reload. Focus stays in capture. Escape protects unsaved text. Time a first-time person separately from automation. |
| Collaborate | Open three roles, reload one tab several times and wait past presence expiry. Disconnect during an edit. | People, connections and agents have clear labels. Save uncertainty stays visible. Recovery does not duplicate a write. |
| Review | Use a scoped agent proposal and human review. Change the target before a second acceptance. Revoke access. | Evidence, author and affected edge are legible. Stale review fails safely. Revocation takes effect. No agent can accept. |
| Rewind | Pin a version, let a peer edit, compare and return live. Inspect exports. | Selected and latest versions remain distinct. Playback respects motion preference. Export scope is explicit. |

## Stress the boundaries

- Sample 320, 390, 768 and 1440 px, plus widths just either side of a failing breakpoint. Check short heights, 200% zoom, labelled tools, touch and a real soft keyboard when available. A spatial graph may pan. Its controls must remain reachable.
- Compare initial navigation, delayed JS and fonts, and warm reload. Record canvas bounds and save text together. Inspect individual unexpected shift entries separately from user actions. Check overlays for overlap even if the document has no scrollbar.
- Traverse with Tab, arrow keys, Enter and Escape. Exercise the relationship list and a non-drag alternative. Test screen reader announcements with VoiceOver when available, including during a peer update. Record incomplete automated checks.
- Review Nielsen's ten heuristics through a concrete task each. Check system state, domain language, user control, consistency, prevention, recognition, expert speed, visual restraint, recovery and help. Treat an invisible control, stale data and an unexpected camera jump as distinct failures.
- Prioritise blocked work, lost trust or inaccessible actions first. For visual refinements explain the user benefit and identify the behaviour that must remain unchanged.

Use [Apple accessibility guidance](https://developer.apple.com/design/human-interface-guidelines/accessibility), [Miro keyboard navigation](https://help.miro.com/hc/en-us/articles/11997028019858-Keyboard-navigation-while-working-on-boards) and [Linear's redesign](https://linear.app/now/how-we-redesigned-the-linear-ui) as comparisons. Ground acceptance criteria in [WCAG 2.2](https://www.w3.org/TR/WCAG22/) and observed user tasks.
