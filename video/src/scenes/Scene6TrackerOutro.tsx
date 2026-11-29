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

  const laptopZoom = interpolate(frame, [0, 360], [1.0, 1.06], {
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

      {/* Realistic MacBook Laptop displaying Real Tracker -> Real Dashboard UI */}
      <div style={{ transform: `scale(${laptopZoom})` }}>
        <LaptopMockup>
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

      {/* Smooth Midnight Navy -> Forest Emerald Gradient Wipe Outro */}
      <AbsoluteFill
        style={{
          transform: `translateX(${wipeX}px)`,
          background: `linear-gradient(135deg, ${COLORS.midnight} 0%, ${COLORS.emerald} 100%)`,
          justifyContent: 'center',
          alignItems: 'center',
          padding: '0 140px',
          zIndex: 20,
        }}
      >
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            textAlign: 'center',
            gap: 24,
            opacity: outroContent,
            transform: `translateY(${interpolate(outroContent, [0, 1], [32, 0])}px)`,
          }}
        >
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 14,
              backgroundColor: 'rgba(255, 255, 255, 0.12)',
              border: '1px solid rgba(255, 255, 255, 0.24)',
              borderRadius: 999,
              padding: '12px 28px',
            }}
          >
            <CareerkuBrandMark size={36} inverted />
            <span style={{ fontSize: 25, fontWeight: 700, color: '#ffffff', letterSpacing: '-0.02em' }}>
              Careerku
            </span>
          </div>

          <div
            style={{
              fontSize: 74,
              fontWeight: 700,
              color: '#ffffff',
              letterSpacing: '-0.03em',
              lineHeight: 1.08,
            }}
          >
            One Hub. Every Opportunity.
          </div>

          <div
            style={{
              fontSize: 28,
              fontWeight: 500,
              color: COLORS.emeraldSoft,
              maxWidth: 880,
              lineHeight: 1.4,
            }}
          >
            AI-scraped internships, competitions &amp; scholarships — plus smart matching, skill gap
            coaching &amp; deadline tracking.
          </div>
        </div>
      </AbsoluteFill>
      </StudioBackdrop>
    </AbsoluteFill>
  );
};
