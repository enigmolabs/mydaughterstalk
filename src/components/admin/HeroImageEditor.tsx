import { useState, useRef, useEffect } from "react";

const ASPECTS: Record<string, number> = { "4:5": 0.8, "1:1": 1, "16:10": 1.6, "Free": 1 };

type DragState = { mode: "move" | "resize" | null; handle?: string; startX: number; startY: number; startCx: number; startCy: number; startW: number; startH: number; rect: DOMRect } | null;

export function HeroImageEditor({ src, onApply, onClose }: { src: string; onApply: (url: string) => void; onClose: () => void }) {
  const [rotation, setRotation] = useState(0);
  const [tilt, setTilt] = useState(0);
  const [zoom, setZoom] = useState(1);
  const [aspect, setAspect] = useState("Free");
  const [cx, setCx] = useState(50);
  const [cy, setCy] = useState(50);
  const [cropW, setCropW] = useState(100);
  const [cropH, setCropH] = useState(100);
  const stageRef = useRef<HTMLDivElement>(null);
  const drag = useRef<DragState>(null);

  const ratio = ASPECTS[aspect];

  useEffect(() => {
    function onMove(e: PointerEvent) {
      const d = drag.current;
      if (!d || !d.mode) return;
      const dx = ((e.clientX - d.startX) / d.rect.width) * 100;
      const dy = ((e.clientY - d.startY) / d.rect.height) * 100;
      if (d.mode === "move") {
        setCx(Math.max(d.startW/2, Math.min(100 - d.startW/2, d.startCx + dx)));
        setCy(Math.max(d.startH/2, Math.min(100 - d.startH/2, d.startCy + dy)));
      } else if (d.mode === "resize" && d.handle) {
        const h = d.handle;
        let newW = d.startW;
        let newH = d.startH;
        let newCx = d.startCx;
        let newCy = d.startCy;
        if (h.includes("e")) newW = Math.max(12, d.startW + dx);
        if (h.includes("w")) { newW = Math.max(12, d.startW - dx); newCx = d.startCx + dx / 2; }
        if (h.includes("s")) newH = Math.max(12, d.startH + dy);
        if (h.includes("n")) { newH = Math.max(12, d.startH - dy); newCy = d.startCy + dy / 2; }
        if (aspect !== "Free") {
          if (h.includes("e") || h.includes("w")) newH = newW / ratio;
          else newW = newH * ratio;
        }
        newCx = Math.max(newW/2, Math.min(100 - newW/2, newCx));
        newCy = Math.max(newH/2, Math.min(100 - newH/2, newCy));
        setCropW(newW); setCropH(newH); setCx(newCx); setCy(newCy);
      }
    }
    function onUp() { drag.current = null; }
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
    return () => { window.removeEventListener("pointermove", onMove); window.removeEventListener("pointerup", onUp); };
  }, [aspect, ratio]);

  function startMove(e: React.PointerEvent) {
    e.stopPropagation(); e.preventDefault();
    const rect = stageRef.current?.getBoundingClientRect();
    if (!rect) return;
    drag.current = { mode: "move", startX: e.clientX, startY: e.clientY, startCx: cx, startCy: cy, startW: cropW, startH: cropH, rect };
  }

  function startResize(e: React.PointerEvent, handle: string) {
    e.stopPropagation(); e.preventDefault();
    const rect = stageRef.current?.getBoundingClientRect();
    if (!rect) return;
    drag.current = { mode: "resize", handle, startX: e.clientX, startY: e.clientY, startCx: cx, startCy: cy, startW: cropW, startH: cropH, rect };
  }

  function apply() {
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement("canvas");
      const outW = 800;
      const outH = Math.round(outW / (cropW / cropH));
      canvas.width = outW; canvas.height = outH;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;
      ctx.save();
      ctx.translate(outW/2, outH/2);
      ctx.rotate(((rotation + tilt) * Math.PI) / 180);
      const scale = zoom * (outW / img.width);
      ctx.scale(scale, scale);
      const dx = (cx - 50) / 100 * img.width;
      const dy = (cy - 50) / 100 * img.height;
      ctx.drawImage(img, -img.width/2 - dx, -img.height/2 - dy);
      ctx.restore();
      onApply(canvas.toDataURL("image/jpeg", 0.9));
    };
    img.src = src;
  }

  const handles = ["nw","n","ne","e","se","s","sw","w"];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/60 backdrop-blur-sm p-4">
      <div className="max-w-4xl w-full max-h-[90vh] bg-white rounded-[28px] border border-[#E8DFD5] flex flex-col overflow-hidden shadow-warm">
        <div className="px-6 py-4 border-b border-[#E8DFD5] flex items-center justify-between shrink-0">
          <h3 className="font-heading text-lg text-ink">Crop & Rotate Hero Image</h3>
          <button onClick={onClose} className="text-xl text-muted">×</button>
        </div>
        <div className="flex-1 overflow-y-auto p-5 sm:p-6 grid grid-cols-1 md:grid-cols-12 gap-5 items-center">
          <div className="md:col-span-7 flex items-center justify-center">
            <div ref={stageRef} className="max-h-[340px] sm:max-h-[380px] w-full flex items-center justify-center bg-[#FAF7F2] rounded-2xl p-3 border border-[#E8DFD5] touch-none select-none">
              <div className="relative w-full aspect-square overflow-hidden rounded-2xl" style={{ maxWidth: 360 }}>
                <img src={src} alt="preview" draggable={false}
                  style={{ transform: `rotate(${rotation+tilt}deg) scale(${zoom})`, transformOrigin: "center" }}
                  className="absolute inset-0 w-full h-full object-contain z-0" />
                <div className="absolute inset-0 pointer-events-none z-10" style={{ background: "rgba(0,0,0,0.5)", clipPath: `polygon(evenodd, 0% 0%, 100% 0%, 100% 100%, 0% 100%, 0% 0%, ${cx - cropW/2}% ${cy - cropH/2}%, ${cx - cropW/2}% ${cy + cropH/2}%, ${cx + cropW/2}% ${cy + cropH/2}%, ${cx + cropW/2}% ${cy - cropH/2}%, ${cx - cropW/2}% ${cy - cropH/2}%)` }} />
                <div
                  onPointerDown={startMove}
                  className="absolute border-2 border-white cursor-move z-20 touch-none select-none"
                  style={{ left: `${cx - cropW/2}%`, top: `${cy - cropH/2}%`, width: `${cropW}%`, height: `${cropH}%` }}>
                  <div className="absolute inset-0 grid grid-cols-3 grid-rows-3 pointer-events-none">
                    {Array.from({length:9}).map((_,i)=>(<div key={i} className="border border-white/55" />))}
                  </div>
                  {handles.map(h => (
                    <div key={h}
                      onPointerDown={(e) => startResize(e, h)}
                      className="absolute w-3 h-3 bg-white rounded-full border border-plum touch-none select-none"
                      style={{ left: h.includes("w") ? -6 : h.includes("e") ? "calc(100% - 6px)" : "calc(50% - 6px)", top: h.includes("n") ? -6 : h.includes("s") ? "calc(100% - 6px)" : "calc(50% - 6px)", cursor: `${h}-resize` }} />
                  ))}
                </div>
              </div>
            </div>
          </div>
          <div className="md:col-span-5 space-y-3">
            <div className="flex gap-2 flex-wrap">
              {["4:5","1:1","16:10","Free"].map(a => <button key={a} onClick={()=>setAspect(a)} className={`px-3 py-1 rounded-full text-xs border ${aspect===a?"bg-plum text-white":"border-sand"}`}>{a}</button>)}
            </div>
            <div className="flex gap-2 flex-wrap">
              <button onClick={() => setCx(10 + cropW/2)} className="px-3 py-1 border rounded-full text-xs">Left</button>
              <button onClick={() => setCx(50)} className="px-3 py-1 border rounded-full text-xs">Center</button>
              <button onClick={() => setCx(90 - cropW/2)} className="px-3 py-1 border rounded-full text-xs">Right</button>
            </div>
            <div className="flex gap-2 flex-wrap">
              <button onClick={() => setRotation(r => r - 90)} className="px-3 py-1 border rounded-full text-xs">Rotate Left</button>
              <button onClick={() => setRotation(r => r + 90)} className="px-3 py-1 border rounded-full text-xs">Rotate Right</button>
              <button onClick={() => { setRotation(0); setTilt(0); setZoom(1); setCx(50); setCy(50); setCropW(100); setCropH(100); }} className="px-3 py-1 border rounded-full text-xs">Reset / Full Image</button>
            </div>
            <label className="block text-xs">Tilt {Math.round(tilt)}°<input type="range" min={-45} max={45} value={tilt} onChange={e=>setTilt(+e.target.value)} className="w-full" /></label>
            <label className="block text-xs">Zoom {zoom.toFixed(1)}x<input type="range" min={1} max={2.5} step={0.1} value={zoom} onChange={e=>setZoom(+e.target.value)} className="w-full" /></label>
          </div>
        </div>
        <div className="px-6 py-3.5 border-t border-[#E8DFD5] bg-[#FAF7F2] flex items-center justify-end gap-3 shrink-0">
          <button onClick={onClose} className="rounded-full border border-sand px-6 py-2 text-sm">Cancel</button>
          <button onClick={apply} className="rounded-full bg-plum px-6 py-2 text-white text-sm">Apply Crop & Save</button>
        </div>
      </div>
    </div>
  );
}