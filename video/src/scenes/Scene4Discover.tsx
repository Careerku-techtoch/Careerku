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
import {
  CARD_SHADOW_ELEVATED,
  COLORS,
  EASE_OUT_EXPO,
  POPPINS_FONT,
} from '../theme';

/**
 * Scene 5 (9.0s = 540 frames @ 60fps):
 * Real updated Careerku Discover UI (`ui-discover.png`) inside a photorealistic MacBook Laptop Mockup.
 *  - Left 90deg label: "AI-Scraped & Verified"
 *  - Smooth zoom-in on the laptop, then an elevated earth-botanical GoTo Financial Match Card pops out
 *  - Right 90deg label: "Matched to Your Profile"
 */
export const Scene4Discover: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const laptopScale = interpolate(frame, [0, 220], [1, 1.055], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: EASE_OUT_EXPO,
  });

  // Left vertical label ("AI-Scraped & Verified")
  const leftLabelProgress = spring({
    frame: frame - 14,
    fps,
    config: { damping: 16, stiffness: 130 },
  });
  const leftLabelFadeOut = interpolate(frame, [215, 248], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  // Floating Pop-Out Match Card (frame 235+)
  const popOut = spring({
    frame: frame - 235,
    fps,
    config: { damping: 14, stiffness: 118 },
  });

  // Right vertical label ("Matched to Your Profile")
  const rightLabelProgress = spring({
    frame: frame - 258,
    fps,
    config: { damping: 16, stiffness: 130 },
  });

  const screenDim = interpolate(popOut, [0, 1], [1, 0.4]);

  return (
    <AbsoluteFill
      style={{
        fontFamily: POPPINS_FONT,
      }}
    >
      <StudioBackdrop variant="sage">
      {/* Left 90-degree Vertical Label */}
      <div
        style={{
          position: 'absolute',
          left: 142,
          transform: `translate(-50%, ${interpolate(leftLabelProgress, [0, 1], [65, 0])}px) rotate(-90deg)`,
          opacity: leftLabelProgress * leftLabelFadeOut,
          fontSize: 40,
          fontWeight: 700,
          color: COLORS.emerald,
          letterSpacing: '-0.02em',
          whiteSpace: 'nowrap',
        }}
      >
        AI-Scraped &amp; Verified
      </div>

      {/* Right 90-degree Vertical Label */}
      <div
        style={{
          position: 'absolute',
          right: 142,
          transform: `translate(50%, ${interpolate(rightLabelProgress, [0, 1], [-65, 0])}px) rotate(90deg)`,
          opacity: rightLabelProgress,
          fontSize: 40,
          fontWeight: 700,
          color: COLORS.midnight,
          letterSpacing: '-0.02em',
          whiteSpace: 'nowrap',
        }}
      >
        Matched to Your Profile
      </div>

      {/* Realistic MacBook Laptop displaying Real 2x Retina Discover UI */}
      <div style={{ transform: `scale(${laptopScale})`, position: 'relative' }}>
        <LaptopMockup>
          <div style={{ width: '100%', height: '100%', opacity: screenDim }}>
            <Img
              src={staticFile('ui-discover.png')}
              style={{
                width: '100%',
                height: '100%',
                objectFit: 'cover',
                objectPosition: 'top center',
              }}
            />
          </div>
        </LaptopMockup>

        {/* Elevated Pop-Out Opportunity Card (exact new Earth-Botanical card design + 93% compass gauge!) */}
        {popOut > 0.01 && (
          <div
            style={{
              position: 'absolute',
              left: '50%',
              top: '48%',
              width: 610,
              transform: `translate(-50%, -50%) scale(${interpolate(popOut, [0, 1], [0.82, 1.15])})`,
              opacity: interpolate(popOut, [0, 0.25], [0, 1], { extrapolateRight: 'clamp' }),
              backgroundColor: '#ffffff',
              borderRadius: 24,
              padding: 28,
              border: `1.5px solid ${COLORS.borderStrong}`,
              borderTop: `5px solid ${COLORS.indigo}`,
              boxShadow: CARD_SHADOW_ELEVATED,
              zIndex: 20,
            }}
          >
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: 18,
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                <div
                  style={{
                    width: 46,
                    height: 46,
                    borderRadius: '50%',
                    backgroundColor: COLORS.emerald,
                    color: '#ffffff',
                    fontSize: 15,
                    fontWeight: 700,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  GT
                </div>
                <div>
                  <div style={{ fontSize: 17, fontWeight: 700, color: COLORS.charcoal }}>
                    GoTo Financial
                  </div>
                  <div style={{ fontSize: 13, color: COLORS.slate, fontWeight: 500 }}>
                    Internship • Hybrid • South Jakarta
                  </div>
                </div>
              </div>

              {/* New Careerku 93% Compass Match Gauge */}
              <div
                style={{
                  position: 'relative',
                  width: 62,
                  height: 62,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <svg width="62" height="62" viewBox="0 0 48 48" fill="none">
                  <path
                    d="M 26.8 10 A 15.5 15.5 0 1 0 36.8 26.5"
                    stroke={COLORS.charcoal}
                    strokeWidth="4.2"
                    strokeLinecap="round"
                  />
                  <polygon points="43,6 35.5,19 29.5,13" fill="#059669" />
                </svg>
                <span
                  style={{
                    position: 'absolute',
                    fontSize: 14,
                    fontWeight: 800,
                    color: COLORS.charcoal,
                    letterSpacing: '-0.03em',
                  }}
                >
                  93%
                </span>
              </div>
            </div>

            <div
              style={{
                fontSize: 20,
                fontWeight: 700,
                color: COLORS.charcoal,
                marginBottom: 8,
                letterSpacing: '-0.02em',
              }}
            >
              Software Engineer Intern (Frontend)
            </div>
            <div style={{ fontSize: 13.5, color: COLORS.slate, lineHeight: 1.5, marginBottom: 18 }}>
              Build large-scale fintech web interfaces with React, TypeScript, and modern
              accessibility standards.
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 18 }}>
              <span
                style={{
                  backgroundColor: COLORS.bgSubtle,
                  color: COLORS.charcoal,
                  padding: '6px 14px',
                  borderRadius: 999,
                  fontSize: 12,
                  fontWeight: 600,
                }}
              >
                5/6 core skills matched
              </span>
              <span
                style={{
                  backgroundColor: COLORS.emeraldSoft,
                  color: COLORS.emerald,
                  padding: '6px 14px',
                  borderRadius: 999,
                  fontSize: 12,
                  fontWeight: 700,
                }}
              >
                ✦ AI Analysis Ready
              </span>
            </div>

            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                borderTop: `1px solid ${COLORS.borderSubtle}`,
                paddingTop: 14,
              }}
            >
              <span style={{ fontSize: 12.5, fontWeight: 600, color: COLORS.slate }}>
                Due 15 December 2026
              </span>
              <span
                style={{
                  backgroundColor: COLORS.emeraldSoft,
                  color: COLORS.emerald,
                  padding: '6px 16px',
                  borderRadius: 999,
                  fontSize: 12.5,
                  fontWeight: 700,
                }}
              >
                ✓ Saved to Tracker
              </span>
            </div>
          </div>
        )}
      </div>
      </StudioBackdrop>
    </AbsoluteFill>
  );
};
