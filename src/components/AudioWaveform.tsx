import React, { useEffect, useRef } from 'react';

interface AudioWaveformProps {
  isRecording: boolean;
  isPaused: boolean;
  barCount?: number;
  analyser?: AnalyserNode | null;
}

export const AudioWaveform: React.FC<AudioWaveformProps> = ({
  isRecording,
  isPaused,
  barCount = 36,
  analyser,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const animationFrameRef = useRef<number | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let dataArray: Uint8Array | null = null;
    if (analyser) {
      analyser.fftSize = 64;
      dataArray = new Uint8Array(analyser.frequencyBinCount);
    }

    let phase = 0;

    const render = () => {
      const width = canvas.width;
      const height = canvas.height;
      ctx.clearRect(0, 0, width, height);

      const spacing = 4;
      const totalSpacing = spacing * (barCount - 1);
      const barWidth = Math.max(3, (width - totalSpacing) / barCount);

      if (analyser && dataArray && isRecording && !isPaused) {
        analyser.getByteFrequencyData(dataArray);
      }

      phase += 0.08;

      for (let i = 0; i < barCount; i++) {
        let normalizedHeight = 0.15; // default idle height

        if (isRecording && !isPaused) {
          if (analyser && dataArray && dataArray.length > 0) {
            const dataIndex = Math.floor((i / barCount) * dataArray.length);
            const rawVal = dataArray[dataIndex] || 0;
            normalizedHeight = Math.max(0.12, rawVal / 255);
          } else {
            // Simulated speech harmonic wave
            const wave1 = Math.sin(phase + i * 0.3) * 0.35;
            const wave2 = Math.sin(phase * 1.5 + i * 0.5) * 0.25;
            const noise = (Math.sin(i * 99 + phase * 2) * 0.5 + 0.5) * 0.2;
            normalizedHeight = Math.min(1, Math.max(0.15, 0.4 + wave1 + wave2 + noise));
          }
        } else if (isPaused) {
          normalizedHeight = 0.25 + Math.sin(i * 0.4) * 0.1;
        }

        const barHeight = Math.max(6, normalizedHeight * (height * 0.85));
        const x = i * (barWidth + spacing);
        const y = (height - barHeight) / 2;

        // Gradient color for bars
        const gradient = ctx.createLinearGradient(0, y, 0, y + barHeight);
        if (isRecording && !isPaused) {
          gradient.addColorStop(0, '#3b82f6'); // blue-500
          gradient.addColorStop(0.5, '#2563eb'); // blue-600
          gradient.addColorStop(1, '#1d4ed8'); // blue-700
        } else if (isPaused) {
          gradient.addColorStop(0, '#f59e0b');
          gradient.addColorStop(1, '#d97706');
        } else {
          gradient.addColorStop(0, '#cbd5e1');
          gradient.addColorStop(1, '#94a3b8');
        }

        ctx.fillStyle = gradient;

        // Rounded pill bar
        const radius = barWidth / 2;
        ctx.beginPath();
        ctx.roundRect(x, y, barWidth, barHeight, radius);
        ctx.fill();
      }

      animationFrameRef.current = requestAnimationFrame(render);
    };

    render();

    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, [isRecording, isPaused, barCount, analyser]);

  return (
    <div className="w-full flex items-center justify-center py-2">
      <canvas
        ref={canvasRef}
        width={420}
        height={84}
        className="w-full max-w-md h-20"
      />
    </div>
  );
};
