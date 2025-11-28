import { useEffect, useRef, useState } from 'react';
import { Card } from './ui/card';
import { Alert, AlertDescription } from './ui/alert';
import { Camera, CameraOff, AlertCircle } from 'lucide-react';
import { AnalysisMetrics, EvaluationMode } from '../App';

interface WebcamCaptureProps {
  isActive: boolean;
  evaluationMode: EvaluationMode;
  onMetricsUpdate: (metrics: AnalysisMetrics) => void;
}

export function WebcamCapture({ isActive, evaluationMode, onMetricsUpdate }: WebcamCaptureProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const websocketRef = useRef<WebSocket | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  
  const [hasPermission, setHasPermission] = useState<boolean | null>(null);
  const [error, setError] = useState<string>('');
  const processingIntervalRef = useRef<NodeJS.Timeout | null>(null);
  
  // State untuk kotak wajah
  const [faceBox, setFaceBox] = useState<{x: number, y: number, w: number, h: number} | null>(null);

  // 1. Setup Webcam (Resolusi HD)
  useEffect(() => {
    const startWebcam = async () => {
      // Matikan stream lama jika ada
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop());
      }

      try {
        const stream = await navigator.mediaDevices.getUserMedia({ 
          video: { 
            // PERBAIKAN BLUR: Menggunakan resolusi HD (720p)
            width: { ideal: 1280 },
            height: { ideal: 720 },
            frameRate: { ideal: 30 }
          } 
        });
        
        streamRef.current = stream;

        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          await videoRef.current.play().catch(e => console.error("Video play error:", e));
          setHasPermission(true);
          setError('');
        }
      } catch (err) {
        setHasPermission(false);
        setError('Unable to access camera. Please grant camera permissions.');
        console.error('Webcam error:', err);
      }
    };

    const stopWebcam = () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop());
        streamRef.current = null;
      }
      if (videoRef.current) {
        videoRef.current.srcObject = null;
      }
      setFaceBox(null);
    };

    if (isActive) {
      startWebcam();
    } else {
      stopWebcam();
    }

    return () => {
      stopWebcam();
    };
  }, [isActive]);

  // 2. Setup WebSocket
  useEffect(() => {
    if (isActive && hasPermission) {
      const ws = new WebSocket('ws://localhost:8000/ws/analyze');
      websocketRef.current = ws;

      ws.onmessage = (event) => {
        try {
            const data = JSON.parse(event.data);
            onMetricsUpdate(data);

            if (data.face_detected && data.face_coords) {
                setFaceBox(data.face_coords);
            } else {
                setFaceBox(null);
            }
        } catch (e) {
            console.error("Error parsing metrics", e);
        }
      };

      // Kirim frame setiap 150ms
      processingIntervalRef.current = setInterval(() => {
        captureAndSendFrame();
      }, 150);
    }

    return () => {
      if (websocketRef.current) {
        websocketRef.current.close();
      }
      if (processingIntervalRef.current) {
        clearInterval(processingIntervalRef.current);
      }
    };
  }, [isActive, hasPermission, onMetricsUpdate]);

  const captureAndSendFrame = () => {
    if (!videoRef.current || !websocketRef.current || websocketRef.current.readyState !== WebSocket.OPEN) return;

    const canvas = canvasRef.current;
    const video = videoRef.current;
    
    // Pastikan video sudah ready
    if (canvas && video && video.readyState === 4 && video.videoWidth > 0) {
        const ctx = canvas.getContext('2d');
        if (ctx) {
            // Kecilkan gambar HANYA untuk pengiriman ke backend (agar cepat)
            // Tampilan di layar tetap HD
            const scale = 320 / video.videoWidth;
            canvas.width = 320;
            canvas.height = video.videoHeight * scale;
            
            ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
            const imageSrc = canvas.toDataURL('image/jpeg', 0.6); 
            websocketRef.current.send(imageSrc);
        }
    }
  };

  return (
    <Card className="overflow-hidden">
      <div className="bg-gradient-to-br from-gray-900 to-gray-800 p-4">
        {/* Header Status Kamera */}
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            {isActive ? (
              <>
                <Camera className="w-5 h-5 text-green-400" />
                <span className="text-white">Live AI Analysis</span>
                <span className="flex h-2 w-2 relative">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-red-500"></span>
                </span>
              </>
            ) : (
              <>
                <CameraOff className="w-5 h-5 text-gray-400" />
                <span className="text-gray-400">Camera Inactive</span>
              </>
            )}
          </div>
        </div>

        {/* Area Video */}
        <div className="relative bg-black rounded-lg overflow-hidden aspect-video shadow-2xl">
            
            {/* Canvas tersembunyi */}
            <canvas ref={canvasRef} style={{ display: 'none' }} />
            
          {error ? (
            <Alert variant="destructive" className="m-4">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          ) : (
            <div className="absolute inset-0 w-full h-full">
              {/* VIDEO UTAMA (HD & TIDAK MIRROR) */}
              <video
                ref={videoRef}
                autoPlay
                playsInline
                muted
                // Pastikan tidak ada class 'transform' atau 'scale-x' disini
                className="w-full h-full object-cover" 
                style={{ transform: 'scaleX(-1)' }} // Paksa reset transform
              />
              
              {!isActive && (
                <div className="absolute inset-0 flex items-center justify-center bg-gray-900/80 z-10">
                  <div className="text-center">
                    <CameraOff className="w-16 h-16 text-gray-500 mx-auto mb-4" />
                    <p className="text-gray-400">Start a session to begin analysis</p>
                  </div>
                </div>
              )}

              {/* Kotak Wajah Tracking */}
              {isActive && faceBox && (
                <div 
                  className="absolute border-2 border-green-500 rounded-lg transition-all duration-100 ease-linear pointer-events-none shadow-[0_0_10px_rgba(34,197,94,0.5)]"
                  style={{
                    left: `${faceBox.x * 100}%`,
                    top: `${faceBox.y * 100}%`,
                    width: `${faceBox.w * 100}%`,
                    height: `${faceBox.h * 100}%`,
                    transform: 'none' // Pastikan kotak juga tidak di-mirror
                  }}
                >
                  <div className="absolute -top-8 left-1/2 -translate-x-1/2 bg-green-500 text-black px-2 py-0.5 rounded text-xs font-bold whitespace-nowrap">
                    Tracking Face
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </Card>
  );
}