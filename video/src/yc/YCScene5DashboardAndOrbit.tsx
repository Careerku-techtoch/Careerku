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
import { CareerkuBrandMark } from '../components/CareerkuBrandMark';
import { CARD_SHADOW_ELEVATED, COLORS, EASE_IN_OUT_SMOOTH, POPPINS_FONT } from '../theme';
import { YCBackground } from './YCBackground';
import { YCCursor } from './YCCursor';

const HAPPY_ORBIT_NODES = [
  { label: '99%', bg: COLORS.catCompetitionSoft, fg: COLORS.catCompetition, radius: 260, angle: -0.7 },
  { label: '93%', bg: COLORS.indigoSoft, fg: COLORS.indigo, radius: 260, angle: 1.4 },
  { label: '✓', bg: COLORS.emeraldSoft, fg: COLORS.emerald, radius: 260, angle: 3.5 },
  { label: 'CV ✓', bg: '#ffffff', fg: COLORS.charcoal, radius: 375, angle: 0.4 },
  { label: '100%', bg: COLORS.catScholarshipSoft, fg: COLORS.catScholarship, radius: 375, angle: 2.3 },
  { label: 'Applied', bg: COLORS.emerald, fg: '#ffffff', radius: 375, angle: 4.5 },
];

/**
 * YC Scene 5 (7.5s = 450 frames @ 60fps):
 * Follows Flike 0:55-1:08:
 *  - Part A (0..265f): Floating REAL `ui-tracker.png` crossfading into REAL `ui-dashboard.png` with live cursor glide
 *  - Part B (255..450f): Pulls back to bright positive concentric orbital rings (happy resolution!)
 */
export const YCScene5DashboardAndOrbit: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const enterOpacity = interpolate(frame, [0, 16], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const exitOpacity = interpolate(frame, [428, 450], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  // Part A: Tracker -> Unified Dashboard crossfade
  const dashOpacity = interpolate(frame, [120, 150], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const partAOut = interpolate(frame, [242, 268], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const partAScale = interpolate(frame, [240, 270], [1, 0.82], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: EASE_IN_OUT_SMOOTH,
  });

  // Smooth cursor glide across checklist & dashboard cards
  const cursorT = interpolate(frame, [20, 225], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: EASE_IN_OUT_SMOOTH,
  });
  const cursorX = interpolate(cursorT, [0, 0.5, 1], [660, 1280, 960]);
  const cursorY = interpolate(cursorT, [0, 0.5, 1], [700, 620, 510]);

  // Part B: Positive Resolution Orbit (255..450f)
  const bLocal = frame - 255;
  const partBIn = interpolate(bLocal, [0, 22], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const hubPop = spring({ frame: bLocal - 8, fps, config: { damping: 14, stiffness: 140 } });
  const textBIn = spring({ frame: bLocal - 24, fps, config: { damping: 16, stiffness: 125 } });

  return (
    <AbsoluteFill style={{ fontFamily: POPPINS_FONT, opacity: enterOpacity * exitOpacity }}>
      <YCBackground showRings={frame >= 250} ringOpacity={partBIn}>
        {/* ================= PART A: TRACKER -> DASHBOARD ================= */}
        {frame < 275 && (
          <AbsoluteFill
            style={{
              justifyContent: 'center',
              alignItems: 'center',
              opacity: partAOut,
              transform: `scale(${partAScale})`,
            }}
          >
            <div
              style={{
                position: 'absolute',
                top: 46,
                fontSize: 44,
                fontWeight: 700,
                color: COLORS.charcoal,
                letterSpacing: '-0.025em',
              }}
            >
              {dashOpacity < 0.5 ? (
                <>
                  Track Every <span style={{ color: COLORS.emerald }}>Deadline</span>
                </>
              ) : (
                <>
                  One Unified <span style={{ color: COLORS.emerald }}>Workspace</span>
                </>
              )}
            </div>

            <div
              style={{
                width: 1280,
                height: 800,
                borderRadius: 28,
                overflow: 'hidden',
                backgroundColor: '#ffffff',
                border: `2px solid ${COLORS.borderStrong}`,
                boxShadow: CARD_SHADOW_ELEVATED,
                transform: 'translateY(34px)',
                position: 'relative',
              }}
            >
              <Img
                src={staticFile('ui-tracker.png')}
                style={{
                  position: 'absolute',
                  inset: 0,
                  width: '100%',
                  height: '100%',
                  objectFit: 'cover',
                  objectPosition: 'top center',
                }}
              />
              <Img
                src={staticFile('ui-dashboard.png')}
                style={{
                  position: 'absolute',
                  inset: 0,
                  width: '100%',
                  height: '100%',
                  objectFit: 'cover',
                  objectPosition: 'top center',
                  opacity: dashOpacity,
                }}
              />
            </div>

            <YCCursor x={cursorX} y={cursorY} clickFrame={82} />
          </AbsoluteFill>
        )}

        {/* ================= PART B: POSITIVE RESOLUTION ORBIT ================= */}
        {frame >= 250 && (
          <AbsoluteFill
            style={{
              justifyContent: 'center',
              alignItems: 'center',
              opacity: partBIn,
            }}
          >
            {HAPPY_ORBIT_NODES.map((n, i) => {
              const pop = spring({
                frame: bLocal - (10 + i * 7),
                fps,
                config: { damping: 13, stiffness: 165 },
              });
              const angle = n.angle + bLocal * (i % 2 === 0 ? 0.008 : -0.006);
              const x = Math.cos(angle) * n.radius;
              const y = Math.sin(angle) * n.radius - 36;
              return (
                <div
                  key={n.label}
                  style={{
                    position: 'absolute',
                    transform: `translate(${x}px, ${y}px) scale(${pop})`,
                    minWidth: 102,
                    height: 102,
                    padding: '0 22px',
                    borderRadius: 999,
                    backgroundColor: n.bg,
                    color: n.fg,
                    border: '4px solid #ffffff',
                    boxShadow: CARD_SHADOW_ELEVATED,
                    fontSize: 26,
                    fontWeight: 800,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    letterSpacing: '-0.02em',
                  }}
                >
                  {n.label}
                </div>
              );
            })}

            {/* Center Careerku Compass Badge */}
            <div
              style={{
                width: 210,
                height: 210,
                borderRadius: '50%',
                backgroundColor: '#ffffff',
                border: `4px solid ${COLORS.emeraldSoft}`,
                boxShadow: CARD_SHADOW_ELEVATED,
                transform: `translateY(-36px) scale(${hubPop})`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <CareerkuBrandMark size={112} />
            </div>

            <div
              style={{
                position: 'absolute',
                bottom: 72,
                opacity: textBIn,
                transform: `translateY(${interpolate(textBIn, [0, 1], [24, 0])}px)`,
                fontSize: 48,
                fontWeight: 700,
                color: COLORS.charcoal,
                letterSpacing: '-0.025em',
              }}
            >
              Apply with <span style={{ color: COLORS.emerald }}>total clarity.</span>
            </div>
          </AbsoluteFill>
        )}
      </YCBackground>
    </AbsoluteFill>
  );
};
