import type { Stroke } from '../game/types';

export const PAPER_COLOR = '#fff8ea';

/** Renders strokes onto a canvas, scaling normalised coordinates to its pixel size. */
export function renderStrokes(canvas: HTMLCanvasElement, strokes: Stroke[]) {
  const ctx = canvas.getContext('2d')!;
  const side = canvas.width;
  ctx.fillStyle = PAPER_COLOR;
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  for (const s of strokes) drawStroke(ctx, s, side, 0);
}

function drawStroke(ctx: CanvasRenderingContext2D, s: Stroke, side: number, fromPoint: number) {
  const p = s.points;
  ctx.strokeStyle = s.color;
  ctx.fillStyle = s.color;
  ctx.lineWidth = s.size * side;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  if (p.length === 2) {
    ctx.beginPath();
    ctx.arc(p[0] * side, p[1] * side, (s.size * side) / 2, 0, Math.PI * 2);
    ctx.fill();
    return;
  }
  const start = Math.max(0, fromPoint - 2);
  ctx.beginPath();
  ctx.moveTo(p[start] * side, p[start + 1] * side);
  for (let i = start + 2; i < p.length; i += 2) ctx.lineTo(p[i] * side, p[i + 1] * side);
  ctx.stroke();
}

/** A static, read-only canvas showing a finished drawing. */
export function drawingView(strokes: Stroke[], className = 'drawing-view'): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.className = className;
  const paint = () => {
    const side = Math.round(canvas.clientWidth * (window.devicePixelRatio || 1)) || 600;
    if (canvas.width !== side) {
      canvas.width = side;
      canvas.height = side;
    }
    renderStrokes(canvas, strokes);
  };
  const ro = new ResizeObserver(paint);
  ro.observe(canvas);
  return canvas;
}

type Action = { kind: 'stroke' } | { kind: 'clear'; previous: Stroke[] };

/** Interactive drawing surface. Keeps strokes as vectors so a drawing can later travel over the network. */
export class DrawingPad {
  readonly canvas: HTMLCanvasElement;
  strokes: Stroke[] = [];
  color = '#1d1033';
  size = 0.018;
  erasing = false;
  onChange: () => void = () => {};

  private actions: Action[] = [];
  private current: Stroke | null = null;
  private ro: ResizeObserver;

  constructor() {
    this.canvas = document.createElement('canvas');
    this.canvas.className = 'drawing-pad';
    this.canvas.addEventListener('pointerdown', this.down);
    this.canvas.addEventListener('pointermove', this.move);
    this.canvas.addEventListener('pointerup', this.up);
    this.canvas.addEventListener('pointercancel', this.up);
    this.canvas.addEventListener('contextmenu', (e) => e.preventDefault());
    this.ro = new ResizeObserver(() => this.resize());
    this.ro.observe(this.canvas);
  }

  destroy() {
    this.ro.disconnect();
  }

  get isEmpty() {
    return this.strokes.length === 0;
  }

  undo() {
    const last = this.actions.pop();
    if (!last) return;
    if (last.kind === 'stroke') this.strokes.pop();
    else this.strokes = last.previous;
    this.redraw();
    this.onChange();
  }

  clear() {
    if (this.strokes.length === 0) return;
    this.actions.push({ kind: 'clear', previous: this.strokes });
    this.strokes = [];
    this.redraw();
    this.onChange();
  }

  get canUndo() {
    return this.actions.length > 0;
  }

  private resize() {
    const side = Math.round(this.canvas.clientWidth * (window.devicePixelRatio || 1));
    if (side > 0 && this.canvas.width !== side) {
      this.canvas.width = side;
      this.canvas.height = side;
      this.redraw();
    }
  }

  private redraw() {
    renderStrokes(this.canvas, this.strokes);
  }

  private point(e: PointerEvent): [number, number] {
    const r = this.canvas.getBoundingClientRect();
    const x = Math.min(1, Math.max(0, (e.clientX - r.left) / r.width));
    const y = Math.min(1, Math.max(0, (e.clientY - r.top) / r.height));
    return [Math.round(x * 10000) / 10000, Math.round(y * 10000) / 10000];
  }

  private down = (e: PointerEvent) => {
    if (e.button > 0 || this.current) return;
    e.preventDefault();
    this.canvas.setPointerCapture(e.pointerId);
    const [x, y] = this.point(e);
    this.current = {
      color: this.erasing ? PAPER_COLOR : this.color,
      size: this.erasing ? Math.max(this.size * 2.5, 0.04) : this.size,
      points: [x, y],
    };
    this.strokes.push(this.current);
    this.actions.push({ kind: 'stroke' });
    drawStroke(this.canvas.getContext('2d')!, this.current, this.canvas.width, 0);
  };

  private move = (e: PointerEvent) => {
    if (!this.current) return;
    const events = typeof e.getCoalescedEvents === 'function' ? e.getCoalescedEvents() : [e];
    const from = this.current.points.length;
    for (const ev of events.length ? events : [e]) {
      const [x, y] = this.point(ev);
      const p = this.current.points;
      const dx = x - p[p.length - 2];
      const dy = y - p[p.length - 1];
      if (dx * dx + dy * dy < 0.000004) continue; // skip sub-pixel jitter
      p.push(x, y);
    }
    if (this.current.points.length > from) {
      drawStroke(this.canvas.getContext('2d')!, this.current, this.canvas.width, from);
    }
  };

  private up = () => {
    if (!this.current) return;
    this.current = null;
    this.onChange();
  };
}
