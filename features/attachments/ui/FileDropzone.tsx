'use client';

import { useRef, useState } from 'react';
import { Upload } from 'lucide-react';

const MAX_MB = 5;
const MAX_BYTES = MAX_MB * 1024 * 1024;

export function FileDropzone({
  onFile,
  uploading,
}: {
  onFile: (file: File) => void;
  uploading: boolean;
}) {
  const [dragOver, setDragOver] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  function handle(file: File) {
    if (file.size > MAX_BYTES) {
      alert(`File exceeds the ${MAX_MB} MB limit.`);
      return;
    }
    onFile(file);
  }

  return (
    <div
      onClick={() => !uploading && inputRef.current?.click()}
      onDragOver={e => { e.preventDefault(); setDragOver(true); }}
      onDragLeave={e => { if (!e.currentTarget.contains(e.relatedTarget as Node)) setDragOver(false); }}
      onDrop={e => {
        e.preventDefault();
        setDragOver(false);
        const f = e.dataTransfer.files[0];
        if (f) handle(f);
      }}
      className={`flex flex-col items-center gap-2 border-2 border-dashed rounded-lg p-6 cursor-pointer transition-colors select-none
        ${uploading ? 'opacity-60 cursor-not-allowed pointer-events-none' : ''}
        ${dragOver ? 'border-[#5B6AF0] bg-[#EEF0FD]' : 'border-[#DFE1E6] bg-white hover:border-[#5B6AF0] hover:bg-[#F8F8FF]'}`}
    >
      <Upload size={20} className="text-[#6B778C]" />
      <p className="text-[13px] text-[#6B778C] text-center">
        {uploading
          ? 'Uploading…'
          : <>Drag & drop or <span className="text-[#5B6AF0] font-medium">browse</span></>}
      </p>
      <p className="text-[11px] text-[#A5ADBA]">Max {MAX_MB} MB</p>
      <input
        ref={inputRef}
        type="file"
        className="hidden"
        onChange={e => { const f = e.target.files?.[0]; if (f) handle(f); e.target.value = ''; }}
      />
    </div>
  );
}
