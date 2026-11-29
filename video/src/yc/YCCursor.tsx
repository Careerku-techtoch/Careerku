import React from 'react';
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { COLORS } from '../theme';

interface YCCursorProps {
  x: number;
  y: number;
  /** Optional frame at which the cursor performs a tactile click */
  clickFrame?: number;
  opacity?: number;
  color?: string;
}

/**
 * Bold stylized arrow cursor (matching Flike's iconic arrow pointer) with optional click-ripple feedback.
 */
export const YCCursor: React.FC<YCCursorProps> = ({
  x,
  y,
  clickFrame,
  opacity = 1,
  color = COLORS.emerald,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const clickProgress =
    clickFrame !== undefined && frame >= clickFrame
      ? spring({
          frame: frame - clickFrame,
          fps,
          config: { damping: 14, stiffness: 260 },
        })
      : 0;

  const clickScale =
    clickFrame !== undefined && frame >= clickFrame && frame < clickFrame + 16
      ? interpolate(frame, [clickFrame, clickFrame + 6, clickFrame + 16], [1, 0.82, 1], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
        })
      : 1;

  const rippleRadius = interpolate(clickProgress, [0, 1], [6, 56]);
  const rippleOpacity =
    clickFrame !== undefined && frame >= clickFrame
      ? interpolate(frame, [clickFrame, clickFrame + 28], [0.65, 0], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
        })
      : 0;

  return (
    <div
      style={{
        position: 'absolute',
        left: x,
        top: y,
        opacity,
        pointerEvents: 'none',
        zIndex: 50,
      }}
    >
      {/* Click Ripple */}
      {rippleOpacity > 0.01 && (
        <div
          style={{
            position: 'absolute',
            left: -rippleRadius,
            top: -rippleRadius,
            width: rippleRadius * 2,
            height: rippleRadius * 2,
            borderRadius: '50%',
            border: `3.5px solid ${color}`,
            opacity: rippleOpacity,
          }}
        />
      )}

      {/* Crisp Bold Pointer */}
      <svg
        width="54"
        height="54"
        viewBox="0 0 48 48"
        fill="none"
        style={{
          transform: `scale(${clickScale})`,
          transformOrigin: '6px 6px',
          filter: 'drop-shadow(0 8px 14px rgba(18, 28, 22, 0.28))',
        }}
      >
        <path
          d="M7 5L40 20.5L24.5 25.5L19.5 41L7 5Z"
          fill={color}
          stroke="#ffffff"
          strokeWidth="3"
          strokeLinejoin="round"
        />
      </svg>
    </div>
  );
};

interface ConfettiBurstProps {
  x: number;
  y: number;
  startFrame: number;
}

const CONFETTI_COLORS = [
  COLORS.emerald,
  COLORS.emeraldBright,
  COLORS.indigo,
  COLORS.catScholarship,
  COLORS.catCompetition,
  '#34d399',
];

/**
 * Celebratory confetti burst triggered on cursor click (inspired by Flike 0:42).
 */
export const ConfettiBurst: React.FC<ConfettiBurstProps> = ({ x, y, startFrame }) => {
  const frame = useCurrentFrame();
  const local = frame - startFrame;
  if (local < 0 || local > 65) return null;

  const particles = Array.from({ length: 24 }, (_, i) => {
    const angle = (i / 24) * Math.PI * 2 + (i % 3) * 0.14;
    const speed = 130 + (i % 5) * 48;
    const t = local / 60;
    const px = Math.cos(angle) * speed * t * 1.35;
    const py = Math.sin(angle) * speed * t * 1.15 + 170 * t * t;
    const rot = (i * 42 + local * 9) % 360;
    const opacity = interpolate(local, [0, 8, 42, 65], [0, 1, 1, 0], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    });
    const isCircle = i % 3 === 0;
    const size = 9 + (i % 4) * 3;

    return {
      key: i,
      px,
      py,
      rot,
      opacity,
      isCircle,
      size,
      color: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
    };
  });

  return (
    <div
      style={{
        position: 'absolute',
        left: x,
        top: y,
        pointerEvents: 'none',
        zIndex: 45,
      }}
    >
      {particles.map((p) => (
        <div
          key={p.key}
          style={{
            position: 'absolute',
            transform: `translate(${p.px}px, ${p.py}px) rotate(${p.rot}deg)`,
            width: p.size,
            height: p.isCircle ? p.size : p.size * 0.55,
            borderRadius: p.isCircle ? '50%' : 3,
            backgroundColor: p.color,
            opacity: p.opacity,
          }}
        />
      ))}
    </div>
  );
};
