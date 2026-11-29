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
import { ConfettiBurst, YCCursor } from './YCCursor';

/**
 * YC Scene 3 (9.0s = 540 frames @ 60fps):
 * Follows Flike 0:26-0:42:
 *  - Floating 2.5D UI viewport (no hardware chrome) with blurred background depth card
 *  - Macro zoom directly into Careerku's REAL `ui-discover.png` (GoTo Financial 93% card)
 *  - Bold animated arrow cursor glides to the card button & clicks -> triggers celebratory Confetti Burst!
 */
export const YCScene3MacroUIDiscover: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const enter = spring({ frame: frame - 4, fps, config: { damping: 16, stiffness: 110 } });
  const exitOpacity = interpolate(frame, [516, 540], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  // Macro camera zoom smoothly into the center GoTo Financial 93% card
  const macroZoom = interpolate(frame, [70, 210], [1.0, 1.48], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: EASE_IN_OUT_SMOOTH,
  });
  const panX = interpolate(frame, [70, 210], [0, 12], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: EASE_IN_OUT_SMOOTH,
  });
  const panY = interpolate(frame, [70, 210], [0, -145], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: EASE_IN_OUT_SMOOTH,
  });

  // Animated Arrow Cursor glides directly onto the "Saved" button and clicks at frame 275
  const cursorMove = interpolate(frame, [185, 265], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: EASE_IN_OUT_SMOOTH,
  });
  const cursorX = interpolate(cursorMove, [0, 1], [1560, 1085]);
  const cursorY = interpolate(cursorMove, [0, 1], [860, 710]);
  const cursorOpacity = interpolate(frame, [175, 195], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <AbsoluteFill style={{ fontFamily: POPPINS_FONT, opacity: exitOpacity }}>
      <YCBackground>
        {/* Soft-blurred background UI sheet for 2.5D depth-of-field */}
        <div
          style={{
            position: 'absolute',
            width: 1180,
            height: 740,
            borderRadius: 28,
            overflow: 'hidden',
            transform: 'translate(-220px, 40px) scale(0.86)',
            filter: 'blur(7px)',
            opacity: 0.42,
            border: `1.5px solid ${COLORS.borderSubtle}`,
          }}
        >
          <Img
            src={staticFile('ui-dashboard.png')}
            style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'top' }}
          />
        </div>

        {/* Hero Floating 2.5D Discover UI Card (Macro Zooming) */}
        <div
          style={{
            width: 1320,
            height: 825,
            borderRadius: 28,
            overflow: 'hidden',
            backgroundColor: '#ffffff',
            border: `2px solid ${COLORS.borderSubtle}`,
            boxShadow: CARD_SHADOW_ELEVATED,
            transform: `scale(${interpolate(enter, [0, 1], [0.9, 1])})`,
            position: 'relative',
            zIndex: 10,
          }}
        >
          <Img
            src={staticFile('ui-discover.png')}
            style={{
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              objectPosition: 'top center',
              transform: `scale(${macroZoom}) translate(${panX}px, ${panY}px)`,
              transformOrigin: '50% 62%',
            }}
          />
        </div>

        {/* Bold Animated Arrow Cursor + Confetti Burst directly on the button (Flike 0:42 signature!) */}
        <YCCursor x={cursorX} y={cursorY} clickFrame={275} opacity={cursorOpacity} />
        <ConfettiBurst x={1085} y={710} startFrame={275} />
      </YCBackground>
    </AbsoluteFill>
  );
};
