'use client';

import { useEffect, useRef, useState } from 'react';

const SWATCHES = [
  '#EF4444', '#F97316', '#EAB308', '#22C55E',
  '#14B8A6', '#3B82F6', '#8B5CF6', '#EC4899',
  '#6B7280', '#172B4D', '#DEEBFF', '#E3FCEF',
];

function isValidHex(v: string) {
  return /^#[0-9A-Fa-f]{6}$/.test(v);
}

export function ColorPicker({ value, onChange }: { value: string; onChange: (c: string) => void }) {
  const [hex, setHex] = useState(value);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => setHex(value), [value]);

  const handleHex = (raw: string) => {
    const v = raw.startsWith('#') ? raw : '#' + raw;
    setHex(v);
    if (isValidHex(v)) onChange(v);
  };

  const handleNative = (e: React.ChangeEvent<HTMLInputElement>) => {
    const v = e.target.value;
    setHex(v);
    onChange(v);
  };

  return (
    <div className="flex flex-col gap-3">
      {/* Native color picker trigger */}
      <div className="flex items-center gap-3">
        <div
          onClick={() => inputRef.current?.click()}
          style={{ background: isValidHex(hex) ? hex : '#DFE1E6' }}
          className="w-10 h-10 rounded-lg border-2 border-[#DFE1E6] cursor-pointer hover:border-[#5B6AF0] transition-colors shrink-0"
          title="Click to open colour picker"
        />
        <input
          ref={inputRef}
          type="color"
          value={isValidHex(hex) ? hex : '#6B7280'}
          onChange={handleNative}
          className="sr-only"
        />
        <input
          value={hex}
          onChange={(e) => handleHex(e.target.value)}
          placeholder="#3B82F6"
          maxLength={7}
          className="flex-1 rounded border border-[#DFE1E6] px-3 py-2 text-sm font-mono outline-none focus:border-[#5B6AF0] focus:ring-1 focus:ring-[#5B6AF0]"
        />
      </div>

      {/* Quick swatches */}
      <div className="grid grid-cols-6 gap-1.5">
        {SWATCHES.map((c) => (
          <button
            key={c}
            type="button"
            onClick={() => { onChange(c); setHex(c); }}
            style={{ background: c }}
            className={`w-full aspect-square rounded-md border-2 transition-all hover:scale-110 ${
              value.toLowerCase() === c.toLowerCase()
                ? 'border-[#5B6AF0] scale-110'
                : 'border-transparent'
            }`}
          />
        ))}
      </div>
    </div>
  );
}
