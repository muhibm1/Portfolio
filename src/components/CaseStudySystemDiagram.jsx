// Renders a `system` case-study block: one system design drawing in the shared language every
// project's diagram uses (customer system, model step, code rule, guarantee held in code, person
// decides, stored record, tracing and evals). Boxes sit at fixed places in an SVG that scales
// with the column; on a narrow screen the drawing keeps a readable minimum width and scrolls
// sideways. Every word comes from the block in portfolioData.

import { BOX_HEIGHT, routeEdge } from './systemDiagramRoute';

/**
 * `size` is `[width, height]`; `zones` are `{ x, y, w, h, label }` dotted frames; `nodes` are
 * `{ id, kind, x, y, w, title, sub? }` where kind is system, model, code, key, person, store or
 * obs and `sub` is up to two lines split by `|`; `edges` are `{ from?, to?, label?, points?,
 * dashed? }`, where `points` overrides the straight route between two boxes in one row or column.
 */
export default function CaseStudySystemDiagram({ block }) {
  const [width, height] = block.size;
  const byId = Object.fromEntries(block.nodes.map((node) => [node.id, node]));
  const markerId = `sd-head-${block.id}`;
  return (
    <figure className="sd flex flex-col gap-3">
      <ul className="sd-legend">
        {block.legend.map((item) => (
          <li key={item.kind}>
            <i aria-hidden="true" className={`sd-swatch sd-swatch-${item.kind}`} />
            {item.label}
          </li>
        ))}
      </ul>
      <div className="sd-scroll">
        <svg viewBox={`0 0 ${width} ${height}`} className="sd-svg" role="img" aria-label={`${block.label}. ${block.caption}`}>
          <defs>
            <marker id={markerId} viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
              <path d="M0 0L10 5L0 10z" className="sd-head" />
            </marker>
          </defs>
          {(block.zones ?? []).map((zone) => (
            <g key={zone.label}>
              <rect x={zone.x} y={zone.y} width={zone.w} height={zone.h} rx="14" className="sd-zone" />
              <text x={zone.x + 14} y={zone.y + zone.h - 10} className="sd-zone-label">
                {zone.label}
              </text>
            </g>
          ))}
          {block.edges.map((edge, index) => (
            <Edge key={index} edge={edge} byId={byId} markerId={markerId} />
          ))}
          {block.nodes.map((node) => (
            <Node key={node.id} node={node} />
          ))}
        </svg>
      </div>
      <figcaption className="text-sm text-muted">{block.caption}</figcaption>
    </figure>
  );
}

function Edge({ edge, byId, markerId }) {
  const points = routeEdge(edge, byId);
  let label = null;
  if (edge.label) {
    let longest = 0;
    let at = 0;
    for (let i = 0; i < points.length - 1; i += 1) {
      const length = Math.hypot(points[i + 1][0] - points[i][0], points[i + 1][1] - points[i][1]);
      if (length > longest) {
        longest = length;
        at = i;
      }
    }
    const [a, b] = [points[at], points[at + 1]];
    label =
      a[1] === b[1] ? (
        <text x={(a[0] + b[0]) / 2} y={a[1] - 7} textAnchor="middle" className="sd-edge-label">
          {edge.label}
        </text>
      ) : (
        <text x={a[0] + 7} y={(a[1] + b[1]) / 2 + 4} className="sd-edge-label">
          {edge.label}
        </text>
      );
  }
  return (
    <g>
      <polyline
        points={points.map((point) => point.join(',')).join(' ')}
        className={`sd-edge${edge.dashed ? ' sd-dashed' : ''}`}
        markerEnd={`url(#${markerId})`}
      />
      {label}
    </g>
  );
}

function Node({ node }) {
  const lines = node.sub ? node.sub.split('|') : [];
  const titleY = lines.length === 0 ? node.y + BOX_HEIGHT / 2 + 5 : lines.length === 1 ? node.y + BOX_HEIGHT / 2 - 4 : node.y + 25;
  const cx = node.x + node.w / 2;
  return (
    <g className={`sd-node sd-${node.kind}`} data-kind={node.kind}>
      <rect x={node.x} y={node.y} width={node.w} height={BOX_HEIGHT} rx="10" className="sd-box" />
      {node.kind === 'key' && <rect x={node.x + 4} y={node.y + 4} width={node.w - 8} height={BOX_HEIGHT - 8} rx="7" className="sd-key-ring" />}
      {node.kind === 'store' && <path d={`M${node.x + 1} ${node.y + 10}H${node.x + node.w - 1}`} className="sd-store-lid" />}
      <text x={cx} y={titleY} textAnchor="middle" className="sd-title">
        {node.title}
      </text>
      {lines.map((line, index) => (
        <text key={line} x={cx} y={titleY + 18 + index * 15} textAnchor="middle" className="sd-sub">
          {line}
        </text>
      ))}
    </g>
  );
}
