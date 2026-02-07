
import React, { useRef, useState, useEffect } from 'react';

interface CameraViewProps {
  onCapture: (blob: string) => void;
  label: string;
  description: string;
}

const CameraView: React.FC<CameraViewProps> = ({ onCapture, label, description }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [hasPermission, setHasPermission] = useState<boolean | null>(null);
  const [stream, setStream] = useState<MediaStream | null>(null);

  useEffect(() => {
    startCamera();
    return () => {
      if (stream) {
        stream.getTracks().forEach(track => track.stop());
      }
    };
  }, []);

  const startCamera = async () => {
    try {
      const mediaStream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'user', width: { ideal: 640 }, height: { ideal: 480 } }
      });
      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream;
      }
      setStream(mediaStream);
      setHasPermission(true);
    } catch (err) {
      console.error("Camera access error:", err);
      setHasPermission(false);
    }
  };

  const handleCapture = () => {
    if (videoRef.current && canvasRef.current) {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      
      // Resolução segura 640x480
      canvas.width = 640;
      canvas.height = 480;
      
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.translate(canvas.width, 0);
        ctx.scale(-1, 1);
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
        
        // ALTERAÇÃO: Qualidade 0.5 (50%)
        // Isso gera arquivos de ~30-40kb, garantindo que o pacote JSON final 
        // fique bem abaixo dos limites de segurança do firewall do Google.
        const dataUrl = canvas.toDataURL('image/jpeg', 0.5);
        onCapture(dataUrl);
      }
    }
  };

  if (hasPermission === false) {
    return (
      <div className="bg-red-50 p-6 rounded-xl border border-red-100 text-center">
        <p className="text-red-700 font-medium mb-4">Acesso à câmera negado.</p>
        <button onClick={startCamera} className="bg-red-600 text-white px-4 py-2 rounded-lg text-sm font-semibold">Tentar Novamente</button>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center">
      <div className="mb-4 text-center">
        <h3 className="text-xl font-bold text-slate-900">{label}</h3>
        <p className="text-slate-500 text-sm mt-1">{description}</p>
      </div>

      <div className="relative w-full max-w-sm aspect-[4/3] bg-black rounded-3xl overflow-hidden shadow-2xl border-4 border-white">
        <video ref={videoRef} autoPlay playsInline muted className="w-full h-full object-cover scale-x-[-1]" />
        <div className="absolute inset-0 border-[2px] border-dashed border-white/20 pointer-events-none rounded-[2rem] m-6"></div>
      </div>

      <canvas ref={canvasRef} className="hidden" />

      <button onClick={handleCapture} className="mt-8 group relative flex flex-col items-center">
        <div className="w-20 h-20 rounded-full border-4 border-blue-600 flex items-center justify-center p-1 bg-white shadow-lg group-active:scale-95 transition-transform">
          <div className="w-full h-full rounded-full bg-blue-600 group-hover:bg-blue-700"></div>
        </div>
        <span className="mt-2 text-[10px] font-black text-blue-600 uppercase tracking-[0.2em]">Capturar</span>
      </button>
    </div>
  );
};

export default CameraView;
