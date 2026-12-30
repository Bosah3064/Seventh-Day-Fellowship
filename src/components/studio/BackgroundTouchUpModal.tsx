import { useCallback, useEffect, useRef, useState } from 'react';
import type * as React from 'react';
import {
  Check,
  Eraser,
  Paintbrush,
  RotateCcw,
  Undo2,
  Wand2,
  X,
} from 'lucide-react';

type BrushTool = 'erase' | 'restore' | 'magic-erase';

interface BackgroundTouchUpModalProps {
  imageUrl: string;
  originalUrl?: string | null;
  onApply: (dataUrl: string) => void;
  onClose: () => void;
}

const MAX_EDIT_DIM = 1280;

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    if (!src.startsWith('data:') && !src.startsWith('blob:') && !src.startsWith('/')) {
      img.crossOrigin = 'anonymous';
    }
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Unable to load image for touch-up.'));
    img.src = src;
  });
}

function colorDist(
  r1: number,
  g1: number,
  b1: number,
  r2: number,
  g2: number,
  b2: number
): number {
  const dr = r1 - r2;
  const dg = g1 - g2;
  const db = b1 - b2;
  return Math.sqrt(dr * dr * 0.3 + dg * dg * 0.59 + db * db * 0.11);
}

export const BackgroundTouchUpModal: React.FC<BackgroundTouchUpModalProps> = ({
  imageUrl,
  originalUrl,
  onApply,
  onClose,
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const origCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const historyRef = useRef<ImageData[]>([]);
  const drawingRef = useRef(false);
  const lastPtRef = useRef<{ x: number; y: number } | null>(null);

  const [tool, setTool] = useState<BrushTool>('erase');
  const [brushSize, setBrushSize] = useState(44);
  const [magicTolerance, setMagicTolerance] = useState(32);
  const [softness, setSoftness] = useState(0.35);
  const [canUndo, setCanUndo] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [dims, setDims] = useState<{ w: number; h: number }>({ w: 600, h: 600 });

  const pushHistory = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) return;
    const snap = ctx.getImageData(0, 0, canvas.width, canvas.height);
    historyRef.current.push(snap);
    if (historyRef.current.length > 18) {
      historyRef.current.shift();
    }
    setCanUndo(historyRef.current.length > 0);
  }, []);

  const loadIntoCanvas = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const currentImg = await loadImage(imageUrl);
      const srcW = currentImg.naturalWidth || currentImg.width || 600;
      const srcH = currentImg.naturalHeight || currentImg.height || 600;
      const scale = Math.min(1, MAX_EDIT_DIM / Math.max(srcW, srcH));
      const w = Math.max(1, Math.round(srcW * scale));
      const h = Math.max(1, Math.round(srcH * scale));

      const canvas = canvasRef.current;
      if (!canvas) return;
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext('2d', { willReadFrequently: true });
      if (!ctx) throw new Error('Canvas unavailable.');
      ctx.clearRect(0, 0, w, h);
      ctx.drawImage(currentImg, 0, 0, w, h);

      // Prepare original image canvas for the Restore Brush
      const origCanvas = document.createElement('canvas');
      origCanvas.width = w;
      origCanvas.height = h;
      const oCtx = origCanvas.getContext('2d', { willReadFrequently: true });
      if (oCtx) {
        const restoreSrc = originalUrl || imageUrl;
        try {
          const origImg = await loadImage(restoreSrc);
          oCtx.drawImage(origImg, 0, 0, w, h);
        } catch {
          oCtx.drawImage(currentImg, 0, 0, w, h);
        }
      }
      origCanvasRef.current = origCanvas;
      historyRef.current = [];
      setCanUndo(false);
      setDims({ w, h });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to open touch-up editor.');
    } finally {
      setLoading(false);
    }
  }, [imageUrl, originalUrl]);

  useEffect(() => {
    void loadIntoCanvas();
  }, [loadIntoCanvas]);

  const getCanvasPoint = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return null;
    const rect = canvas.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return null;
    return {
      x: ((e.clientX - rect.left) / rect.width) * canvas.width,
      y: ((e.clientY - rect.top) / rect.height) * canvas.height,
    };
  };

  const applyMagicEraseAt = (px: number, py: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) return;

    const w = canvas.width;
    const h = canvas.height;
    const sx = Math.max(0, Math.min(w - 1, Math.floor(px)));
    const sy = Math.max(0, Math.min(h - 1, Math.floor(py)));

    const imgData = ctx.getImageData(0, 0, w, h);
    const data = imgData.data;
    const seedIdx = (sy * w + sx) * 4;
    if (data[seedIdx + 3] < 10) return;

    pushHistory();

    const sr = data[seedIdx];
    const sg = data[seedIdx + 1];
    const sb = data[seedIdx + 2];

    const total = w * h;
    const visited = new Uint8Array(total);
    const queue = new Int32Array(total);
    let head = 0;
    let tail = 0;
    const start = sy * w + sx;
    visited[start] = 1;
    queue[tail++] = start;

    const tol = Math.max(6, Math.min(110, magicTolerance));
    const softBand = tol * 0.35;
    const dirs = [
      [-1, 0],
      [1, 0],
      [0, -1],
      [0, 1],
    ];

    while (head < tail) {
      const cur = queue[head++];
      const cx = cur % w;
      const cy = (cur - cx) / w;
      const p = cur * 4;

      const d = colorDist(data[p], data[p + 1], data[p + 2], sr, sg, sb);
      if (d <= tol) {
        data[p + 3] = 0;
      } else {
        const fade = Math.max(0, Math.min(1, (d - tol) / Math.max(1, softBand)));
        data[p + 3] = Math.round(data[p + 3] * fade);
        continue;
      }

      for (let i = 0; i < 4; i++) {
        const nx = cx + dirs[i][0];
        const ny = cy + dirs[i][1];
        if (nx < 0 || nx >= w || ny < 0 || ny >= h) continue;
        const nIdx = ny * w + nx;
        if (visited[nIdx]) continue;
        const np = nIdx * 4;
        if (data[np + 3] < 8) {
          visited[nIdx] = 1;
          continue;
        }
        const nd = colorDist(data[np], data[np + 1], data[np + 2], sr, sg, sb);
        if (nd <= tol + softBand) {
          visited[nIdx] = 1;
          queue[tail++] = nIdx;
        }
      }
    }

    ctx.putImageData(imgData, 0, 0);
  };

  const paintStroke = (
    from: { x: number; y: number },
    to: { x: number; y: number }
  ) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) return;

    const dx = to.x - from.x;
    const dy = to.y - from.y;
    const dist = Math.hypot(dx, dy);
    const step = Math.max(2, brushSize * 0.18);
    const count = Math.max(1, Math.ceil(dist / step));
    const r = brushSize * 0.5;
    const innerR = r * Math.max(0.05, 1 - softness);

    if (tool === 'erase') {
      ctx.save();
      ctx.globalCompositeOperation = 'destination-out';
      for (let i = 0; i <= count; i++) {
        const t = i / count;
        const x = from.x + dx * t;
        const y = from.y + dy * t;
        const grad = ctx.createRadialGradient(x, y, innerR, x, y, r);
        grad.addColorStop(0, 'rgba(0,0,0,1)');
        grad.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
      return;
    }

    if (tool === 'restore' && origCanvasRef.current) {
      const stamp = document.createElement('canvas');
      stamp.width = Math.max(2, Math.ceil(brushSize + 4));
      stamp.height = Math.max(2, Math.ceil(brushSize + 4));
      const sCtx = stamp.getContext('2d');
      if (!sCtx) return;
      const cx = stamp.width * 0.5;
      const cy = stamp.height * 0.5;

      for (let i = 0; i <= count; i++) {
        const t = i / count;
        const x = from.x + dx * t;
        const y = from.y + dy * t;
        sCtx.clearRect(0, 0, stamp.width, stamp.height);
        sCtx.globalCompositeOperation = 'source-over';
        sCtx.drawImage(
          origCanvasRef.current,
          x - cx,
          y - cy,
          stamp.width,
          stamp.height,
          0,
          0,
          stamp.width,
          stamp.height
        );
        sCtx.globalCompositeOperation = 'destination-in';
        const grad = sCtx.createRadialGradient(cx, cy, innerR, cx, cy, r);
        grad.addColorStop(0, 'rgba(0,0,0,1)');
        grad.addColorStop(1, 'rgba(0,0,0,0)');
        sCtx.fillStyle = grad;
        sCtx.beginPath();
        sCtx.arc(cx, cy, r, 0, Math.PI * 2);
        sCtx.fill();

        ctx.drawImage(stamp, x - cx, y - cy);
      }
    }
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const pt = getCanvasPoint(e);
    if (!pt || loading) return;
    if (tool === 'magic-erase') {
      applyMagicEraseAt(pt.x, pt.y);
      return;
    }
    e.currentTarget.setPointerCapture(e.pointerId);
    pushHistory();
    drawingRef.current = true;
    lastPtRef.current = pt;
    paintStroke(pt, pt);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!drawingRef.current || !lastPtRef.current || tool === 'magic-erase') return;
    const pt = getCanvasPoint(e);
    if (!pt) return;
    paintStroke(lastPtRef.current, pt);
    lastPtRef.current = pt;
  };

  const handlePointerUp = () => {
    drawingRef.current = false;
    lastPtRef.current = null;
  };

  const handleUndo = () => {
    const canvas = canvasRef.current;
    if (!canvas || historyRef.current.length === 0) return;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) return;
    const prev = historyRef.current.pop();
    if (prev) ctx.putImageData(prev, 0, 0);
    setCanUndo(historyRef.current.length > 0);
  };

  const handleResetToOriginal = () => {
    const canvas = canvasRef.current;
    const orig = origCanvasRef.current;
    if (!canvas || !orig) return;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) return;
    pushHistory();
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(orig, 0, 0);
  };

  const handleApply = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    onApply(canvas.toDataURL('image/png'));
    onClose();
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-[#06133D]/80 p-3 backdrop-blur-xs sm:p-5">
      <div className="flex max-h-[94vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-[#C5CEDB] bg-white shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between gap-3 border-b border-[#C5CEDB] bg-[#071B57] px-4 py-3 text-white">
          <div>
            <h3 className="text-sm font-extrabold">
              Touch Up Cutout — Erase Leftover Sides or Restore Parts
            </h3>
            <p className="text-[11px] text-[#DCE7F9]">
              Paint away missed walls/corners with <strong>Erase</strong>, click a wall with <strong>Magic Click</strong>, or paint back cut parts with <strong>Restore</strong>.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-white/80 hover:bg-white/10 hover:text-white"
            aria-label="Close touch up editor"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Toolbar */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#C5CEDB] bg-[#F8FAFF] px-4 py-2.5">
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => setTool('erase')}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-bold transition ${
                tool === 'erase'
                  ? 'border-[#0754C8] bg-[#0754C8] text-white'
                  : 'border-[#C5CEDB] bg-white text-[#071B57] hover:bg-[#EAF3FF]'
              }`}
            >
              <Eraser className="h-3.5 w-3.5" />
              <span>Erase Brush</span>
            </button>
            <button
              type="button"
              onClick={() => setTool('magic-erase')}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-bold transition ${
                tool === 'magic-erase'
                  ? 'border-[#0754C8] bg-[#0754C8] text-white'
                  : 'border-[#C5CEDB] bg-white text-[#071B57] hover:bg-[#EAF3FF]'
              }`}
            >
              <Wand2 className="h-3.5 w-3.5" />
              <span>Magic Click Erase</span>
            </button>
            <button
              type="button"
              onClick={() => setTool('restore')}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-bold transition ${
                tool === 'restore'
                  ? 'border-emerald-600 bg-emerald-600 text-white'
                  : 'border-[#C5CEDB] bg-white text-[#071B57] hover:bg-emerald-50'
              }`}
            >
              <Paintbrush className="h-3.5 w-3.5" />
              <span>Restore Brush</span>
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-3 text-[11px] font-bold text-[#071B57]">
            {tool === 'magic-erase' ? (
              <label className="inline-flex items-center gap-2">
                <span>Tolerance ({magicTolerance})</span>
                <input
                  type="range"
                  min={8}
                  max={95}
                  value={magicTolerance}
                  onChange={(e) => setMagicTolerance(Number(e.target.value))}
                  className="w-24 accent-[#0754C8]"
                />
              </label>
            ) : (
              <>
                <label className="inline-flex items-center gap-2">
                  <span>Size ({brushSize}px)</span>
                  <input
                    type="range"
                    min={8}
                    max={160}
                    value={brushSize}
                    onChange={(e) => setBrushSize(Number(e.target.value))}
                    className="w-24 accent-[#0754C8]"
                  />
                </label>
                <label className="inline-flex items-center gap-2">
                  <span>Soft ({Math.round(softness * 100)}%)</span>
                  <input
                    type="range"
                    min={0}
                    max={0.9}
                    step={0.05}
                    value={softness}
                    onChange={(e) => setSoftness(Number(e.target.value))}
                    className="w-20 accent-[#0754C8]"
                  />
                </label>
              </>
            )}

            <button
              type="button"
              disabled={!canUndo}
              onClick={handleUndo}
              className="inline-flex items-center gap-1 rounded-lg border border-[#C5CEDB] bg-white px-2.5 py-1.5 text-xs font-bold text-[#071B57] disabled:opacity-40"
              title="Undo last stroke"
            >
              <Undo2 className="h-3.5 w-3.5" />
              <span>Undo</span>
            </button>
            <button
              type="button"
              onClick={handleResetToOriginal}
              className="inline-flex items-center gap-1 rounded-lg border border-[#C5CEDB] bg-white px-2.5 py-1.5 text-xs font-bold text-[#071B57] hover:bg-slate-50"
              title="Reset back to original photo"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Full Original</span>
            </button>
          </div>
        </div>

        {/* Canvas Preview on Checkerboard */}
        <div className="relative flex min-h-[320px] flex-1 items-center justify-center overflow-auto bg-[#0F172A]/5 p-4">
          {loading && (
            <p className="text-sm font-bold text-[#071B57]">Loading photo editor...</p>
          )}
          {error && (
            <p className="rounded-xl bg-rose-50 px-4 py-2 text-xs font-bold text-rose-700">
              {error}
            </p>
          )}
          <div
            className={`relative rounded-xl border-2 border-[#C5CEDB] shadow-xl ${
              loading ? 'hidden' : 'inline-block'
            }`}
            style={{
              backgroundImage:
                'linear-gradient(45deg, #cbd5e1 25%, transparent 25%), linear-gradient(-45deg, #cbd5e1 25%, transparent 25%), linear-gradient(45deg, transparent 75%, #cbd5e1 75%), linear-gradient(-45deg, transparent 75%, #cbd5e1 75%)',
              backgroundSize: '20px 20px',
              backgroundPosition: '0 0, 0 10px, 10px -10px, -10px 0',
              backgroundColor: '#f8fafc',
            }}
          >
            <canvas
              ref={canvasRef}
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onPointerCancel={handlePointerUp}
              className="block max-h-[60vh] max-w-full cursor-crosshair rounded-lg touch-none"
              style={{
                width: 'auto',
                height: 'auto',
                aspectRatio: `${dims.w} / ${dims.h}`,
              }}
            />
          </div>
        </div>

        {/* Footer */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#C5CEDB] bg-white px-4 py-3">
          <span className="text-[11px] font-semibold text-slate-600">
            Tip: Checkerboard squares = transparent background. Use <strong>Restore Brush</strong> if the AI trimmed any sleeve, ear, or hand!
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-[#C5CEDB] bg-white px-4 py-2 text-xs font-bold text-[#071B57] hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="button"
              disabled={loading || Boolean(error)}
              onClick={handleApply}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#0754C8] px-4 py-2 text-xs font-extrabold text-white shadow hover:bg-[#071B57] disabled:opacity-50"
            >
              <Check className="h-4 w-4" />
              <span>Save Clean Cutout</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
