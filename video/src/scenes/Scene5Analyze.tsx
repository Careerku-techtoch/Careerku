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
import { COLORS, POPPINS_FONT } from '../theme';

/**
 * Scene 6 (8.5s = 510 frames @ 60fps):
 * Real updated Careerku AI Analysis UI (`ui-analyze.png`) inside the MacBook Laptop Mockup,
 * shifted smoothly to the left while 3-line Poppins kinetic copy lands on the right.
 */
export const Scene5Analyze: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Slide laptop cleanly from center to left half in dynamic 3D keynote angle facing right-side copy
  const slideLeft = spring({
    frame: frame - 4,
    fps,
    config: { damping: 15, stiffness: 105 },
  });

  const laptopX = interpolate(slideLeft, [0, 1], [0, -325]);
  const laptopScale = interpolate(slideLeft, [0, 1], [1.0, 0.86]);

  // Continuous lively 3D camera orbit & subtle floating bob so laptop never feels static
  const orbitY = Math.sin(frame * 0.036) * 4.2;
  const orbitX = Math.cos(frame * 0.03) * 1.8;
  const floatY = Math.sin(frame * 0.048) * 7;

  const rotateY = interpolate(slideLeft, [0, 1], [14, 19.5]) + orbitY;
  const rotateX = interpolate(slideLeft, [0, 1], [4.5, 5.2]) + orbitX;
  const rotateZ = interpolate(slideLeft, [0, 1], [-1.6, -2.0]) + Math.sin(frame * 0.032) * 0.7;

  // Smooth macro zoom on the real AI Analysis UI inside the screen
  const screenZoom = interpolate(frame, [32, 480], [1.0, 1.09], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  // Right-side stacked Poppins kinetic lines
  const line1 = spring({ frame: frame - 52, fps, config: { damping: 16, stiffness: 130 } });
  const line2 = spring({ frame: frame - 128, fps, config: { damping: 16, stiffness: 130 } });
  const line3 = spring({ frame: frame - 204, fps, config: { damping: 16, stiffness: 130 } });

  const exitFade = interpolate(frame, [486, 510], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <AbsoluteFill
      style={{
        fontFamily: POPPINS_FONT,
        opacity: exitFade,
      }}
    >
      <StudioBackdrop variant="sage">
      {/* Left: Realistic 3D-Angled MacBook Laptop displaying Real AI Analysis UI */}
      <div
        style={{
          transform: `translate(${laptopX}px, ${floatY}px) scale(${laptopScale})`,
          transformOrigin: 'center center',
        }}
      >
        <LaptopMockup
          screenWidth={1088}
          screenHeight={680}
          rotateX={rotateX}
          rotateY={rotateY}
          rotateZ={rotateZ}
          glareOffset={Math.sin(frame * 0.028) * 16}
        >
          <Img
            src={staticFile('ui-analyze.png')}
            style={{
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              objectPosition: 'top center',
              transform: `scale(${screenZoom})`,
              transformOrigin: '60% 62%',
            }}
          />
        </LaptopMockup>
      </div>

      {/* Right Side: Clean 3-Line Kinetic Copy (Poppins) */}
      <div
        style={{
          position: 'absolute',
          right: 78,
          width: 655,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'flex-start',
          gap: 14,
        }}
      >
        <div
          style={{
            opacity: line1,
            transform: `translateY(${interpolate(line1, [0, 1], [28, 0])}px)`,
            fontSize: 48,
            fontWeight: 500,
            color: COLORS.slate,
            letterSpacing: '-0.02em',
            lineHeight: 1.12,
          }}
        >
          More Than Just Listings.
        </div>

        <div
          style={{
            opacity: line2,
            transform: `translateY(${interpolate(line2, [0, 1], [28, 0])}px)`,
            fontSize: 58,
            fontWeight: 700,
            color: COLORS.emerald,
            letterSpacing: '-0.025em',
            lineHeight: 1.12,
          }}
        >
          Spot Your Skill Gaps.
        </div>

        <div
          style={{
            opacity: line3,
            transform: `translateY(${interpolate(line3, [0, 1], [28, 0])}px)`,
            fontSize: 58,
            fontWeight: 700,
            color: COLORS.midnight,
            letterSpacing: '-0.025em',
            lineHeight: 1.12,
          }}
        >
          Build What Matters.
        </div>
      </div>
      </StudioBackdrop>
    </AbsoluteFill>
  );
};
