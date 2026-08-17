import React from 'react';

export default function HeartPulse({ bpm = 75 }) {
  // Speed of animation based on BPM
  const duration = (60 / bpm).toFixed(2);

  return (
    <div className="heart-pulse-visualizer">
      <svg viewBox="0 0 160 40" className="ecg-svg" preserveAspectRatio="none">
        <path
          d="M 0 20 L 35 20 L 42 8 L 48 34 L 54 5 L 62 35 L 68 20 L 80 20 L 85 14 L 90 26 L 95 20 L 160 20"
          fill="none"
          stroke="url(#ecgGradient)"
          strokeWidth="2.5"
          strokeLinecap="round"
          className="ecg-path"
          style={{ animationDuration: `${duration}s` }}
        />
        <defs>
          <linearGradient id="ecgGradient" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#f43f5e" stopOpacity="0.3" />
            <stop offset="50%" stopColor="#f43f5e" stopOpacity="1" />
            <stop offset="100%" stopColor="#3b82f6" stopOpacity="0.4" />
          </linearGradient>
        </defs>
      </svg>

      <style>{`
        .heart-pulse-visualizer {
          width: 100%;
          height: 36px;
          margin-top: 0.5rem;
          background: rgba(244, 63, 94, 0.05);
          border-radius: 6px;
          padding: 4px 8px;
          border: 1px solid rgba(244, 63, 94, 0.15);
          overflow: hidden;
        }

        .ecg-svg {
          width: 100%;
          height: 100%;
        }

        .ecg-path {
          stroke-dasharray: 200;
          stroke-dashoffset: 200;
          animation: ecg-sweep linear infinite;
        }

        @keyframes ecg-sweep {
          0% {
            stroke-dashoffset: 200;
          }
          100% {
            stroke-dashoffset: 0;
          }
        }
      `}</style>
    </div>
  );
}
