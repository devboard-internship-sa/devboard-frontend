'use client';

import { useEffect, useRef, useState } from 'react';
import { Camera, X, RotateCcw } from 'lucide-react';

interface Props {
  onCapture: (file: File) => void;
  onClose: () => void;
}

export function CameraCapture({ onCapture, onClose }: Props) {
  const videoRef  = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const [error, setError]       = useState<string | null>(null);
  const [captured, setCaptured] = useState<string | null>(null);

  useEffect(() => {
    navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user' } })
      .then(stream => {
        streamRef.current = stream;
        if (videoRef.current) videoRef.current.srcObject = stream;
      })
      .catch(() => setError('Camera access denied. Please allow camera permissions.'));
    return () => { streamRef.current?.getTracks().forEach(t => t.stop()); };
  }, []);

  function takePhoto() {
    const video  = videoRef.current;
    const canvas = canvasRef.current;
    if (!video || !canvas) return;
    canvas.width  = video.videoWidth;
    canvas.height = video.videoHeight;
    canvas.getContext('2d')!.drawImage(video, 0, 0);
    setCaptured(canvas.toDataURL('image/jpeg', 0.85));
  }

  function retake() {
    setCaptured(null);
  }

  function confirm() {
    if (!captured || !canvasRef.current) return;
    canvasRef.current.toBlob(blob => {
      if (!blob) return;
      const file = new File([blob], 'profile_photo.jpg', { type: 'image/jpeg' });
      onCapture(file);
    }, 'image/jpeg', 0.85);
  }

  return (
    <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-sm overflow-hidden">
        <div className="flex items-center justify-between px-4 py-3 border-b border-[#DFE1E6]">
          <span className="font-semibold text-[#172B4D] text-[14px]">Take a photo</span>
          <button onClick={onClose} className="p-1 rounded hover:bg-[#F4F5F7] text-[#6B778C]">
            <X size={16} />
          </button>
        </div>

        <div className="relative bg-black aspect-square">
          {error ? (
            <div className="absolute inset-0 flex items-center justify-center text-white text-sm text-center px-6">
              {error}
            </div>
          ) : captured ? (
            <img src={captured} alt="Captured" className="w-full h-full object-cover" />
          ) : (
            <video
              ref={videoRef}
              autoPlay
              playsInline
              muted
              className="w-full h-full object-cover scale-x-[-1]"
            />
          )}
          <canvas ref={canvasRef} className="hidden" />
        </div>

        <div className="flex items-center justify-center gap-3 p-4">
          {captured ? (
            <>
              <button
                onClick={retake}
                className="flex items-center gap-1.5 px-4 py-2 rounded border border-[#DFE1E6] text-[13px] font-medium text-[#172B4D] hover:bg-[#F4F5F7] transition-colors"
              >
                <RotateCcw size={14} /> Retake
              </button>
              <button
                onClick={confirm}
                className="flex items-center gap-1.5 px-4 py-2 rounded bg-[#5B6AF0] text-[13px] font-medium text-white hover:bg-[#4A59DF] transition-colors"
              >
                Use this photo
              </button>
            </>
          ) : (
            <button
              onClick={takePhoto}
              disabled={!!error}
              className="flex items-center gap-1.5 px-5 py-2 rounded bg-[#5B6AF0] text-[13px] font-medium text-white hover:bg-[#4A59DF] disabled:opacity-50 transition-colors"
            >
              <Camera size={14} /> Take photo
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
