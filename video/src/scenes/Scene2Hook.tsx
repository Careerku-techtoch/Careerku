import React from 'react';
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { ConfusedStudentsRig } from '../components/ConfusedStudentsRig';
import { StudioBackdrop } from '../components/StudioBackdrop';
import { COLORS, EASE_OUT_EXPO, POPPINS_FONT, TEXT_SHADOW_SOFT } from '../theme';

/**
 * Opening Scene (0:00 - 0:07.5 | 450 frames @ 60fps):
 * Starts IMMEDIATELY with the Problem Hook!
 * - Illustrated sunlit university campus / library lounge background (soft depth-of-field blur, NO plain white!)
 * - Animated confused students rig CENTERED (head scratching, shrugging, blinking, floating icons)
 * - Clean BIG BOLD Poppins typography on LEFT & RIGHT
 */
export const Scene2Hook: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const enterOpacity = interpolate(frame, [0, 16], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const exitOpacity = interpolate(frame, [426, 450], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  // Left big bold question appears right away
  const leftTextIn = spring({
    frame: frame - 18,
    fps,
    config: { damping: 16, stiffness: 120 },
  });

  // Right big bold follow-up appears cleanly after ~2.3s
  const rightTextIn = spring({
    frame: frame - 155,
    fps,
    config: { damping: 16, stiffness: 120 },
  });

  return (
    <AbsoluteFill
      style={{
        fontFamily: POPPINS_FONT,
        opacity: enterOpacity * exitOpacity,
      }}
    >
      <StudioBackdrop variant="campus">
        {/* CENTER: Live Animated Confused Students Rig (anchored waist-up to bottom edge) */}
        <div
          style={{
            position: 'relative',
            transform: 'translateY(165px) scale(1.14)',
            zIndex: 2,
          }}
        >
          <ConfusedStudentsRig />
        </div>

        {/* LEFT: Big Bold Core Problem Headline (Pure Poppins, No Pills) */}
        <div
          style={{
            position: 'absolute',
            left: 72,
            top: 290,
            width: 495,
            opacity: leftTextIn,
            transform: `translateY(${interpolate(leftTextIn, [0, 1], [36, 0], { easing: EASE_OUT_EXPO })}px)`,
            fontSize: 56,
            fontWeight: 700,
            lineHeight: 1.15,
            letterSpacing: '-0.028em',
            color: COLORS.emeraldDeep,
            textShadow: TEXT_SHADOW_SOFT,
            zIndex: 4,
          }}
        >
          Hard to find
          <br />
          internships,
          <br />
          competitions,
          <br />
          &amp; scholarships?
        </div>

        {/* RIGHT: Big Bold Follow-Up Headline (Pure Poppins, No Pills) */}
        <div
          style={{
            position: 'absolute',
            right: 72,
            top: 390,
            width: 485,
            textAlign: 'right',
            opacity: rightTextIn,
            transform: `translateY(${interpolate(rightTextIn, [0, 1], [36, 0], { easing: EASE_OUT_EXPO })}px)`,
            fontSize: 56,
            fontWeight: 700,
            lineHeight: 1.15,
            letterSpacing: '-0.028em',
            color: COLORS.midnight,
            textShadow: TEXT_SHADOW_SOFT,
            zIndex: 4,
          }}
        >
          Lost in endless
          <br />
          chats &amp; feeds?
        </div>
      </StudioBackdrop>
    </AbsoluteFill>
  );
};
