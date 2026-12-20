import { forwardRef, useEffect, useImperativeHandle, useRef } from 'react';

export type DrawTool = 'select' | 'pen' | 'pencil' | 'highlighter' | 'eraser';

interface StrokePoint {
  x: number;
  y: number;
}

interface DrawStroke {
  tool: DrawTool;
  color: string;
  width: number;
  points: StrokePoint[];
}

export interface DrawCanvasHandle {
  convertInkToShape: () => void;
  replayInk: () => void;
  clearInk: () => void;
}

interface DrawCanvasOverlayProps {
  docId: string;
  active: boolean;
  tool: DrawTool;
  color: string;
  width: number;
  rulerOn: boolean;
  onNotify?: (msg: string) => void;
}

const storageKey = (docId: string) => `word.ink.${docId}`;

export const DrawCanvasOverlay = forwardRef<DrawCanvasHandle, DrawCanvasOverlayProps>(
  function DrawCanvasOverlay({ docId, active, tool, color, width, rulerOn, onNotify }, ref) {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const strokesRef = useRef<DrawStroke[]>([]);
    const currentStrokeRef = useRef<DrawStroke | null>(null);
    const isDrawingRef = useRef(false);

    const redraw = (subset?: DrawStroke[]) => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      const list = subset ?? strokesRef.current;
      for (const s of list) {
        if (s.points.length < 2) continue;
        ctx.save();
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        if (s.tool === 'eraser') {
          ctx.globalCompositeOperation = 'destination-out';
          ctx.strokeStyle = 'rgba(0,0,0,1)';
          ctx.lineWidth = Math.max(12, s.width * 3);
        } else if (s.tool === 'highlighter') {
          ctx.globalAlpha = 0.35;
          ctx.strokeStyle = s.color;
          ctx.lineWidth = Math.max(12, s.width * 3);
        } else if (s.tool === 'pencil') {
          ctx.globalAlpha = 0.72;
          ctx.strokeStyle = s.color;
          ctx.lineWidth = Math.max(1, s.width * 0.7);
        } else {
          ctx.globalAlpha = 1;
          ctx.strokeStyle = s.color;
          ctx.lineWidth = s.width;
        }

        ctx.beginPath();
        ctx.moveTo(s.points[0].x, s.points[0].y);
        for (let i = 1; i < s.points.length; i++) {
          ctx.lineTo(s.points[i].x, s.points[i].y);
        }
        ctx.stroke();
        ctx.restore();
      }
    };

    const persist = () => {
      try {
        window.localStorage.setItem(storageKey(docId), JSON.stringify(strokesRef.current.slice(-200)));
      } catch {
        // ignore quota errors
      }
    };

    // Load strokes when doc changes
    useEffect(() => {
      try {
        const raw = window.localStorage.getItem(storageKey(docId));
        strokesRef.current = raw ? (JSON.parse(raw) as DrawStroke[]) : [];
      } catch {
        strokesRef.current = [];
      }
      redraw();
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [docId]);

    // Keep canvas pixel dimensions matched to container
    useEffect(() => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const syncSize = () => {
        const parent = canvas.parentElement;
        if (!parent) return;
        const w = parent.offsetWidth;
        const h = parent.offsetHeight;
        if (canvas.width !== w || canvas.height !== h) {
          canvas.width = w;
          canvas.height = h;
          redraw();
        }
      };
      syncSize();
      const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(syncSize) : null;
      if (ro && canvas.parentElement) ro.observe(canvas.parentElement);
      return () => ro?.disconnect();
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    useImperativeHandle(ref, () => ({
      convertInkToShape() {
        const list = strokesRef.current;
        if (list.length === 0) {
          onNotify?.('Draw a stroke first to convert into a shape');
          return;
        }
        const last = list[list.length - 1];
        if (last.points.length < 4 || last.tool === 'eraser') return;
        let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
        for (const p of last.points) {
          if (p.x < minX) minX = p.x;
          if (p.x > maxX) maxX = p.x;
          if (p.y < minY) minY = p.y;
          if (p.y > maxY) maxY = p.y;
        }
        const first = last.points[0];
        const end = last.points[last.points.length - 1];
        const distStartEnd = Math.hypot(end.x - first.x, end.y - first.y);
        const diag = Math.hypot(maxX - minX, maxY - minY);

        if (distStartEnd < Math.max(28, diag * 0.22)) {
          // Closed loop -> snap to crisp rectangle
          last.points = [
            { x: minX, y: minY },
            { x: maxX, y: minY },
            { x: maxX, y: maxY },
            { x: minX, y: maxY },
            { x: minX, y: minY },
          ];
          onNotify?.('Snapped ink stroke to rectangle');
        } else {
          // Open stroke -> snap to crisp straight line
          last.points = [first, end];
          onNotify?.('Snapped ink stroke to straight line');
        }
        redraw();
        persist();
      },
      replayInk() {
        const all = [...strokesRef.current];
        if (all.length === 0) {
          onNotify?.('No ink strokes to replay');
          return;
        }
        let i = 0;
        const step = () => {
          i++;
          redraw(all.slice(0, i));
          if (i < all.length) {
            window.setTimeout(step, 260);
          }
        };
        redraw([]);
        window.setTimeout(step, 160);
      },
      clearInk() {
        strokesRef.current = [];
        redraw();
        persist();
        onNotify?.('Cleared all ink annotations');
      },
    }));

    const getPoint = (e: React.PointerEvent<HTMLCanvasElement>): StrokePoint => {
      const canvas = canvasRef.current!;
      const rect = canvas.getBoundingClientRect();
      return {
        x: ((e.clientX - rect.left) / rect.width) * canvas.width,
        y: ((e.clientY - rect.top) / rect.height) * canvas.height,
      };
    };

    const canDraw = active && tool !== 'select';

    return (
      <>
        <canvas
          ref={canvasRef}
          onPointerDown={(e) => {
            if (!canDraw) return;
            e.currentTarget.setPointerCapture(e.pointerId);
            isDrawingRef.current = true;
            const pt = getPoint(e);
            currentStrokeRef.current = { tool, color, width, points: [pt] };
          }}
          onPointerMove={(e) => {
            if (!isDrawingRef.current || !currentStrokeRef.current) return;
            const pt = getPoint(e);
            if (rulerOn && currentStrokeRef.current.points.length >= 1) {
              // Snap along horizontal straightedge when ruler is shown
              pt.y = currentStrokeRef.current.points[0].y;
            }
            currentStrokeRef.current.points.push(pt);
            redraw([...strokesRef.current, currentStrokeRef.current]);
          }}
          onPointerUp={() => {
            if (!isDrawingRef.current || !currentStrokeRef.current) return;
            isDrawingRef.current = false;
            strokesRef.current.push(currentStrokeRef.current);
            currentStrokeRef.current = null;
            persist();
          }}
          onPointerCancel={() => {
            isDrawingRef.current = false;
            currentStrokeRef.current = null;
          }}
          className={`no-print absolute inset-0 w-full h-full z-20 ${
            canDraw ? 'pointer-events-auto cursor-crosshair touch-none' : 'pointer-events-none'
          }`}
        />

        {active && rulerOn && (
          <div
            aria-hidden="true"
            className="no-print pointer-events-none absolute top-[260px] left-6 right-6 h-10 z-20 rounded border border-[#1565C0]/60 bg-[#EAF3FC]/70 backdrop-blur-[1px] flex items-end justify-between px-4 pb-0.5 text-[9px] font-mono text-[#0D3B66]"
          >
            {Array.from({ length: 13 }).map((_, idx) => (
              <div key={idx} className="flex flex-col items-center">
                <span>{idx}</span>
                <span className="w-px h-2 bg-[#1565C0]/70" />
              </div>
            ))}
          </div>
        )}
      </>
    );
  },
);
