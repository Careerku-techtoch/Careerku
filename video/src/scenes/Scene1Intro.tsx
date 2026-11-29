import React from 'react';
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { CareerkuBrandMark } from '../components/CareerkuBrandMark';
import { StudioBackdrop } from '../components/StudioBackdrop';
import { COLORS, EASE_OUT_EXPO, POPPINS_FONT } from '../theme';

/**
 * Mid-Video Hero Brand Reveal (2.75s = 165 frames @ 60fps):
 * Positioned right in the MIDDLE of Versi 1 (after the Problem arc, right before the AI Scraper & Laptop Demo)
 * on a dramatic Deep Forest Emerald -> Midnight Navy spotlight backdrop.
 */
export const Scene1Intro: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const enterOpacity = interpolate(frame, [0, 14], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const arcProgress = interpolate(frame, [6, 36], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: EASE_OUT_EXPO,
  });

  const lockupShift = spring({
    frame: frame - 32,
    fps,
    config: { damping: 16, stiffness: 120 },
  });

  const wordmarkOpacity = interpolate(frame, [34, 50], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const wordmarkX = interpolate(frame, [34, 54], [-28, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: EASE_OUT_EXPO,
  });

  const taglineOpacity = interpolate(frame, [52, 70], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const taglineY = interpolate(frame, [52, 70], [14, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: EASE_OUT_EXPO,
  });

  const exitOpacity = interpolate(frame, [145, 165], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <AbsoluteFill style={{ fontFamily: POPPINS_FONT, opacity: enterOpacity * exitOpacity }}>
      <StudioBackdrop variant="emerald-dark">
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 20,
          }}
        >
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 22,
              transform: `translateX(${interpolate(lockupShift, [0, 1], [105, 0])}px)`,
            }}
          >
            <CareerkuBrandMark
              size={104}
              inverted
              arcProgress={arcProgress}
              sparkleStartFrame={24}
              frame={frame}
            />
            <div
              style={{
                opacity: wordmarkOpacity,
                transform: `translateX(${wordmarkX}px)`,
                fontSize: 82,
                fontWeight: 700,
                color: '#ffffff',
                letterSpacing: '-0.03em',
                lineHeight: 1,
              }}
            >
              Careerku
            </div>
          </div>

          <div
            style={{
              opacity: taglineOpacity,
              transform: `translateY(${taglineY}px)`,
              fontSize: 23,
              fontWeight: 600,
              color: COLORS.emeraldLogoLight,
              letterSpacing: '0.14em',
              textTransform: 'uppercase',
            }}
          >
            AI Opportunity Hub for Students
          </div>
        </div>
      </StudioBackdrop>
    </AbsoluteFill>
  );
};
