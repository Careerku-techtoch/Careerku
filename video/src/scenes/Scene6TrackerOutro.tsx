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
import { LaptopMockup } from '../components/LaptopMockup';
import { StudioBackdrop } from '../components/StudioBackdrop';
import { COLORS, EASE_IN_OUT_SMOOTH, EASE_OUT_EXPO, POPPINS_FONT } from '../theme';

/**
 * Scene 7 (6.5s = 390 frames @ 60fps):
 *  - 0:00–0:03.2 (0..195f): Real `ui-tracker.png` inside 3D MacBook ("Plus • Smart Tracker")
 *  - 0:03.2–0:06.5 (195..390f): 3D pivot swing + crossfade to Real `ui-dashboard.png` ("One Unified Workspace")
 *  Hands off smoothly into Scene7ProgressOutro (Completed vs To Be Developed + Aurora Outro).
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

  const exitOpacity = interpolate(frame, [366, 390], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <AbsoluteFill
      style={{
        fontFamily: POPPINS_FONT,
        opacity: exitOpacity,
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
      </StudioBackdrop>
    </AbsoluteFill>
  );
};
