import {
  dddRelationshipKey,
  dddRelationshipRules,
  type EditorEvent,
  type ZlozEdge,
} from '@opsydyn/foldkit-zloz';
import type { ZlozEdgeLabelContext, ZlozConnectionsContext } from '@opsydyn/foldkit-zloz/effect-ui';
import type { Html } from 'effect/ui/html';

const workshopLinkLabels = {
  produces: 'Produces',
  activates: 'Activates',
  triggers: 'Triggers',
} as const;

function symmetric(edge: ZlozEdge) {
  const meaning = edge.architecture;
  if (meaning?.family === 'ddd' && meaning.scope === 'strategic') {
    const key = dddRelationshipKey(meaning);
    const rule = dddRelationshipRules.find(
      (candidate) => dddRelationshipKey(candidate.architecture) === key,
    );
    return rule?.direction === 'symmetric';
  }
  return false;
}

export function connectionEndpoints(edge: ZlozEdge, source: string, target: string) {
  return symmetric(edge) ? `${source} and ${target}` : `${source} → ${target}`;
}

/** A focus preview takes priority over selection without changing the selection itself. */
export function relationshipTrace(
  edges: readonly ZlozEdge[],
  focus: string | null,
  selected: readonly string[],
) {
  const find = (id: string | undefined) =>
    id === undefined
      ? undefined
      : edges.find((edge) => edge.id === id && edge.architecture?.family === 'ddd');
  const edge = find(focus ?? undefined) ?? find(selected[0]);
  if (!edge) return undefined;
  const equal = symmetric(edge) || edge.source.node === edge.target.node;
  const ends = new Map([
    [edge.source.node, equal ? 'peer' : 'source'],
    [edge.target.node, equal ? 'peer' : 'target'],
  ]);
  return { id: edge.id, ends };
}

type Preview<M> = (id: string | null) => M;
export function createConnectionsView<M>(onSelected: (id: string) => M, preview?: Preview<M>) {
  const button = (
    h: Html.H<M>,
    id: string,
    label: string,
    selected: boolean,
    disabledReason: string | undefined,
    domain: boolean,
  ) =>
    h.button
      .key(id)
      .class('shared-connection')
      .attrs({
        type: 'button',
        'aria-label': label,
        'aria-pressed': selected ? 'true' : 'false',
        title: disabledReason,
      })
      .disabled(disabledReason !== undefined)
      .on('focus', () => (domain ? preview?.(id) : undefined))
      .on('blur', () => (domain ? preview?.(null) : undefined))
      .on('click', onSelected(id))
      .children(label);
  return (context: ZlozConnectionsContext, h: Html.H<M>) =>
    h.div
      .class('shared-connections')
      .attr('data-flow-connections', '')
      .children(
        ...context.entries.map((entry) => {
          const meaning = entry.edge.architecture;
          const verb =
            meaning?.family === 'event-storming' &&
            (meaning.role === 'produces' ||
              meaning.role === 'activates' ||
              meaning.role === 'triggers')
              ? meaning.role
              : null;
          const endpoints = verb
            ? `${entry.sourceLabel} ${verb} ${entry.targetLabel}`
            : connectionEndpoints(entry.edge, entry.sourceLabel, entry.targetLabel);
          const label =
            entry.edge.label && !(verb && entry.edge.label === workshopLinkLabels[verb])
              ? `${entry.edge.label} — ${endpoints}`
              : endpoints;
          return h.lazy(
            button,
            entry.edge.id,
            label,
            entry.selected,
            entry.selectionDisabledReason,
            meaning?.family === 'ddd',
          );
        }),
      );
}

// DDD labels select the shared relationship. Teams has no inline edge rename
// operation. Leave editing and navigation for other notations unchanged.
export function domainLabel<M>(
  context: ZlozConnectionsContext,
  send: (e: EditorEvent) => M,
  preview: Preview<M>,
  traced: string | undefined,
) {
  const labels = new Map(
    context.entries
      .filter((entry) => entry.edge.architecture?.family === 'ddd')
      .map((entry) => [entry.edge.id, entry]),
  );
  return (
    { edge, readOnly, selected, selectionDisabledReason }: ZlozEdgeLabelContext,
    h: Html.H<M>,
  ) => {
    const entry = labels.get(edge.id);
    if (!entry) return undefined;
    // oxlint-disable-next-line linteffect/no-return-null -- The SDK uses null to suppress its default rename button.
    if (!edge.label) return null;
    const name =
      edge.label + ' — ' + connectionEndpoints(edge, entry.sourceLabel, entry.targetLabel);
    const highlight = edge.id === traced ? 'true' : undefined;
    if (readOnly)
      return h.span
        .class('zloz-ui-edge-label-badge', 'domain-link')
        .attr('data-traced', highlight)
        .children(edge.label);
    return h.button
      .class('zloz-ui-edge-label-badge', 'domain-link')
      .attrs({
        type: 'button',
        'aria-label': name,
        'aria-pressed': selected ? 'true' : 'false',
        title: selectionDisabledReason ?? name,
        'data-flow-context-edge': edge.id,
        'data-traced': highlight,
      })
      .disabled(selectionDisabledReason !== undefined)
      .on('focus', preview(edge.id))
      .on('blur', preview(null))
      .on('click', send({ type: 'EdgeSelected', id: edge.id, additive: false }))
      .children(edge.label);
  };
}
