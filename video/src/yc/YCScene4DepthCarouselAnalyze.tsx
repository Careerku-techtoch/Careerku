import React from 'react';
import {
  AbsoluteFill,
  Img,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { CARD_SHADOW_ELEVATED, COLORS, EASE_IN_OUT_SMOOTH, POPPINS_FONT } from '../theme';
import { YCBackground } from './YCBackground';
import { YCCursor } from './YCCursor';

/**
 * YC Scene 4 (8.5s = 510 frames @ 60fps):
 * Follows Flike 0:42-0:55:
 *  - 2.5D Depth-Layered Carousel: sibling Careerku pages softly blurred on left & right,
 *    while the center REAL `ui-analyze.png` (AI Skill Gap Analysis) glides sharp into hero macro focus
 *  - Bold animated cursor glides to the Detected Skill Gap chip (`Testing (Vitest/Jest) +`) and clicks!
 */
export const YCScene4DepthCarouselAnalyze: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const enterOpacity = interpolate(frame, [0, 16], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const exitOpacity = interpolate(frame, [488, 510], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  // Carousel slides subtly from right -> center
  const slideIn = spring({ frame: frame - 4, fps, config: { damping: 16, stiffness: 105 } });
  const offsetX = interpolate(slideIn, [0, 1], [180, 0]);

  // Macro zoom inside the active AI Skill Gap card toward Matched Skills & Detected Skill Gaps
  const innerZoom = interpolate(frame, [95, 230], [1.0, 1.32], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: EASE_IN_OUT_SMOOTH,
  });
  const innerPanX = interpolate(frame, [95, 230], [0, -110], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: EASE_IN_OUT_SMOOTH,
  });
  const innerPanY = interpolate(frame, [95, 230], [0, -165], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: EASE_IN_OUT_SMOOTH,
  });

  // Cursor moves onto the Testing (Vitest/Jest) gap chip and clicks at frame 295
  const cursorMove = interpolate(frame, [215, 288], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: EASE_IN_OUT_SMOOTH,
  });
  const cursorX = interpolate(cursorMove, [0, 1], [1480, 1185]);
  const cursorY = interpolate(cursorMove, [0, 1], [280, 745]);
  const cursorOpacity = interpolate(frame, [205, 225], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const titleIn = spring({ frame: frame - 18, fps, config: { damping: 16, stiffness: 130 } });

  return (
    <AbsoluteFill style={{ fontFamily: POPPINS_FONT, opacity: enterOpacity * exitOpacity }}>
      <YCBackground>
        {/* Minimal Clean Top Title (3 words only, zero pills) */}
        <div
          style={{
            position: 'absolute',
            top: 46,
            opacity: titleIn,
            transform: `translateY(${interpolate(titleIn, [0, 1], [20, 0])}px)`,
            fontSize: 44,
            fontWeight: 700,
            color: COLORS.charcoal,
            letterSpacing: '-0.025em',
            zIndex: 25,
          }}
        >
          AI <span style={{ color: COLORS.emerald }}>Skill Gap</span> Analysis
        </div>

        {/* Left Sibling Screen (Blurred 2.5D Depth) */}
        <div
          style={{
            position: 'absolute',
            width: 1020,
            height: 640,
            borderRadius: 24,
            overflow: 'hidden',
            transform: `translate(${-740 + offsetX * 0.6}px, 34px) scale(0.84)`,
            filter: 'blur(6px)',
            opacity: 0.45,
            border: `1.5px solid ${COLORS.borderSubtle}`,
            zIndex: 2,
          }}
        >
          <Img
            src={staticFile('ui-discover.png')}
            style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'top' }}
          />
        </div>

        {/* Right Sibling Screen (Blurred 2.5D Depth) */}
        <div
          style={{
            position: 'absolute',
            width: 1020,
            height: 640,
            borderRadius: 24,
            overflow: 'hidden',
            transform: `translate(${740 + offsetX * 0.6}px, 34px) scale(0.84)`,
            filter: 'blur(6px)',
            opacity: 0.45,
            border: `1.5px solid ${COLORS.borderSubtle}`,
            zIndex: 2,
          }}
        >
          <Img
            src={staticFile('ui-tracker.png')}
            style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'top' }}
          />
        </div>

        {/* Center Hero Sharp Screen: REAL `ui-analyze.png` */}
        <div
          style={{
            width: 1260,
            height: 785,
            borderRadius: 28,
            overflow: 'hidden',
            backgroundColor: '#ffffff',
            border: `2px solid ${COLORS.borderStrong}`,
            boxShadow: CARD_SHADOW_ELEVATED,
            transform: `translate(${offsetX}px, 34px)`,
            zIndex: 12,
          }}
        >
          <Img
            src={staticFile('ui-analyze.png')}
            style={{
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              objectPosition: 'top center',
              transform: `scale(${innerZoom}) translate(${innerPanX}px, ${innerPanY}px)`,
              transformOrigin: '60% 72%',
            }}
          />
        </div>

        <YCCursor x={cursorX} y={cursorY} clickFrame={295} opacity={cursorOpacity} />
      </YCBackground>
    </AbsoluteFill>
  );
};
