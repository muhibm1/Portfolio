// Tests the case-study `system` block: the legend, one box per node with its kind, labelled
// arrows on straight and given routes, the caption, and a clear error for an edge to a missing box.
import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import CaseStudySystemDiagram from './CaseStudySystemDiagram';
import { routeEdge } from './systemDiagramRoute';

const block = {
  type: 'system',
  id: 'stub',
  label: 'Stub system design',
  caption: 'A request goes in and a person approves it.',
  legend: [
    { kind: 'system', label: 'Customer system or user' },
    { kind: 'person', label: 'Person decides' },
  ],
  size: [400, 300],
  zones: [{ x: 0, y: 0, w: 400, h: 140, label: 'Graph' }],
  nodes: [
    { id: 'in', kind: 'system', x: 10, y: 20, w: 100, title: 'Caller', sub: 'any app|or team' },
    { id: 'ok', kind: 'person', x: 200, y: 20, w: 100, title: 'Person approves' },
    { id: 'log', kind: 'store', x: 200, y: 180, w: 100, title: 'Audit log', sub: 'append only' },
  ],
  edges: [
    { from: 'in', to: 'ok', label: 'request' },
    { from: 'ok', to: 'log', label: 'records' },
    { points: [[60, 92], [60, 200], [200, 200]], label: 'escalate', dashed: true },
  ],
};

describe('CaseStudySystemDiagram (system block)', () => {
  it('shows the legend, every box title and sub line, the zone and the caption', () => {
    render(<CaseStudySystemDiagram block={block} />);

    expect(screen.getByText('Customer system or user')).toBeInTheDocument();
    expect(screen.getByText('Person approves')).toBeInTheDocument();
    expect(screen.getByText('any app')).toBeInTheDocument();
    expect(screen.getByText('or team')).toBeInTheDocument();
    expect(screen.getByText('Graph')).toBeInTheDocument();
    expect(screen.getByText(block.caption)).toBeInTheDocument();
  });

  it('marks each box with its kind and names the drawing for screen readers', () => {
    const { container } = render(<CaseStudySystemDiagram block={block} />);

    const kinds = [...container.querySelectorAll('[data-kind]')].map((node) => node.dataset.kind);
    expect(kinds).toEqual(['system', 'person', 'store']);
    expect(screen.getByRole('img', { name: `${block.label}. ${block.caption}` })).toBeInTheDocument();
  });

  it('draws one labelled arrow per edge, dashed where asked', () => {
    const { container } = render(<CaseStudySystemDiagram block={block} />);

    expect(container.querySelectorAll('polyline')).toHaveLength(3);
    expect(container.querySelectorAll('polyline.sd-dashed')).toHaveLength(1);
    for (const label of ['request', 'records', 'escalate']) expect(screen.getByText(label)).toBeInTheDocument();
  });

  it('routes side to side within a row and bottom to top within a column', () => {
    const byId = Object.fromEntries(block.nodes.map((node) => [node.id, node]));

    expect(routeEdge({ from: 'in', to: 'ok' }, byId)).toEqual([[110, 56], [200, 56]]);
    expect(routeEdge({ from: 'ok', to: 'in' }, byId)).toEqual([[200, 56], [110, 56]]);
    expect(routeEdge({ from: 'ok', to: 'log' }, byId)).toEqual([[250, 92], [250, 180]]);
  });

  it('throws a readable error when an edge names a box that does not exist', () => {
    const byId = Object.fromEntries(block.nodes.map((node) => [node.id, node]));

    expect(() => routeEdge({ from: 'in', to: 'nowhere' }, byId)).toThrow('names a box that does not exist');
  });
});
