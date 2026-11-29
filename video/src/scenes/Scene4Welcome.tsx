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

const DOC_WIDTH = 1440;
const SCREEN_WIDTH = 1088;
const SCREEN_HEIGHT = 680;
const DOC_SCALE = SCREEN_WIDTH / DOC_WIDTH; // 0.75556 (exact 16:10 match to 1440x900 capture)

/**
 * Scene 5 (9.0s = 540 frames @ 60fps):
 * Real Careerku Welcome Screen (`WelcomePage.tsx` from c159766) scrolling live inside the 3D MacBook!
 *  - Seamless 3D handoff from Scene4SolutionVideo Beat 3 (+14deg Y, 5deg X, -1.8deg Z)
 *  - Authentic GSAP-style scroll-triggered reveals as each band enters the viewport:
 *      1. Hero ("Match Smarter. Grow Faster.") with parallax scroll-out
 *      2. About section rising smoothly into view
 *      3. Feature Bento Cards popping up with subtle scale
 *      4. How It Works Row 1 sliding in from LEFT & Row 2 sliding in from RIGHT
 *      5. Student Voices rising up -> cursor clicks "Open Careerku Workspace ->" -> seamless crossfade to Discover UI!
 *  - Seamless 3D handoff into Scene4Discover (+14deg Y, 5deg X, -1.8deg Z)
 */
export const Scene4Welcome: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Piecewise smooth weighted scrollY (in 1440x900 native document coordinates)
  // Holds briefly on Hero -> glides through About/Features -> pauses softly on Process -> settles on Voices/CTA
  const seg1 = interpolate(frame, [62, 195], [0, 825], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: EASE_IN_OUT_SMOOTH,
  });
  const seg2 = interpolate(frame, [205, 345], [0, 865], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: EASE_IN_OUT_SMOOTH,
  });
  const seg3 = interpolate(frame, [355, 445], [0, 625], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: EASE_IN_OUT_SMOOTH,
  });
  const scrollY = seg1 + seg2 + seg3; // 0 -> 2315 px
  const scrollProgress = Math.min(1, scrollY / 2315);

  // Scroll-triggered reveal factors (0 -> 1 right as each section enters the 900px viewport!)
  const aboutReveal = interpolate(scrollY, [160, 560], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: EASE_OUT_EXPO,
  });

  const featuresReveal = interpolate(scrollY, [480, 920], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: EASE_OUT_EXPO,
  });

  const processHeaderReveal = interpolate(scrollY, [820, 1180], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: EASE_OUT_EXPO,
  });

  // Exact directional row reveals from WelcomePage.tsx: Row 1 from LEFT, Row 2 from RIGHT!
  const processRow1Reveal = interpolate(scrollY, [980, 1380], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: EASE_OUT_EXPO,
  });

  const processRow2Reveal = interpolate(scrollY, [1320, 1730], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: EASE_OUT_EXPO,
  });

  const voicesReveal = interpolate(scrollY, [1740, 2190], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: EASE_OUT_EXPO,
  });

  // Hero subtle parallax as page scrolls away
  const heroParallaxY = Math.min(110, scrollY * 0.14);
  const heroFade = interpolate(scrollY, [0, 820], [1, 0.35], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  // Sleek animated cursor glides to "Open Careerku Workspace ->" button and clicks it (frames 442..498)
  const cursorEnter = interpolate(frame, [438, 474], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: EASE_OUT_EXPO,
  });
  const cursorOpacity =
    interpolate(frame, [436, 448], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }) *
    interpolate(frame, [502, 520], [1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const clickPulse = interpolate(frame, [476, 483, 492], [1, 0.84, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const rippleProgress = interpolate(frame, [478, 504], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: EASE_OUT_EXPO,
  });

  // Target button coordinates inside 1088x680 screen when scrollY = 2315:
  // voices band starts at docY = 2606 -> screenY = (2606 - 2315) * 0.75556 = ~220px
  // "Open Careerku Workspace ->" button sits in bottom of left card around docX=195, docY=3045 -> screen(148, 551)
  const cursorX = interpolate(cursorEnter, [0, 1], [540, 152]);
  const cursorY = interpolate(cursorEnter, [0, 1], [430, 548]);

  // Smooth crossfade inside laptop screen into ui-discover.png right after the click (frames 492..534)
  const discoverFadeIn = interpolate(frame, [492, 534], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: EASE_IN_OUT_SMOOTH,
  });

  // Dynamic 3D MacBook camera motion: starts & ends at (+14deg, 5deg, -1.8deg) for seamless handoffs!
  const camSweep1 = interpolate(frame, [40, 260], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: EASE_IN_OUT_SMOOTH,
  });
  const camSweep2 = interpolate(frame, [285, 520], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: EASE_IN_OUT_SMOOTH,
  });

  const floatY = Math.sin(frame * 0.048) * 6;
  const rotateY =
    interpolate(camSweep1, [0, 1], [14, -12]) + interpolate(camSweep2, [0, 1], [0, 26]);
  const rotateX =
    interpolate(camSweep1, [0, 1], [5, 3.4]) + interpolate(camSweep2, [0, 1], [0, 1.6]);
  const rotateZ =
    interpolate(camSweep1, [0, 1], [-1.8, 1.6]) + interpolate(camSweep2, [0, 1], [0, -3.4]);
  const laptopScale =
    interpolate(camSweep1, [0, 1], [1.0, 1.055]) + interpolate(camSweep2, [0, 1], [0, -0.055]);

  // Left vertical 90-degree label ("Welcome to Careerku")
  const leftLabelIn = spring({
    frame: frame - 14,
    fps,
    config: { damping: 16, stiffness: 130 },
  });
  const leftLabelOut = interpolate(frame, [475, 515], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <AbsoluteFill style={{ fontFamily: POPPINS_FONT }}>
      <StudioBackdrop variant="sage">
        {/* Left 90-degree Vertical Label */}
        <div
          style={{
            position: 'absolute',
            left: 142,
            transform: `translate(-50%, ${interpolate(leftLabelIn, [0, 1], [65, 0])}px) rotate(-90deg)`,
            opacity: leftLabelIn * leftLabelOut,
            fontSize: 40,
            fontWeight: 700,
            color: COLORS.emerald,
            letterSpacing: '-0.02em',
            whiteSpace: 'nowrap',
          }}
        >
          Explore Careerku
        </div>

        {/* Realistic 3D-Angled MacBook displaying live auto-scrolling Welcome Screen */}
        <div style={{ transform: `translateY(${floatY}px) scale(${laptopScale})` }}>
          <LaptopMockup
            screenWidth={SCREEN_WIDTH}
            screenHeight={SCREEN_HEIGHT}
            rotateX={rotateX}
            rotateY={rotateY}
            rotateZ={rotateZ}
            glareOffset={interpolate(camSweep1, [0, 1], [10, -14]) + interpolate(camSweep2, [0, 1], [0, 16])}
          >
            <div
              style={{
                position: 'relative',
                width: SCREEN_WIDTH,
                height: SCREEN_HEIGHT,
                backgroundColor: '#ffffff',
                overflow: 'hidden',
              }}
            >
              {/* Scaled 1440px-wide Welcome Page Document with GSAP-faithful Scroll Reveals */}
              <div
                style={{
                  position: 'absolute',
                  top: 0,
                  left: 0,
                  width: DOC_WIDTH,
                  height: 3350,
                  backgroundColor: '#ffffff',
                  transformOrigin: 'top left',
                  transform: `scale(${DOC_SCALE}) translateY(${-scrollY}px)`,
                }}
              >
                {/* 1. HERO SECTION (y = 0, h = 900) */}
                <div
                  style={{
                    position: 'absolute',
                    top: 0,
                    left: 0,
                    width: DOC_WIDTH,
                    height: 900,
                    overflow: 'hidden',
                  }}
                >
                  <Img
                    src={staticFile('welcome/welcome-hero.png')}
                    style={{
                      width: DOC_WIDTH,
                      height: 900,
                      objectFit: 'cover',
                      transform: `translateY(${heroParallaxY}px)`,
                      opacity: heroFade,
                    }}
                  />
                </div>

                {/* 2. ABOUT SECTION (y = 900, h = 426) — rises cleanly on scroll */}
                <div
                  style={{
                    position: 'absolute',
                    top: 900,
                    left: 0,
                    width: DOC_WIDTH,
                    height: 426,
                    opacity: aboutReveal,
                    transform: `translateY(${interpolate(aboutReveal, [0, 1], [56, 0])}px)`,
                  }}
                >
                  <Img
                    src={staticFile('welcome/welcome-about.png')}
                    style={{ width: DOC_WIDTH, height: 426, display: 'block' }}
                  />
                </div>

                {/* 3. FEATURE BENTO CARDS (y = 1314, h = 355) — rises + subtle scale pop */}
                <div
                  style={{
                    position: 'absolute',
                    top: 1314,
                    left: 0,
                    width: DOC_WIDTH,
                    height: 355,
                    opacity: featuresReveal,
                    transform: `translateY(${interpolate(featuresReveal, [0, 1], [68, 0])}px) scale(${interpolate(featuresReveal, [0, 1], [0.95, 1])})`,
                  }}
                >
                  <Img
                    src={staticFile('welcome/welcome-features.png')}
                    style={{ width: DOC_WIDTH, height: 355, display: 'block' }}
                  />
                </div>

                {/* 4A. PROCESS HEADER (y = 1657, h = 199) */}
                <div
                  style={{
                    position: 'absolute',
                    top: 1657,
                    left: 0,
                    width: DOC_WIDTH,
                    height: 199,
                    opacity: processHeaderReveal,
                    transform: `translateY(${interpolate(processHeaderReveal, [0, 1], [44, 0])}px)`,
                  }}
                >
                  <Img
                    src={staticFile('welcome/welcome-process-header.png')}
                    style={{ width: DOC_WIDTH, height: 199, display: 'block' }}
                  />
                </div>

                {/* 4B. PROCESS ROW 1 (y = 1858, h = 336) — slides in from LEFT */}
                <div
                  style={{
                    position: 'absolute',
                    top: 1858,
                    left: 0,
                    width: DOC_WIDTH,
                    height: 336,
                    opacity: processRow1Reveal,
                    transform: `translateX(${interpolate(processRow1Reveal, [0, 1], [-96, 0])}px) scale(${interpolate(processRow1Reveal, [0, 1], [0.97, 1])})`,
                  }}
                >
                  <Img
                    src={staticFile('welcome/welcome-process-row1.png')}
                    style={{ width: DOC_WIDTH, height: 336, display: 'block' }}
                  />
                </div>

                {/* 4C. PROCESS ROW 2 (y = 2194, h = 336) — slides in from RIGHT */}
                <div
                  style={{
                    position: 'absolute',
                    top: 2194,
                    left: 0,
                    width: DOC_WIDTH,
                    height: 336,
                    opacity: processRow2Reveal,
                    transform: `translateX(${interpolate(processRow2Reveal, [0, 1], [96, 0])}px) scale(${interpolate(processRow2Reveal, [0, 1], [0.97, 1])})`,
                  }}
                >
                  <Img
                    src={staticFile('welcome/welcome-process-row2.png')}
                    style={{ width: DOC_WIDTH, height: 336, display: 'block' }}
                  />
                </div>

                {/* 5. STUDENT VOICES + CTA (y = 2606, h = 592) — rises smoothly */}
                <div
                  style={{
                    position: 'absolute',
                    top: 2606,
                    left: 0,
                    width: DOC_WIDTH,
                    height: 592,
                    opacity: voicesReveal,
                    transform: `translateY(${interpolate(voicesReveal, [0, 1], [62, 0])}px) scale(${interpolate(voicesReveal, [0, 1], [0.96, 1])})`,
                  }}
                >
                  <Img
                    src={staticFile('welcome/welcome-voices.png')}
                    style={{ width: DOC_WIDTH, height: 592, display: 'block' }}
                  />
                </div>
              </div>

              {/* Authentic Top Emerald Scroll Progress Bar (mirrors [data-gsap="scroll-progress"]) */}
              {scrollProgress > 0.005 && discoverFadeIn < 0.95 && (
                <div
                  style={{
                    position: 'absolute',
                    top: 0,
                    left: 0,
                    width: `${scrollProgress * 100}%`,
                    height: 4,
                    background: `linear-gradient(90deg, ${COLORS.emerald}, ${COLORS.emeraldBright})`,
                    opacity: 1 - discoverFadeIn,
                    zIndex: 8,
                  }}
                />
              )}

              {/* Subtle Click Ripple + Crisp Pointer Cursor clicking "Open Careerku Workspace ->" */}
              {cursorOpacity > 0.01 && (
                <>
                  {rippleProgress > 0 && rippleProgress < 1 && (
                    <div
                      style={{
                        position: 'absolute',
                        left: cursorX,
                        top: cursorY,
                        width: interpolate(rippleProgress, [0, 1], [12, 76]),
                        height: interpolate(rippleProgress, [0, 1], [12, 76]),
                        transform: 'translate(-50%, -50%)',
                        borderRadius: '50%',
                        border: `3px solid ${COLORS.emeraldBright}`,
                        opacity: interpolate(rippleProgress, [0, 0.2, 1], [0, 0.85, 0]),
                        zIndex: 10,
                        pointerEvents: 'none',
                      }}
                    />
                  )}
                  <div
                    style={{
                      position: 'absolute',
                      left: cursorX,
                      top: cursorY,
                      opacity: cursorOpacity,
                      transform: `scale(${clickPulse})`,
                      transformOrigin: '4px 4px',
                      filter: 'drop-shadow(0 6px 12px rgba(0, 0, 0, 0.28))',
                      zIndex: 11,
                      pointerEvents: 'none',
                    }}
                  >
                    <svg width="32" height="36" viewBox="0 0 28 32" fill="none">
                      <path
                        d="M3 2.5L24 16.5L14.5 18.2L19 28L14.8 29.8L10.3 20.1L3.5 26.2L3 2.5Z"
                        fill="#181a18"
                        stroke="#ffffff"
                        strokeWidth="2.4"
                        strokeLinejoin="round"
                      />
                    </svg>
                  </div>
                </>
              )}

              {/* Seamless Crossfade into Discover UI right after clicking Workspace CTA */}
              {discoverFadeIn > 0.005 && (
                <Img
                  src={staticFile('ui-discover.png')}
                  style={{
                    position: 'absolute',
                    inset: 0,
                    width: '100%',
                    height: '100%',
                    objectFit: 'cover',
                    objectPosition: 'top center',
                    opacity: discoverFadeIn,
                    zIndex: 12,
                  }}
                />
              )}
            </div>
          </LaptopMockup>
        </div>
      </StudioBackdrop>
    </AbsoluteFill>
  );
};
