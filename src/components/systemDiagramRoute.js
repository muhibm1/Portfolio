// Box height and edge routing for the case-study `system` drawing (CaseStudySystemDiagram).

export const BOX_HEIGHT = 72;

// Works out an edge's route: its own points, or a straight line between two boxes that share a
// row (side to side) or overlap in a column (bottom to top).
export function routeEdge(edge, byId) {
  if (edge.points) return edge.points;
  const from = byId[edge.from];
  const to = byId[edge.to];
  if (!from || !to) throw new Error(`System diagram edge ${edge.from} to ${edge.to} names a box that does not exist.`);
  if (from.y === to.y) {
    const y = from.y + BOX_HEIGHT / 2;
    return to.x > from.x ? [[from.x + from.w, y], [to.x, y]] : [[from.x, y], [to.x + to.w, y]];
  }
  const x = Math.round((Math.max(from.x, to.x) + Math.min(from.x + from.w, to.x + to.w)) / 2);
  return to.y > from.y ? [[x, from.y + BOX_HEIGHT], [x, to.y]] : [[x, from.y], [x, to.y + BOX_HEIGHT]];
}
