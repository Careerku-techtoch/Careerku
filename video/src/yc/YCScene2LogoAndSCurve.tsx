import React from 'react';
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { CareerkuBrandMark } from '../components/CareerkuBrandMark';
import { CARD_SHADOW_ELEVATED, COLORS, EASE_IN_OUT_SMOOTH, EASE_OUT_EXPO, POPPINS_FONT } from '../theme';
import { YCBackground } from './YCBackground';

/**
 * YC Scene 2 (9.3s = 558 frames @ 60fps):
 * Follows Flike 0:12-0:26:
 *  - Part A (0..185f): Crisp Careerku Compass Logo reveal on bright airy canvas
 *  - Part B (185..558f): 3-Node Multi-Color S-Curve Workflow Ribbon ("AI Scrape" -> "Smart Match" -> "Track & Apply")
 */
export const YCScene2LogoAndSCurve: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const enterOpacity = interpolate(frame, [0, 16], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const exitOpacity = interpolate(frame, [536, 558], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  // --- PART A: Clean Logo Reveal (0..185f) ---
  const arcProgress = interpolate(frame, [8, 42], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: EASE_OUT_EXPO,
  });
  const lockupShift = spring({ frame: frame - 36, fps, config: { damping: 16, stiffness: 120 } });
  const wordOpacity = interpolate(frame, [38, 56], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const partAOut = interpolate(frame, [160, 185], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  // --- PART B: 3-Node S-Curve Workflow (185..558f) ---
  const sLocal = frame - 185;
  const partBIn = interpolate(sLocal, [0, 18], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const ribbonProgress = interpolate(sLocal, [14, 185], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: EASE_IN_OUT_SMOOTH,
  });

  const ribbonLength = 1520;
  const ribbonOffset = interpolate(ribbonProgress, [0, 1], [ribbonLength, 0]);

  const nodes = [
    {
      x: 420,
      y: 520,
      color: COLORS.emerald,
      soft: COLORS.emeraldSoft,
      label: 'AI Scrape',
      delay: 32,
      icon: (
        <svg width="56" height="56" viewBox="0 0 24 24" fill="none" stroke={COLORS.emerald} strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="11" cy="11" r="8" />
          <path d="m21 21-4.3-4.3" />
          <path d="M11 7v4l2.5 2.5" />
        </svg>
      ),
    },
    {
      x: 960,
      y: 430,
      color: COLORS.indigo,
      soft: COLORS.indigoSoft,
      label: 'Smart Match',
      delay: 105,
      icon: (
        <svg width="56" height="56" viewBox="0 0 24 24" fill="none" stroke={COLORS.indigo} strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="12" cy="12" r="9" />
          <polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76" />
        </svg>
      ),
    },
    {
      x: 1500,
      y: 540,
      color: COLORS.catScholarship,
      soft: COLORS.catScholarshipSoft,
      label: 'Track & Apply',
      delay: 178,
      icon: (
        <svg width="56" height="56" viewBox="0 0 24 24" fill="none" stroke={COLORS.catScholarship} strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
          <path d="M9 11l3 3L22 4" />
          <path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11" />
        </svg>
      ),
    },
  ];

  return (
    <AbsoluteFill style={{ fontFamily: POPPINS_FONT, opacity: enterOpacity * exitOpacity }}>
      <YCBackground>
        {/* ================= PART A: CRISP LOGO REVEAL ================= */}
        {frame < 190 && (
          <AbsoluteFill
            style={{
              justifyContent: 'center',
              alignItems: 'center',
              opacity: partAOut,
            }}
          >
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 24,
                transform: `translateX(${interpolate(lockupShift, [0, 1], [105, 0])}px)`,
              }}
            >
              <CareerkuBrandMark
                size={112}
                arcProgress={arcProgress}
                sparkleStartFrame={24}
                frame={frame}
              />
              <div
                style={{
                  opacity: wordOpacity,
                  fontSize: 88,
                  fontWeight: 700,
                  color: COLORS.charcoal,
                  letterSpacing: '-0.03em',
                }}
              >
                Careerku
              </div>
            </div>
          </AbsoluteFill>
        )}

        {/* ================= PART B: MULTI-COLOR S-CURVE 3-NODE RIBBON ================= */}
        {frame >= 182 && (
          <AbsoluteFill style={{ opacity: partBIn }}>
            {/* Multi-Color Flowing S-Curve Ribbon (persis Flike 0:21) */}
            <svg
              width="1920"
              height="1080"
              viewBox="0 0 1920 1080"
              style={{ position: 'absolute', inset: 0 }}
            >
              <defs>
                <linearGradient id="yc-scurve-grad" x1="200" y1="540" x2="1720" y2="540" gradientUnits="userSpaceOnUse">
                  <stop offset="0%" stopColor={COLORS.emerald} />
                  <stop offset="50%" stopColor={COLORS.indigo} />
                  <stop offset="100%" stopColor={COLORS.catScholarship} />
                </linearGradient>
              </defs>
              {/* Soft glow ribbon under */}
              <path
                d="M 180 620 C 340 620, 420 520, 560 470 C 740 405, 840 410, 960 430 C 1140 460, 1260 580, 1500 540 C 1620 520, 1700 470, 1760 450"
                fill="none"
                stroke="url(#yc-scurve-grad)"
                strokeWidth="28"
                strokeLinecap="round"
                strokeOpacity="0.16"
                strokeDasharray={ribbonLength}
                strokeDashoffset={ribbonOffset}
              />
              {/* Crisp primary S-curve */}
              <path
                d="M 180 620 C 340 620, 420 520, 560 470 C 740 405, 840 410, 960 430 C 1140 460, 1260 580, 1500 540 C 1620 520, 1700 470, 1760 450"
                fill="none"
                stroke="url(#yc-scurve-grad)"
                strokeWidth="10"
                strokeLinecap="round"
                strokeDasharray={ribbonLength}
                strokeDashoffset={ribbonOffset}
              />
            </svg>

            {/* 3 Circular Elevated Icon Nodes */}
            {nodes.map((node) => {
              const pop = spring({
                frame: sLocal - node.delay,
                fps,
                config: { damping: 13, stiffness: 150 },
              });
              return (
                <div
                  key={node.label}
                  style={{
                    position: 'absolute',
                    left: node.x,
                    top: node.y,
                    transform: `translate(-50%, -50%) scale(${pop})`,
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    gap: 24,
                  }}
                >
                  <div
                    style={{
                      width: 164,
                      height: 164,
                      borderRadius: '50%',
                      backgroundColor: '#ffffff',
                      border: `4px solid ${node.soft}`,
                      boxShadow: CARD_SHADOW_ELEVATED,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    {node.icon}
                  </div>
                  <div
                    style={{
                      fontSize: 34,
                      fontWeight: 700,
                      color: node.color,
                      letterSpacing: '-0.02em',
                      whiteSpace: 'nowrap',
                    }}
                  >
                    {node.label}
                  </div>
                </div>
              );
            })}
          </AbsoluteFill>
        )}
      </YCBackground>
    </AbsoluteFill>
  );
};
