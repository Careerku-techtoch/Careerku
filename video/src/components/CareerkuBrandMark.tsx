import React, { useId } from 'react';
import { interpolate, spring, useVideoConfig } from 'remotion';
import { COLORS } from '../theme';

interface CareerkuBrandMarkProps {
  size?: number;
  inverted?: boolean;
  /** Progress 0..1 for drawing the C arc; defaults to 1 (static) */
  arcProgress?: number;
  /** Frame delay for compass needle pop-in; if omitted needle is static at scale 1 */
  sparkleStartFrame?: number;
  frame?: number;
}

/**
 * Exact new Careerku platform logo (from frontend/src/components/CareerkuLogo.tsx):
 * Open Geometric "C" Arc + Forest Green Compass Needle (#059669 -> #10B981).
 */
export const CareerkuBrandMark: React.FC<CareerkuBrandMarkProps> = ({
  size = 64,
  inverted = false,
  arcProgress = 1,
  sparkleStartFrame,
  frame = 0,
}) => {
  const gradId = useId();
  const { fps } = useVideoConfig();
  const arcColor = inverted ? '#FFFFFF' : COLORS.charcoal;

  const arcLength = 74;
  const dashOffset = interpolate(arcProgress, [0, 1], [arcLength, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const needleSpring =
    sparkleStartFrame !== undefined
      ? spring({
          frame: frame - sparkleStartFrame,
          fps,
          config: { damping: 12, stiffness: 185, mass: 0.7 },
        })
      : 1;

  const needleRotate = interpolate(needleSpring, [0, 1], [-35, 0]);

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 48 48"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <defs>
        <linearGradient id={gradId} x1="24" y1="24" x2="41" y2="7" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor={inverted ? '#10B981' : '#059669'} />
          <stop offset="100%" stopColor={inverted ? '#34D399' : '#10B981'} />
        </linearGradient>
      </defs>

      {/* Open Geometric "C" Arc */}
      <path
        d="M 26.8 12 A 14.5 14.5 0 1 0 35.8 26.4"
        stroke={arcColor}
        strokeWidth="5.8"
        strokeLinecap="butt"
        strokeDasharray={arcLength}
        strokeDashoffset={dashOffset}
      />

      {/* Forest Green Compass Needle (Primary Tip + Tail Accent) */}
      <g
        style={{
          transformOrigin: '28px 20px',
          transform: `scale(${needleSpring}) rotate(${needleRotate}deg)`,
        }}
      >
        <polygon points="41,7 34.5,20 28,13.5" fill={`url(#${gradId})`} />
        <polygon
          points="24,24 28,13.5 34.5,20"
          fill={inverted ? '#10B981' : '#059669'}
          fillOpacity="0.45"
        />
      </g>
    </svg>
  );
};
