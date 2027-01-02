import type { ZlozOperationDocument } from '@opsydyn/foldkit-zloz';

import { prefersReducedMotion } from '../appearance/preferences';

/** Edge clocks retain used IDs, including edges restored by Undo. */
export function introducedEdges(before: ZlozOperationDocument, after: ZlozOperationDocument) {
  if (before.graph.edges === after.graph.edges || before.version >= after.version) return [];
  const knownIds = new Set(before.edges.map((edge) => edge.id));
  return after.graph.edges.filter((edge) => !knownIds.has(edge.id)).map((edge) => edge.id);
}

/** Only the painted stroke moves. The labelled hit path and layout stay available. */
export function revealEdgeStrokes(run: number, edgeIds: readonly string[]) {
  // When a batch lands together, show the complete map in the first frame.
  const [id] = edgeIds;
  if (id === undefined || edgeIds.length !== 1 || prefersReducedMotion()) return;
  const board = document.querySelector(`[data-edge-motion-run="${run}"]`);
  if (!board) return;
  const stroke = board.querySelector(`[data-flow-edge-stroke="${CSS.escape(id)}"]`);
  if (!(stroke instanceof SVGPathElement)) return;
  const dashArray = stroke.getAttribute('stroke-dasharray');
  if (dashArray !== null && dashArray !== 'none') return;
  const length = stroke.getTotalLength();
  if (!(length > 0)) return;
  const dash = String(length);
  stroke.animate(
    [
      { strokeDasharray: dash, strokeDashoffset: dash },
      { strokeDasharray: dash, strokeDashoffset: '0' },
    ],
    { id: 'zloz-edge-reveal', duration: 220, easing: 'ease-out' },
  );
}
