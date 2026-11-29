import React from 'react';
import { AbsoluteFill } from 'remotion';

interface YCBackgroundProps {
  /** Whether to render subtle concentric orbital rings behind the content */
  showRings?: boolean;
  ringScale?: number;
  ringOpacity?: number;
  children?: React.ReactNode;
}

/**
 * Airy, bright white-to-soft-botanical-mint radial background (matching Flike YC SaaS reference,
 * tinted with Careerku's earth-botanical emerald/sage tone).
 */
export const YCBackground: React.FC<YCBackgroundProps> = ({
  showRings = false,
  ringScale = 1,
  ringOpacity = 1,
  children,
}) => {
  return (
    <AbsoluteFill
      style={{
        background:
          'radial-gradient(circle at 50% 48%, #ffffff 0%, #f5f9f6 52%, #e3efe9 100%)',
        justifyContent: 'center',
        alignItems: 'center',
        overflow: 'hidden',
      }}
    >
      {showRings && (
        <svg
          width="1920"
          height="1080"
          viewBox="0 0 1920 1080"
          style={{
            position: 'absolute',
            inset: 0,
            transform: `scale(${ringScale})`,
            opacity: ringOpacity,
            pointerEvents: 'none',
          }}
        >
          {[190, 320, 465, 630, 810].map((r, i) => (
            <circle
              key={r}
              cx="960"
              cy="540"
              r={r}
              fill="none"
              stroke="#1e5640"
              strokeOpacity={0.11 - i * 0.015}
              strokeWidth="1.8"
            />
          ))}
        </svg>
      )}
      {children}
    </AbsoluteFill>
  );
};
