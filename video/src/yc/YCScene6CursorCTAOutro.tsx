import React from 'react';
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { CareerkuBrandMark } from '../components/CareerkuBrandMark';
import { COLORS, EASE_IN_OUT_SMOOTH, POPPINS_FONT } from '../theme';
import { YCBackground } from './YCBackground';
import { ConfettiBurst, YCCursor } from './YCCursor';

/**
 * YC Scene 6 (5.0s = 300 frames @ 60fps):
 * Exact Flike 1:11 Outro CTA:
 *  - Bright airy white-to-mint background
 *  - Centered Careerku Compass Logo + bold wordmark
 *  - Elevated Forest Emerald CTA pill button ("Start exploring free") clicked by the bold arrow cursor + subtle confetti
 *  - Clean domain placeholder ("careerku.app") underneath
 */
export const YCScene6CursorCTAOutro: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const enterOpacity = interpolate(frame, [0, 18], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const logoIn = spring({ frame: frame - 8, fps, config: { damping: 15, stiffness: 130 } });
  const btnIn = spring({ frame: frame - 28, fps, config: { damping: 14, stiffness: 140 } });
  const urlIn = spring({ frame: frame - 46, fps, config: { damping: 15, stiffness: 130 } });

  // Cursor glides in from lower-right to click the CTA button at frame 118
  const cursorT = interpolate(frame, [62, 114], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: EASE_IN_OUT_SMOOTH,
  });
  const cursorX = interpolate(cursorT, [0, 1], [1340, 1085]);
  const cursorY = interpolate(cursorT, [0, 1], [860, 610]);
  const cursorOpacity = interpolate(frame, [56, 72], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const btnPress =
    frame >= 118 && frame < 138
      ? interpolate(frame, [118, 125, 138], [1, 0.94, 1.03], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
        })
      : frame >= 138
        ? 1.03
        : 1;

  return (
    <AbsoluteFill style={{ fontFamily: POPPINS_FONT, opacity: enterOpacity }}>
      <YCBackground>
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 44,
          }}
        >
          {/* Logo Lockup */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 24,
              opacity: logoIn,
              transform: `translateY(${interpolate(logoIn, [0, 1], [24, 0])}px)`,
            }}
          >
            <CareerkuBrandMark size={108} />
            <span
              style={{
                fontSize: 88,
                fontWeight: 700,
                color: COLORS.charcoal,
                letterSpacing: '-0.03em',
              }}
            >
              Careerku
            </span>
          </div>

          {/* Interactive CTA Pill Button */}
          <div
            style={{
              opacity: btnIn,
              transform: `scale(${btnIn * btnPress})`,
              backgroundColor: COLORS.emerald,
              color: '#ffffff',
              padding: '24px 66px',
              borderRadius: 18,
              fontSize: 34,
              fontWeight: 600,
              letterSpacing: '-0.015em',
              boxShadow: '0 22px 44px -10px rgba(30, 86, 64, 0.42)',
            }}
          >
            Start exploring free
          </div>

          {/* Domain Placeholder */}
          <div
            style={{
              opacity: urlIn,
              transform: `translateY(${interpolate(urlIn, [0, 1], [16, 0])}px)`,
              fontSize: 30,
              fontWeight: 500,
              color: COLORS.slate,
              letterSpacing: '-0.01em',
            }}
          >
            careerku.app
          </div>
        </div>

        <YCCursor x={cursorX} y={cursorY} clickFrame={118} opacity={cursorOpacity} />
        <ConfettiBurst x={1085} y={610} startFrame={118} />
      </YCBackground>
    </AbsoluteFill>
  );
};
