import { useRef } from "react";
import { ImagePlus } from "lucide-react";

export function ImageDropzone({ multiple=false, onFiles }: { multiple?: boolean; onFiles: (files: File[]) => void }) {
  const inputRef = useRef<HTMLInputElement>(null);
  function handle(e: React.ChangeEvent<HTMLInputElement>) {
    const files = Array.from(e.target.files || []);
    if (files.length) onFiles(files);
  }
  function onDrop(e: React.DragEvent) {
    e.preventDefault();
    const files = Array.from(e.dataTransfer.files || []);
    if (files.length) onFiles(files);
  }
  return (
    <div onDragOver={(e)=>e.preventDefault()} onDrop={onDrop} onClick={()=>inputRef.current?.click()} className="border-2 border-dashed border-[#9E4770]/45 hover:border-[#9E4770] bg-[#FAF7F2] hover:bg-[#F4EDE5]/60 rounded-[22px] p-6 sm:p-8 text-center cursor-pointer transition-colors">
      <div className="mx-auto w-14 h-14 rounded-full bg-[#F8E7E0] flex items-center justify-center mb-3">
        <ImagePlus className="w-6 h-6 text-[#9E4770]" />
      </div>
      <p className="font-heading text-lg text-ink">Tap or drag an image here</p>
      <p className="font-sans text-xs text-muted mt-1">Supports JPG, PNG, WebP</p>
      <button type="button" className="mt-4 rounded-full bg-[#9E4770] text-white px-5 py-2 font-ui text-sm">Select {multiple ? "Photos" : "Image"}</button>
      <input ref={inputRef} type="file" accept="image/*" multiple={multiple} onChange={handle} className="hidden" />
    </div>
  );
}