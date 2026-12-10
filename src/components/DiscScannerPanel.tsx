import React, { useEffect, useRef, useState } from 'react';
import {
  Camera,
  CameraOff,
  Upload,
  RefreshCw,
  X,
  AlertCircle,
  CheckCircle2,
  ScanLine,
  Flashlight,
  FileCode2,
} from 'lucide-react';
import { BrowserPDF417Reader, IScannerControls } from '@zxing/browser';
import { BarcodeFormat, DecodeHintType } from '@zxing/library';

interface NativeBarcodeDetector {
  detect: (source: ImageBitmapSource) => Promise<Array<{ rawValue?: string }>>;
}

interface NativeBarcodeDetectorConstructor {
  new (options?: { formats?: string[] }): NativeBarcodeDetector;
  getSupportedFormats?: () => Promise<string[]>;
}

interface DiscScannerPanelProps {
  rawPayload: string;
  onRawPayloadChange: (raw: string) => void;
  onScanDetected: (raw: string) => void;
  parseError: string | null;
  parseSuccess: boolean;
  onClear: () => void;
  autoStartSignal?: number;
}

async function createNativePdf417Detector(): Promise<NativeBarcodeDetector | null> {
  try {
    const ctor = (window as unknown as { BarcodeDetector?: NativeBarcodeDetectorConstructor }).BarcodeDetector;
    if (!ctor) return null;
    if (typeof ctor.getSupportedFormats === 'function') {
      const formats = await ctor.getSupportedFormats();
      if (!formats.includes('pdf417')) return null;
    }
    return new ctor({ formats: ['pdf417'] });
  } catch {
    return null;
  }
}

export const DiscScannerPanel: React.FC<DiscScannerPanelProps> = ({
  rawPayload,
  onRawPayloadChange,
  onScanDetected,
  parseError,
  parseSuccess,
  onClear,
  autoStartSignal = 0,
}) => {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const controlsRef = useRef<IScannerControls | null>(null);
  const rafRef = useRef<number | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const lastAutoSignalRef = useRef<number>(autoStartSignal);

  const [cameraActive, setCameraActive] = useState(false);
  const [cameraLoading, setCameraLoading] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [devices, setDevices] = useState<MediaDeviceInfo[]>([]);
  const [selectedDeviceId, setSelectedDeviceId] = useState<string>('');
  const [scanFeedback, setScanFeedback] = useState<string | null>(null);
  const [engineLabel, setEngineLabel] = useState<string>('ZXing PDF417');
  const [torchAvailable, setTorchAvailable] = useState(false);
  const [torchOn, setTorchOn] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [showPasteBox, setShowPasteBox] = useState<boolean>(() => Boolean(rawPayload));

  useEffect(() => {
    if (rawPayload) setShowPasteBox(true);
  }, [rawPayload]);

  const stopCamera = () => {
    if (rafRef.current !== null) {
      window.cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (controlsRef.current) {
      try {
        controlsRef.current.stop();
      } catch {
        // ignore stop errors
      }
      controlsRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    if (videoRef.current && videoRef.current.srcObject) {
      const stream = videoRef.current.srcObject as MediaStream;
      stream.getTracks().forEach((track) => track.stop());
      videoRef.current.srcObject = null;
    }
    setTorchAvailable(false);
    setTorchOn(false);
    setCameraActive(false);
    setCameraLoading(false);
  };

  useEffect(() => {
    return () => {
      stopCamera();
    };
  }, []);

  useEffect(() => {
    if (autoStartSignal > lastAutoSignalRef.current) {
      lastAutoSignalRef.current = autoStartSignal;
      void startCamera();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [autoStartSignal]);

  const createPdf417Reader = () => {
    const hints = new Map<DecodeHintType, unknown>();
    hints.set(DecodeHintType.POSSIBLE_FORMATS, [BarcodeFormat.PDF_417]);
    hints.set(DecodeHintType.TRY_HARDER, true);
    return new BrowserPDF417Reader(hints);
  };

  const inspectTrackCapabilities = (stream: MediaStream | null) => {
    if (!stream) return;
    const [track] = stream.getVideoTracks();
    if (!track || typeof track.getCapabilities !== 'function') return;
    try {
      const caps = track.getCapabilities() as MediaTrackCapabilities & { torch?: boolean };
      setTorchAvailable(Boolean(caps.torch));
    } catch {
      setTorchAvailable(false);
    }
  };

  const toggleTorch = async () => {
    const stream = streamRef.current || (videoRef.current?.srcObject as MediaStream | null);
    const track = stream?.getVideoTracks()[0];
    if (!track) return;
    const next = !torchOn;
    try {
      await track.applyConstraints({
        advanced: [{ torch: next } as MediaTrackConstraintSet],
      });
      setTorchOn(next);
    } catch {
      setTorchAvailable(false);
    }
  };

  const startCamera = async (deviceIdOverride?: string) => {
    setCameraError(null);
    setScanFeedback(null);

    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setCameraError(
        'Camera API is unavailable in this browser context (HTTPS or localhost is required). Upload a disc photo or paste a %MVL string below.'
      );
      return;
    }

    stopCamera();
    setCameraLoading(true);
    setCameraActive(true);

    try {
      let videoDevices: MediaDeviceInfo[] = [];
      try {
        videoDevices = await BrowserPDF417Reader.listVideoInputDevices();
        setDevices(videoDevices);
      } catch {
        // Fallback to facingMode constraints
      }

      const targetDeviceId = deviceIdOverride ?? selectedDeviceId;
      const constraints: MediaStreamConstraints = targetDeviceId
        ? {
            video: {
              deviceId: { exact: targetDeviceId },
              width: { ideal: 1920 },
              height: { ideal: 1080 },
            },
          }
        : {
            video: {
              facingMode: { ideal: 'environment' },
              width: { ideal: 1920 },
              height: { ideal: 1080 },
            },
          };

      const nativeDetector = await createNativePdf417Detector();

      if (nativeDetector && videoRef.current) {
        setEngineLabel('Native PDF417');
        const stream = await navigator.mediaDevices.getUserMedia(constraints);
        streamRef.current = stream;
        inspectTrackCapabilities(stream);

        if (!videoRef.current) {
          stopCamera();
          return;
        }
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
        setCameraLoading(false);

        let busy = false;
        const tick = () => {
          if (!videoRef.current || !streamRef.current) return;
          if (!busy && videoRef.current.readyState >= 2) {
            busy = true;
            nativeDetector
              .detect(videoRef.current)
              .then((barcodes) => {
                const hit = barcodes.find((b) => Boolean(b.rawValue));
                if (hit?.rawValue) {
                  onScanDetected(hit.rawValue);
                  setScanFeedback('PDF417 licence disc captured locally');
                  stopCamera();
                }
              })
              .catch(() => {
                // Ignore transient frame errors
              })
              .finally(() => {
                busy = false;
              });
          }
          rafRef.current = window.requestAnimationFrame(tick);
        };
        rafRef.current = window.requestAnimationFrame(tick);
      } else {
        setEngineLabel('ZXing PDF417');
        const reader = createPdf417Reader();
        if (!videoRef.current) {
          stopCamera();
          return;
        }
        const controls = await reader.decodeFromConstraints(constraints, videoRef.current, (result) => {
          if (result) {
            const text = result.getText();
            if (text) {
              onScanDetected(text);
              setScanFeedback('PDF417 licence disc captured locally');
              stopCamera();
            }
          }
        });
        controlsRef.current = controls;
        if (videoRef.current?.srcObject) {
          inspectTrackCapabilities(videoRef.current.srcObject as MediaStream);
        }
        setCameraLoading(false);
      }

      // Refresh labeled device list after permission grant
      try {
        const refreshed = await BrowserPDF417Reader.listVideoInputDevices();
        setDevices(refreshed);
        if (!targetDeviceId && refreshed.length > 0) {
          const rear = refreshed.find((d) => /back|rear|environment/i.test(d.label));
          if (rear) setSelectedDeviceId(rear.deviceId);
        }
      } catch {
        // ignore
      }
    } catch (err) {
      stopCamera();
      const message =
        err instanceof Error
          ? err.name === 'NotAllowedError'
            ? 'Camera permission denied. Allow camera access in your browser, or upload a disc photo below.'
            : err.name === 'NotFoundError'
            ? 'No camera detected on this device. Drag & drop a licence disc photo or paste a %MVL string below.'
            : `Unable to start camera: ${err.message}`
          : 'Unable to access camera.';
      setCameraError(message);
    }
  };

  const handleSwitchCamera = () => {
    if (devices.length < 2) return;
    const currentIdx = devices.findIndex((d) => d.deviceId === selectedDeviceId);
    const nextDevice = devices[(currentIdx + 1) % devices.length];
    if (nextDevice) {
      setSelectedDeviceId(nextDevice.deviceId);
      void startCamera(nextDevice.deviceId);
    }
  };

  const decodeImageFile = async (file: File) => {
    setCameraError(null);
    setScanFeedback(null);

    const objectUrl = URL.createObjectURL(file);
    try {
      // Try Native BarcodeDetector first on image bitmap, fallback to ZXing
      const nativeDetector = await createNativePdf417Detector();
      if (nativeDetector && typeof createImageBitmap === 'function') {
        try {
          const bitmap = await createImageBitmap(file);
          const barcodes = await nativeDetector.detect(bitmap);
          bitmap.close();
          const hit = barcodes.find((b) => Boolean(b.rawValue));
          if (hit?.rawValue) {
            onScanDetected(hit.rawValue);
            setScanFeedback('PDF417 barcode decoded locally from image');
            return;
          }
        } catch {
          // Fall through to ZXing
        }
      }

      const reader = createPdf417Reader();
      const result = await reader.decodeFromImageUrl(objectUrl);
      const text = result.getText();
      if (text) {
        onScanDetected(text);
        setScanFeedback('PDF417 barcode decoded locally from image');
      } else {
        setCameraError('No readable PDF417 barcode found in that image. Try sharper focus or even lighting.');
      }
    } catch {
      setCameraError(
        'Could not locate a PDF417 barcode in that image. Ensure the rectangular barcode on the SA licence disc is sharp and glare-free.'
      );
    } finally {
      URL.revokeObjectURL(objectUrl);
    }
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    await decodeImageFile(file);
  };

  const handleDrop = async (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file && file.type.startsWith('image/')) {
      await decodeImageFile(file);
    }
  };

  return (
    <div className="space-y-4">
      {/* Section Header */}
      <div className="flex items-start justify-between gap-3">
        <div>
          <span className="inline-flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-[0.16em] text-zinc-400">
            <ScanLine className="h-3.5 w-3.5 text-zinc-300" />
            SA Licence Disc Scanner
          </span>
          <p className="mt-0.5 text-xs text-zinc-500">
            Live PDF417 camera scan, photo upload, or raw %MVL string
          </p>
        </div>

        {rawPayload && (
          <button
            type="button"
            onClick={onClear}
            className="inline-flex items-center gap-1 rounded-full border border-obsidian-700 bg-obsidian-950/80 px-2.5 py-1 text-[11px] text-zinc-400 transition-colors hover:border-obsidian-600 hover:text-zinc-100"
          >
            <X className="h-3 w-3" />
            Clear
          </button>
        )}
      </div>

      {/* Live Camera Viewfinder OR Modern Scan Launch Dropzone */}
      {cameraActive ? (
        <div className="relative overflow-hidden rounded-xl border border-white/15 bg-black shadow-glass">
          <video
            ref={videoRef}
            className="aspect-[16/10] w-full object-cover"
            muted
            playsInline
            autoPlay
          />

          {/* Top Viewfinder HUD */}
          <div className="absolute inset-x-0 top-0 flex items-center justify-between bg-gradient-to-b from-black/85 via-black/40 to-transparent px-3.5 py-3">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-black/60 px-2.5 py-1 font-mono text-[10px] text-zinc-200 backdrop-blur-md">
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-400" />
              {engineLabel} · Local
            </span>

            <div className="flex items-center gap-1.5">
              {torchAvailable && (
                <button
                  type="button"
                  onClick={() => void toggleTorch()}
                  className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] backdrop-blur-md transition-colors ${
                    torchOn
                      ? 'border-white bg-white text-black'
                      : 'border-white/20 bg-black/60 text-white hover:bg-black/80'
                  }`}
                  title="Toggle flashlight"
                >
                  <Flashlight className="h-3 w-3" />
                  <span>{torchOn ? 'On' : 'Light'}</span>
                </button>
              )}
              {devices.length > 1 && (
                <button
                  type="button"
                  onClick={handleSwitchCamera}
                  className="inline-flex items-center gap-1 rounded-full border border-white/20 bg-black/60 px-2.5 py-1 text-[11px] text-white backdrop-blur-md hover:bg-black/80"
                >
                  <RefreshCw className="h-3 w-3" />
                  Flip
                </button>
              )}
              <button
                type="button"
                onClick={stopCamera}
                className="inline-flex items-center gap-1 rounded-full border border-white/20 bg-black/75 px-2.5 py-1 text-[11px] font-medium text-white backdrop-blur-md hover:bg-white hover:text-black"
              >
                <CameraOff className="h-3 w-3" />
                Stop
              </button>
            </div>
          </div>

          {/* Precision Reticle + Animated Laser Sweep */}
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center p-6">
            <div className="relative h-28 w-full max-w-sm overflow-hidden rounded-lg border border-white/20 bg-black/10">
              <span className="absolute left-0 top-0 h-5 w-5 rounded-tl border-l-2 border-t-2 border-white" />
              <span className="absolute right-0 top-0 h-5 w-5 rounded-tr border-r-2 border-t-2 border-white" />
              <span className="absolute bottom-0 left-0 h-5 w-5 rounded-bl border-b-2 border-l-2 border-white" />
              <span className="absolute bottom-0 right-0 h-5 w-5 rounded-br border-b-2 border-r-2 border-white" />
              <div className="animate-scanline absolute inset-x-3 top-1/2 h-[1.5px] bg-gradient-to-r from-transparent via-white to-transparent shadow-[0_0_12px_rgba(255,255,255,0.9)]" />
            </div>
          </div>

          {/* Bottom Guidance */}
          <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/90 via-black/60 to-transparent px-4 py-3 text-center">
            <p className="font-mono text-[11px] text-zinc-200">
              {cameraLoading
                ? 'Starting local camera feed...'
                : 'Hold 10–15 cm from the rectangular PDF417 barcode on the licence disc'}
            </p>
          </div>
        </div>
      ) : (
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={(e) => void handleDrop(e)}
          className={`surface-inset group relative overflow-hidden rounded-xl border transition-all ${
            isDragging
              ? 'border-white/60 bg-white/[0.04]'
              : 'border-obsidian-700 hover:border-obsidian-600'
          } p-5`}
        >
          {/* Minimal Corner Brackets Accent */}
          <span className="pointer-events-none absolute left-3 top-3 h-3 w-3 border-l border-t border-white/20" />
          <span className="pointer-events-none absolute right-3 top-3 h-3 w-3 border-r border-t border-white/20" />
          <span className="pointer-events-none absolute bottom-3 left-3 h-3 w-3 border-b border-l border-white/20" />
          <span className="pointer-events-none absolute bottom-3 right-3 h-3 w-3 border-b border-r border-white/20" />

          <div className="flex flex-col items-center text-center">
            <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-xl border border-white/10 bg-white/[0.04] text-zinc-100 shadow-inner">
              <ScanLine className="h-5 w-5" />
            </div>
            <h3 className="text-sm font-medium tracking-tight text-zinc-100">
              Scan PDF417 Licence Disc Barcode
            </h3>
            <p className="mt-1 max-w-xs text-[11px] leading-relaxed text-zinc-500">
              Point your phone or webcam at the windscreen disc, or drop a photo here. Frames never leave your device.
            </p>

            <div className="mt-4 flex flex-wrap items-center justify-center gap-2.5">
              <button
                type="button"
                onClick={() => void startCamera()}
                className="inline-flex items-center gap-2 rounded-full bg-zinc-100 px-4 py-2 text-xs font-semibold text-obsidian-950 shadow-glow transition-all hover:scale-[1.01] hover:bg-white active:scale-[0.99]"
              >
                <Camera className="h-3.5 w-3.5" />
                Open Camera Scanner
              </button>

              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex items-center gap-1.5 rounded-full border border-obsidian-600 bg-obsidian-850/90 px-3.5 py-2 text-xs font-medium text-zinc-200 transition-colors hover:border-zinc-400 hover:text-white"
              >
                <Upload className="h-3.5 w-3.5" />
                Upload Photo
              </button>
            </div>
          </div>

          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={(e) => void handleFileChange(e)}
            className="hidden"
          />
        </div>
      )}

      {cameraError && (
        <div className="flex items-start gap-2.5 rounded-xl border border-amber-500/35 bg-amber-950/25 px-3.5 py-2.5 text-xs text-amber-200">
          <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-400" />
          <span>{cameraError}</span>
        </div>
      )}

      {scanFeedback && (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-500/30 bg-emerald-950/25 px-3.5 py-2 text-xs text-emerald-200">
          <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-400" />
          <span>{scanFeedback}</span>
        </div>
      )}

      {/* Clean Toggleable / Always-Accessible Raw %MVL String Input */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <button
            type="button"
            onClick={() => setShowPasteBox((prev) => !prev)}
            className="inline-flex items-center gap-1.5 text-[11px] font-medium text-zinc-400 transition-colors hover:text-zinc-100"
          >
            <FileCode2 className="h-3.5 w-3.5 text-zinc-500" />
            {showPasteBox ? 'Raw %MVL barcode payload' : 'Or paste raw %MVL... barcode string'}
          </button>
          {parseSuccess && (
            <span className="font-mono text-[10px] text-emerald-400">Parsed</span>
          )}
        </div>

        {showPasteBox && (
          <textarea
            id="mvl-raw-input"
            rows={2}
            value={rawPayload}
            onChange={(e) => onRawPayloadChange(e.target.value)}
            placeholder="%MVL1CC20%0184%4012C044%1%401201P61X3W%CYZ419W%CA 842-910%Hatch back%VOLKSWAGEN%POLO%White%AAVZZZAWZNU048291%DKL194820%2027-06-30%"
            spellCheck={false}
            className={`w-full resize-none rounded-xl border bg-obsidian-950/90 px-3.5 py-2.5 font-mono text-[11px] leading-relaxed text-zinc-200 placeholder-zinc-700 transition-colors focus:outline-none ${
              parseError
                ? 'border-red-500/60 focus:border-red-400'
                : parseSuccess
                ? 'border-white/20 focus:border-white/40'
                : 'border-obsidian-700 focus:border-zinc-400'
            }`}
          />
        )}
      </div>

      {parseError && (
        <div className="flex items-start gap-2 rounded-xl border border-red-500/40 bg-red-950/30 px-3.5 py-2.5 text-xs text-red-200">
          <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-red-400" />
          <span>{parseError}</span>
        </div>
      )}
    </div>
  );
};
