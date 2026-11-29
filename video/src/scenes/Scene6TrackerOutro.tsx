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
import { LaptopMockup } from '../components/LaptopMockup';
import { StudioBackdrop } from '../components/StudioBackdrop';
import { COLORS, EASE_IN_OUT_SMOOTH, EASE_OUT_EXPO, POPPINS_FONT } from '../theme';

/**
 * Scene 7 (10.5s = 630 frames @ 60fps):
 *  - 0:00–0:03.2 (0..195f): Real `ui-tracker.png` inside MacBook Laptop Mockup ("Plus • Smart Tracker")
 *  - 0:03.2–0:06.2 (195..375f): Smooth crossfade inside laptop screen to Real `ui-dashboard.png` ("All In One Workspace")
 *  - 0:06.2–0:10.5 (375..630f): Midnight Navy -> Forest Emerald Gradient Wipe Outro with NEW Compass Logo
 */
export const Scene6TrackerOutro: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Energetic 3D entrance swoop (Tracker) -> dramatic 3D pivot swing on crossfade to Unified Dashboard!
  const enterSweep = spring({
    frame: frame - 2,
    fps,
    config: { damping: 15, stiffness: 95 },
  });
  const dashboardPivot = interpolate(frame, [188, 268], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: EASE_IN_OUT_SMOOTH,
  });

  const floatY = Math.sin(frame * 0.048) * 6;
  const microSway = Math.sin(frame * 0.032) * 1.8;

  const rotateY =
    interpolate(enterSweep, [0, 1], [18, -14]) +
    interpolate(dashboardPivot, [0, 1], [0, 28]) +
    microSway;
  const rotateX =
    interpolate(enterSweep, [0, 1], [9, 4]) +
    interpolate(dashboardPivot, [0, 1], [0, 2.2]);
  const rotateZ =
    interpolate(enterSweep, [0, 1], [-2.5, 1.8]) +
    interpolate(dashboardPivot, [0, 1], [0, -3.6]);

  const laptopZoom =
    interpolate(enterSweep, [0, 1], [0.92, 1.03]) +
    interpolate(frame, [0, 360], [0, 0.06], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
      easing: EASE_OUT_EXPO,
    });

  // Left vertical label switches smoothly from Tracker to Unified Dashboard
  const label1In = spring({ frame: frame - 14, fps, config: { damping: 16, stiffness: 130 } });
  const label1Out = interpolate(frame, [185, 210], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const label2In = spring({ frame: frame - 210, fps, config: { damping: 16, stiffness: 130 } });

  // Crossfade inside laptop screen from Tracker -> Unified Dashboard
  const dashboardOpacity = interpolate(frame, [195, 225], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  // Gradient Wipe Outro starts at frame 370 (6.17s) and holds cleanly for 4.33s until frame 630
  const wipeProgress = interpolate(frame, [370, 418], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: EASE_IN_OUT_SMOOTH,
  });

  const wipeX = interpolate(wipeProgress, [0, 1], [1920, 0]);

  const outroContent = spring({
    frame: frame - 412,
    fps,
    config: { damping: 15, stiffness: 120 },
  });

  return (
    <AbsoluteFill
      style={{
        fontFamily: POPPINS_FONT,
      }}
    >
      <StudioBackdrop variant="sage">
      {/* Left 90-degree Vertical Label 1: Smart Tracker */}
      <div
        style={{
          position: 'absolute',
          left: 142,
          opacity: label1In * label1Out,
          transform: 'translate(-50%, 0) rotate(-90deg)',
          fontSize: 40,
          fontWeight: 700,
          color: COLORS.emerald,
          letterSpacing: '-0.02em',
          whiteSpace: 'nowrap',
        }}
      >
        Plus • Smart Tracker
      </div>

      {/* Left 90-degree Vertical Label 2: Unified Dashboard */}
      {frame >= 205 && (
        <div
          style={{
            position: 'absolute',
            left: 142,
            opacity: label2In,
            transform: 'translate(-50%, 0) rotate(-90deg)',
            fontSize: 40,
            fontWeight: 700,
            color: COLORS.midnight,
            letterSpacing: '-0.02em',
            whiteSpace: 'nowrap',
          }}
        >
          One Unified Workspace
        </div>
      )}

      {/* Realistic 3D-Pivoting MacBook Laptop displaying Real Tracker -> Real Dashboard UI */}
      <div style={{ transform: `translateY(${floatY}px) scale(${laptopZoom})` }}>
        <LaptopMockup
          rotateX={rotateX}
          rotateY={rotateY}
          rotateZ={rotateZ}
          glareOffset={interpolate(dashboardPivot, [0, 1], [-12, 22])}
        >
          <div style={{ position: 'relative', width: '100%', height: '100%' }}>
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
                opacity: dashboardOpacity,
              }}
            />
          </div>
        </LaptopMockup>
      </div>

      {/* Smooth Warm Earth-Botanical Aurora Wipe Outro (matches brand reveal tone 100%!) */}
      <AbsoluteFill
        style={{
          transform: `translateX(${wipeX}px)`,
          boxShadow: wipeProgress > 0.01 && wipeProgress < 0.99 ? '-24px 0 60px rgba(20, 40, 32, 0.16)' : undefined,
          zIndex: 20,
        }}
      >
        <StudioBackdrop variant="aurora-light">
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              textAlign: 'center',
              gap: 24,
              padding: '0 140px',
              opacity: outroContent,
              transform: `translateY(${interpolate(outroContent, [0, 1], [32, 0])}px)`,
            }}
          >
            {/* Clean Careerku Brand Lockup (Original Forest Emerald Compass Mark) */}
            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 16,
                marginBottom: 4,
              }}
            >
              <CareerkuBrandMark size={64} />
              <span
                style={{
                  fontSize: 48,
                  fontWeight: 700,
                  color: COLORS.emeraldDeep,
                  letterSpacing: '-0.03em',
                  lineHeight: 1,
                }}
              >
                Careerku
              </span>
            </div>

            <div
              style={{
                fontSize: 76,
                fontWeight: 800,
                color: COLORS.midnight,
                letterSpacing: '-0.03em',
                lineHeight: 1.08,
              }}
            >
              One Hub.{' '}
              <span style={{ color: COLORS.emeraldDeep }}>Every Opportunity.</span>
            </div>

            <div
              style={{
                fontSize: 30,
                fontWeight: 500,
                color: COLORS.slate,
                maxWidth: 920,
                lineHeight: 1.42,
                letterSpacing: '-0.015em',
              }}
            >
              Verified internships, competitions, and scholarships with smart matching,
              skill gap coaching, and deadline tracking.
            </div>
          </div>
        </StudioBackdrop>
      </AbsoluteFill>
      </StudioBackdrop>
    </AbsoluteFill>
  );
};
