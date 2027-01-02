/**
 * Agent presence on the board (ADR 0136): agents appear beside people, labelled as agents,
 * and the nodes they say they are looking at carry a badge. Pure helpers, no DOM.
 */
type Point = Readonly<{ x: number; y: number }>;
type BadgeNode = Readonly<{ id: string; parentId?: string; position: Point }>;
type AgentPeer = Readonly<{
  name: string;
  kind: 'person' | 'agent';
  status: string | null;
  selection: ReadonlyArray<string>;
}>;

export type AgentFocusBadge = Readonly<{ nodeId: string; position: Point; names: string }>;

type Connection = AgentPeer & Readonly<{ actorId: string; connectionId: string; seenAt: number }>;

/** Keep transport entries intact for cursor rendering. Only the roster groups tabs. */
export function roster(peers: readonly Connection[], generation: string) {
  const groups = new Map<string, Connection[]>();
  for (const peer of peers) {
    const key = peer.kind + ':' + peer.actorId;
    const group = groups.get(key);
    if (group) group.push(peer);
    else groups.set(key, [peer]);
  }
  const entries = Array.from(groups, ([key, connections]) => {
    const own = connections.find((peer) => peer.connectionId === generation);
    const peer = own ?? connections.reduce((a, b) => (a.seenAt > b.seenAt ? a : b));
    const suffix = connections.length > 1 ? ' · ' + connections.length + ' connections' : '';
    return { key, kind: peer.kind, label: peerLabel(peer, Boolean(own)) + suffix };
  });
  const agents = entries.filter((entry) => entry.kind === 'agent').length;
  const people = entries.length - agents;
  const summary = [
    people === 1 ? '1 person' : people + ' people',
    agents === 1 ? '1 agent' : agents + ' agents',
  ].join(' · ');
  return { entries, summary };
}

/** A node's world position: node positions are relative to their parent group. */
export function worldPosition(byId: ReadonlyMap<string, BadgeNode>, node: BadgeNode): Point | null {
  let x = node.position.x;
  let y = node.position.y;
  const seen = new Set([node.id]);
  let parentId = node.parentId;
  while (parentId !== undefined) {
    const parent = byId.get(parentId);
    if (!parent || seen.has(parent.id)) return null;
    seen.add(parent.id);
    x += parent.position.x;
    y += parent.position.y;
    parentId = parent.parentId;
  }
  return { x, y };
}

/** One badge per node an agent is focused on, naming every agent there. */
export function agentFocusBadges(
  nodes: ReadonlyArray<BadgeNode>,
  peers: ReadonlyArray<AgentPeer>,
): ReadonlyArray<AgentFocusBadge> {
  const byId = new Map(nodes.map((node) => [node.id, node]));
  const names = new Map<string, Array<string>>();
  for (const peer of peers) {
    if (peer.kind !== 'agent') continue;
    for (const id of new Set(peer.selection)) {
      if (!byId.has(id)) continue;
      names.set(id, [...(names.get(id) ?? []), peer.name]);
    }
  }
  return [...names].flatMap(([nodeId, agents]) => {
    const position = worldPosition(byId, byId.get(nodeId)!);
    return position ? [{ nodeId, position, names: agents.join(', ') }] : [];
  });
}

/** The presence list's line for one peer. */
export function peerLabel(peer: AgentPeer, you: boolean): string {
  const suffix = you ? ' (you)' : '';
  if (peer.kind === 'agent') return `${peer.name} · agent${peer.status ? ` · ${peer.status}` : ''}`;
  return `${peer.name}${suffix}${peer.selection.length ? ` · ${peer.selection.length} selected` : ''}`;
}
