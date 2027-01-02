# Zloz Teams board design audit · 2 January 2027

**Keep the desktop workspace. Fix the geometry of the narrow workspace first.** A facilitator should be able to start a workshop, add a note and return to the same part of the board without aiming twice. At 390 px the canvas moved 40 px when the connection settled. At 320 px the capture form covered part of the navigation controls. Both reproduced in Chromium and Firefox.

The observations below describe the original board. Local follow-ups cover [P0 · Canvas stability](P0.md), [P1 · Titles, presence and journey review](P1.md) and [P2 · Relationship tracing and motion](P2.md).

[Measurements](measurements.json) · [Board review skill](../../../skills/zloz-design/SKILL.md) · [Teams product direction](../../../apps/zloz-team/docs/product-north-star.md)

## What to preserve

![Orders and Billing in DDD view, with the aggregate boundary and seven labelled relationships](ddd-routed.png)

The straight-edged cards carry names, roles and boundaries without a separate colour key. The compact left rail leaves room to work. In the 1440 × 900 stress fixture, the canvas starts at y=56 and occupies 94% of the height before floating controls. Keep this hierarchy and the option to show tool labels. Keep explanation close to the selected object.

- **Arrival.** [Board search](dashboard-light.png) gives the team, role and matching board a clear reading order. Search and the two creation paths are easy to distinguish. The older-board test covers discovery beyond the first page. Keep role restrictions visible when entry points change.
- **Modelling.** The tested DDD map separates editing from personal view. Both the routed path and relationship list support inspection. The keyboard sequence reaches the second relationship by arrow key, selects it, then returns to the trigger with Escape. Preserve this alternative when refining connectors.
- **Facilitation.** [Rapid capture](capture.png) keeps the text field ready across repeated input. The runtime scenario saves ten ordered events, a command and a hotspot. Escape protects an unfinished draft. The order can change without dragging. This establishes functional throughput. A timed novice trial is still needed.
- **Trust.** Import review surfaces losses. The selected tests covered shared Undo, uncertain replies, read-only inspection and agent proposals reviewed by a human without graph edits. [Rewind](rewind-pinned.png) distinguishes the pinned version from live progress and offers a direct return. Preserve these state boundaries.

## Fix first

### P0 · Keep the board still while it connects

**Observed.** At 390 × 740, with script and font requests delayed by 250 ms, both browsers exposed the surface at y=182 through “Reconnecting…” and y=142 at “Saved”. In Chromium, the largest unexpected LayoutShift entry was 0.2572 and included the surface, mode and controls. This is one lab entry, not a field CLS estimate. The same move occurred in reduced motion. Changing transition duration cannot fix this reflow.

| Viewport   | Settled canvas height | Top occupied | Largest unexpected shift in the DDD sample |
| ---------- | --------------------: | -----------: | -----------------------------------------: |
| 1440 × 900 |                844 px |        56 px |                                     0.0019 |
| 768 × 740  |                598 px |       142 px |                                     0.0013 |
| 390 × 740  |                598 px |       142 px |                                     0.2572 |
| 320 × 740  |                554 px |       186 px |                                     0.0030 |

**Likely cause.** [The toolbar](../../../apps/zloz-team/src/styles/workspace.css.ts#L1602) places the session's children in the wrapping command row. [Status strings](../../../apps/zloz-team/src/editor/main.ts#L2999) vary from “Saved” to “Queued moves need review”. The frame trace ties the height change to status, but does not isolate the contribution of each flex item.

**Change.** Give the board title, mode and sync state predictable slots. Move low-frequency commands into an accessible overflow menu before the row wraps. Keep a concise visible status with a named control exposing the full explanation. Keep conflicts and access loss explicit. Avoid reserving a permanent extra row for the longest string.

**Retest.** At 320, 375, 389, 390, 391, 414 and 768 px, record the surface origin through opening, saving, reconnect, denial, participant changes and conflict. Require at most 1 CSS px drift for passive transitions. Verify the same world point stays under the pointer. Repeat in labelled mode and at 200% zoom.

### P0 · Give capture and navigation separate space

| Firefox at 320 px                                                           | Chromium at 390 px                                                                |
| --------------------------------------------------------------------------- | --------------------------------------------------------------------------------- |
| ![Capture covering the top of the two-row navigation dock](firefox-320.png) | ![Capture clears the one-row dock but the mode label is clipped](capture-390.png) |

**Observed.** At 320 × 740 the navigation dock wraps, leaving Help alone on its second row. The capture panel intersects the viewport controls by 15 px in both browsers. At 390 px the intersection is zero. “Event Storming” is visibly cut off at both widths. The document fits the viewport in every sample. A page overflow assertion alone misses the problem.

**Change.** Let [navigation](../../../apps/zloz-team/src/styles/workspace.css.ts#L1521) and [capture](../../../apps/zloz-team/src/styles/workspace.css.ts#L1796) share one layout container or a measured exclusion area. The current 76 px bottom offset assumes a short dock. Prioritise Fit, zoom and return, then group secondary tools. Show a legible compact mode name with its full accessible name instead of relying on the [98 px select](../../../apps/zloz-team/src/styles/workspace.css.ts#L1682). Keep the Edit menu entry available when the rail collapses.

**Retest.** Open Edit → Rapid capture with the keyboard. Tab through type, text, discard and submit. Verify zero intersection with enabled dock targets, visible focus and reachable actions under a real soft keyboard. Escape with a draft must preserve it. Test 320 px in portrait and a short landscape viewport.

## Next priorities

### P1 · Make a long aggregate identifiable

![Dark tablet view with an aggregate title clipped at both ends](stress-768.png)

The valid title “Order processing and inventory reservation boundary” lost both ends in the displayed group heading. The selection control retained the full accessible label. The [44% title cap](../../../apps/zloz-team/src/styles/workspace.css.ts#L1899) and centred content are a likely contributor. A long context title on a regular card at least has an ellipsis.

Use a start-aligned text span that shrinks independently of the type marker. Reserve space for the marker and provide the full name on focus, hover and touch inspection. Keep the model dimensions stable. Compare two groups with the same first three words and different endings, and confirm each can be distinguished before editing. Check at 75%, 100% and 150% board zoom.

### P1 · Count collaborators honestly

Three browser contexts represented three people. Repeated reloads showed [six connections](stress-390.png) before [settling to three](settled-390.png) after a 17-second wait. The [server](../../../apps/zloz-server/src/presence.ts#L17) keys peers by actor and connection for 15 seconds. The [Here now control](../../../apps/zloz-team/src/editor/main.ts#L4383) renders the number of peer entries. This is a presentation ambiguity, with no evidence of unauthorised participants.

Keep independent cursors and connection expiry. Derive the visible person count from distinct identities, list agents separately, and disclose multiple tabs in details. Verify two tabs of one person, a second person, two different agent grants and a refresh. Avoid announcing every heartbeat. Never move the camera to a peer without an explicit request.

### P1 · Keep a spatial reference while reviewing

[At 390 px](journey-narrow.png) the inspector leaves roughly 60 px of canvas visible. The trail scrolls between the overview and actions. A user can follow the branches, but relating a step to its location is difficult. On the [pinned desktop frame](rewind-pinned.png), the review graph is centred in ample space while its comparison controls are crowded and the crossing arrows are difficult to trace.

Try a collapsible current-step summary with explicit “Show on board” and a return to the same trail row. Give the version comparison its own readable line when needed. Verify fork, loop, peer edit, comparison and return live preserve focus, version and viewport. Keep the full inspector available for detailed review.

### P2 · Reduce visual competition on dense maps

The routed DDD example passes badge collision checks, yet several lines travel parallel or cross near the aggregate. On focus or selection, emphasise the complete source → role → target path with line weight and endpoint cues. Keep other paths discoverable. Use the same selection in the relationship list. Avoid permanently stronger strokes, glowing agents or automatic camera tracking. Test by asking a reviewer to trace “Persists” and “Emits” without opening edit mode.

## Motion and interaction

The best use of motion here is to help a reviewer locate a change. Keep frequent input, menu navigation, drag tracking and note submission immediate. Do not animate the toolbar shift.

| Surface                                                                  | Current behaviour                                                                                     | Recommendation and test                                                                                                                                                                                                                           |
| ------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [New edge](../../../apps/zloz-team/src/editor/edge-motion.ts#L13)        | A 220 ms ease-out draws the painted stroke and temporarily hides the marker. Dashed edges are exempt. | Keep the hit path live. The peer-drag and reconnect scenario passed. Test an immediate reversal and a burst of ten edges before adding further motion. If direction is ambiguous, keep the arrowhead visible.                                     |
| [Hotspot](../../../apps/zloz-team/src/editor/workshop.ts#L122)           | A 360 ms ring scales and fades. A new state cancels the previous animation.                           | Low priority. Compare with a 220 ms response in the existing two-editor test. Resolve and reopen within 100 ms. Require one correct final label and no lingering ring. Keep the current duration if it improves detection without delaying input. |
| [Rewind](../../../apps/zloz-team/src/editor/history-review.ts#L48)       | The reviewed range stays pinned. Reduced motion supports stepping and scrubbing.                      | Keep the range fixed on peer writes. Confirm Escape, return live and an interrupted scrub give focus back predictably.                                                                                                                            |
| [Preferences](../../../apps/zloz-team/src/appearance/preferences.ts#L24) | System or personal reduction suppresses decorative edge and hotspot motion.                           | Test changes during a session. Preserve status text and spatial cues in both settings. A geometric reflow is still visible with reduced motion.                                                                                                   |

## Usability and accessibility

Applied [Nielsen's heuristics](https://www.nngroup.com/articles/ten-usability-heuristics/) to the user journeys. These are observations and review questions, not a numerical usability score.

| Heuristic                       | Finding or follow-up                                                                                                          |
| ------------------------------- | ----------------------------------------------------------------------------------------------------------------------------- |
| Visibility of system status     | Sync state is explicit. Stabilise its footprint and clarify the participant count.                                            |
| Match with the real world       | Context, aggregate, event and hotspot are recognisable. Show the complete current mode.                                       |
| User control and freedom        | Shared Undo, private camera and draft protection worked. Preserve the return path from immersive inspection.                  |
| Consistency and standards       | Use the same domain name in the card, connection browser, accessible name and inspector. Check compact and labelled variants. |
| Error prevention                | Keep import loss review and explicit human review of agent proposals. Test stale context before accepting.                    |
| Recognition rather than recall  | Narrow layouts hide the capture rail. Edit → Rapid capture worked. Test whether first-time facilitators find it unaided.      |
| Flexibility and efficiency      | Keyboard creation, connection navigation and reordering work. Keep escape routes and shortcut hints accessible from the menu. |
| Aesthetic and minimalist design | The desktop canvas earns its space. The narrow toolbar and wrapped dock spend too much of it.                                 |
| Error recognition and recovery  | Rename conflict and uncertain reply tests passed. Repeat while the viewport is narrow and the status becomes longer.          |
| Help and documentation          | The capture hint explains Enter and Shift+Enter. Expose contextual help without leaving Help on a row of its own.             |

Use [WCAG 2.2 AA](https://www.w3.org/TR/WCAG22/) for the next review. Check 1.4.3 and 1.4.11 contrast, 1.4.10 reflow of controls around the spatial canvas, 2.1.1 keyboard, 2.4.7 and 2.4.11 focus visibility and obstruction, 2.5.7 dragging alternatives, 2.5.8 target size and spacing, and 4.1.3 status messages. The measured overlap warrants keyboard and hit testing. Geometry alone does not establish a WCAG failure.

## Evidence and limits

- **Baseline.** Local checkout `eb566c1c`. The files in `apps/zloz-team/src` matched GitHub main `4cb8582c` at review time. Dependency versions, package internals and the runtime tests differ between revisions. These are local Teams observations, not qualification of the deployed application or the standalone demo.
- **Functional runs.** Two focused invocations of [the local suite](../../../apps/zloz-team/test/runtime.test.ts) passed 16 and 6 scenarios respectively, 335 assertions in total. They exercised Astro, Workers, D1, the Domain Durable Object and Chromium with disposable accounts. The opt-in OPY case used a scoped MCP client. It did not run a fleet of models. No production data or changes.
- **Stress run.** Seed the 11-node, seven-edge [Orders fixture](../../../apps/zloz-team/test/ddd-fixture.ts) with the first three labels replaced by “International returns and cross-border settlement”, “DirectDebitMandateReconciliationRequested” and “Order processing and inventory reservation boundary”. Keep IDs unchanged. Open owner, editor and viewer. Reload the owner across the table widths in order 1440, 768, 320, 390. Delay script and font requests by 250 ms, select DDD after Saved and wait 320 ms. Use dark at 768 and reduced motion below 400. At 390 compare the count again 17 seconds later. Use Edit → Rapid capture at both narrow widths. The initial attempt to address a visible rail button directly timed out when the rail was collapsed. The menu path succeeded.
- **Automated accessibility.** Chromium, axe-core 4.14.1, tags wcag2a, wcag2aa, wcag21a, wcag21aa and wcag22aa. Seven samples including the settled repeat and two capture states returned no violations. All seven left colour contrast incomplete. “Skip to canvas” is visually hidden at rest, so its resting 1 px rectangle was excluded from the target-size judgement.
- **Cross-browser reproduction.** Use the original short names, three roles and a fresh owner reload at 390 and 320 × 740. Sample changes to surface top, status, view and peer count on animation frames. Use the keyboard to enter capture, fill a draft and press Escape. The draft survived in both engines. In [the trace](measurements.json), keyboard frames are elapsed milliseconds, surface top, status, emphasis and peer count. Overlap is capture bottom minus viewport-controls top, floored at zero. Each scan's shift tuples contain score, recent input flag and affected classes with previous/current y coordinates. Samples from the same navigation share observations. Never sum them across files.
- **Still needed.** VoiceOver and keyboard on real hardware, touch with the onscreen keyboard, 200% zoom, forced colours, manual contrast checks, production-sized Teams performance and first-time facilitator trials. Ask five people to place ten ordered events in 60 seconds, move one earlier without dragging and mark a hotspot. Record time to first note, errors, lost drafts and requests for help. Test agent review with real participants separately.

## Delivery order

1. Stabilise the toolbar, fit capture and preserve the full mode name. Add the two failing geometric assertions to the existing viewport tests before changing the layout.
2. Fix aggregate title recovery, distinguish identities from connections and simplify narrow journey review. Test duplicate tabs and a peer change during review.
3. Review dense path emphasis and motion with real facilitators. Keep changes only where participants trace relationships or spot state changes more reliably.
