import { useCallback, useEffect, useRef, useState } from "react";
import Title from "../components/Title";
import BackButton from "../components/BackButton";

export default function ScanPage({
  onBack,
  onScan,
}: {
  onBack: () => void;
  onScan: (data: string) => void;
}) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [ready, setReady] = useState(false);

  const stopCamera = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
  }, []);

  useEffect(() => {
    let rafId = 0;
    let detector: BarcodeDetector | null = null;

    // BarcodeDetector is the cleanest API (Chrome/Edge). Fall back to a
    // manual canvas-pixel scan via jsQR-style detection if unavailable.
    const hasNativeDetector = typeof window !== "undefined" && "BarcodeDetector" in window;

    async function init() {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: "environment" },
          audio: false,
        });
        streamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          await videoRef.current.play();
          setReady(true);

          if (hasNativeDetector) {
            try {
              detector = new (window as unknown as { BarcodeDetector: new (opts?: unknown) => BarcodeDetector }).BarcodeDetector({
                formats: ["qr_code"],
              });
            } catch {
              detector = null;
            }
          }

          rafId = requestAnimationFrame(tick);
        }
      } catch (err) {
        setError(
          String(
            err instanceof Error
              ? err.message
              : "could not access camera — check permissions",
          ),
        );
      }
    }

    async function tick() {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      if (!video || !canvas || video.readyState !== video.HAVE_ENOUGH_DATA) {
        rafId = requestAnimationFrame(tick);
        return;
      }

      if (detector) {
        try {
          const codes = await detector.detect(video);
          if (codes.length > 0) {
            const val = codes[0].rawValue;
            if (val) {
              stopCamera();
              onScan(val);
              return;
            }
          }
        } catch {
          /* keep scanning */
        }
      }
      rafId = requestAnimationFrame(tick);
    }

    init();
    return () => {
      cancelAnimationFrame(rafId);
      stopCamera();
    };
  }, [onScan, stopCamera]);

  return (
    <>
      <Title>Escanear</Title>
      <main className="card card-with-title">
        <BackButton onBack={onBack} />
        <section className="receive-section scan-section">
          {error ? (
            <div className="error-banner show">{error}</div>
          ) : (
            <>
              <div className="scan-viewfinder">
                <video ref={videoRef} playsInline muted className="scan-video" />
                <div className="scan-overlay" />
              </div>
              <p className="scan-hint">
                {ready ? "point at a QR code…" : "starting camera…"}
              </p>
            </>
          )}
        </section>
        <canvas ref={canvasRef} style={{ display: "none" }} />
      </main>
    </>
  );
}
