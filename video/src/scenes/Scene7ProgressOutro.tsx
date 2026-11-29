import React from 'react';
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { CareerkuBrandMark } from '../components/CareerkuBrandMark';
import { StudioBackdrop } from '../components/StudioBackdrop';
import {
  CARD_SHADOW_ELEVATED,
  COLORS,
  EASE_IN_OUT_SMOOTH,
  EASE_OUT_EXPO,
  POPPINS_FONT,
  TEXT_SHADOW_SOFT,
} from '../theme';

const COMPLETED_ITEMS = [
  {
    title: 'Interactive Web Prototype',
    desc: 'Welcome, Discover, Skill Gap, Tracker & Dashboard UI',
  },
  {
    title: 'Rule-Based Matching Engine',
    desc: 'Evaluates GPA, semester, major & technical skills',
  },
  {
    title: 'Client-Side Workspace Flow',
    desc: 'Interactive filtering, saving & document checklists',
  },
  {
    title: 'Curated Demo Dataset',
    desc: 'End-to-end flow across internships, competitions & scholarships',
  },
] as const;

const NEXT_STEP_ITEMS = [
  {
    title: 'Live Scraping & OCR Pipeline',
    desc: 'Automated ingestion from social feeds & event posters',
  },
  {
    title: 'Backend LLM Integration',
    desc: 'Real-time skill gap analysis & personalized roadmaps',
  },
  {
    title: 'Database & Authentication',
    desc: 'Persistent student accounts & cloud document sync',
  },
  {
    title: 'Campus Beta Testing',
    desc: 'Real-world validation & iteration with undergraduates',
  },
] as const;

/**
 * Scene 8 (16.0s = 960 frames @ 60fps):
 *  - 0:00–0:11.4 (0..685f): Honest Progress & Next Steps ("Completed" vs "To Be Developed")
 *  - 0:11.4–0:16.0 (685..960f): Warm Earth-Botanical Aurora Wipe Outro ("One Hub. Every Opportunity.")
 */
export const Scene7ProgressOutro: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const enterOpacity = interpolate(frame, [0, 16], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const titleIn = spring({
    frame: frame - 6,
    fps,
    config: { damping: 16, stiffness: 125 },
  });

  const leftCardIn = spring({
    frame: frame - 22,
    fps,
    config: { damping: 16, stiffness: 115 },
  });

  const rightCardIn = spring({
    frame: frame - 115,
    fps,
    config: { damping: 16, stiffness: 115 },
  });

  // Warm Earth-Botanical Aurora Wipe Outro starts at frame 685 (11.42s)
  const wipeProgress = interpolate(frame, [685, 733], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: EASE_IN_OUT_SMOOTH,
  });

  const wipeX = interpolate(wipeProgress, [0, 1], [1920, 0]);

  const outroContent = spring({
    frame: frame - 726,
    fps,
    config: { damping: 15, stiffness: 120 },
  });

  return (
    <AbsoluteFill style={{ fontFamily: POPPINS_FONT, opacity: enterOpacity }}>
      <StudioBackdrop variant="sage">
        <div
          style={{
            width: '100%',
            height: '100%',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '0 104px',
          }}
        >
          {/* Clean Centered Headline */}
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              marginBottom: 52,
              opacity: titleIn,
              transform: `translateY(${interpolate(titleIn, [0, 1], [28, 0], { easing: EASE_OUT_EXPO })}px)`,
            }}
          >
            <div
              style={{
                fontSize: 64,
                fontWeight: 700,
                lineHeight: 1.1,
                letterSpacing: '-0.03em',
                color: COLORS.midnight,
                textShadow: TEXT_SHADOW_SOFT,
              }}
            >
              Development Progress &amp;{' '}
              <span style={{ color: COLORS.emeraldDeep }}>Next Steps</span>
            </div>
          </div>

          {/* Two Clean Side-by-Side Cards: Completed vs Next Steps */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: '1fr 1fr',
              gap: 44,
              width: '100%',
              maxWidth: 1640,
            }}
          >
            {/* LEFT CARD: COMPLETED (Early Prototype) */}
            <div
              style={{
                opacity: leftCardIn,
                transform: `translateY(${interpolate(leftCardIn, [0, 1], [44, 0], { easing: EASE_OUT_EXPO })}px)`,
                backgroundColor: '#ffffff',
                borderRadius: 28,
                padding: '38px 42px',
                border: `1.5px solid ${COLORS.borderStrong}`,
                borderTop: `6px solid ${COLORS.emerald}`,
                boxShadow: CARD_SHADOW_ELEVATED,
                display: 'flex',
                flexDirection: 'column',
                gap: 26,
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                <div
                  style={{
                    width: 44,
                    height: 44,
                    borderRadius: 14,
                    backgroundColor: COLORS.emeraldSoft,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0,
                  }}
                >
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
                    <path
                      d="M5 13L9.5 17.5L19 7.5"
                      stroke={COLORS.emerald}
                      strokeWidth="3"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </div>
                <div
                  style={{
                    fontSize: 32,
                    fontWeight: 700,
                    color: COLORS.emeraldDeep,
                    letterSpacing: '-0.025em',
                  }}
                >
                  Completed
                </div>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
                {COMPLETED_ITEMS.map((item, idx) => {
                  const rowIn = spring({
                    frame: frame - (38 + idx * 14),
                    fps,
                    config: { damping: 16, stiffness: 130 },
                  });
                  return (
                    <div
                      key={item.title}
                      style={{
                        display: 'flex',
                        alignItems: 'flex-start',
                        gap: 16,
                        opacity: rowIn,
                        transform: `translateX(${interpolate(rowIn, [0, 1], [-18, 0])}px)`,
                      }}
                    >
                      <div
                        style={{
                          width: 28,
                          height: 28,
                          borderRadius: '50%',
                          backgroundColor: COLORS.emerald,
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          marginTop: 4,
                          flexShrink: 0,
                        }}
                      >
                        <svg width="15" height="15" viewBox="0 0 16 16" fill="none">
                          <path
                            d="M3.5 8.5L6.5 11.5L12.5 4.5"
                            stroke="#ffffff"
                            strokeWidth="2.3"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          />
                        </svg>
                      </div>
                      <div>
                        <div
                          style={{
                            fontSize: 23,
                            fontWeight: 700,
                            color: COLORS.charcoal,
                            letterSpacing: '-0.018em',
                            lineHeight: 1.25,
                          }}
                        >
                          {item.title}
                        </div>
                        <div
                          style={{
                            fontSize: 18,
                            fontWeight: 500,
                            color: COLORS.slate,
                            lineHeight: 1.38,
                            marginTop: 3,
                          }}
                        >
                          {item.desc}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* RIGHT CARD: NEXT STEPS (Remaining Development) */}
            <div
              style={{
                opacity: rightCardIn,
                transform: `translateY(${interpolate(rightCardIn, [0, 1], [44, 0], { easing: EASE_OUT_EXPO })}px)`,
                backgroundColor: '#ffffff',
                borderRadius: 28,
                padding: '38px 42px',
                border: `1.5px solid ${COLORS.borderStrong}`,
                borderTop: `6px solid ${COLORS.indigo}`,
                boxShadow: CARD_SHADOW_ELEVATED,
                display: 'flex',
                flexDirection: 'column',
                gap: 26,
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                <div
                  style={{
                    width: 44,
                    height: 44,
                    borderRadius: 14,
                    backgroundColor: COLORS.indigoSoft,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0,
                  }}
                >
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
                    <path
                      d="M5 12H19M19 12L13 6M19 12L13 18"
                      stroke={COLORS.indigo}
                      strokeWidth="2.8"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </div>
                <div
                  style={{
                    fontSize: 32,
                    fontWeight: 700,
                    color: COLORS.midnight,
                    letterSpacing: '-0.025em',
                  }}
                >
                  To Be Developed
                </div>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
                {NEXT_STEP_ITEMS.map((item, idx) => {
                  const rowIn = spring({
                    frame: frame - (132 + idx * 14),
                    fps,
                    config: { damping: 16, stiffness: 130 },
                  });
                  return (
                    <div
                      key={item.title}
                      style={{
                        display: 'flex',
                        alignItems: 'flex-start',
                        gap: 16,
                        opacity: rowIn,
                        transform: `translateX(${interpolate(rowIn, [0, 1], [18, 0])}px)`,
                      }}
                    >
                      <div
                        style={{
                          width: 28,
                          height: 28,
                          borderRadius: '50%',
                          backgroundColor: COLORS.indigoSoft,
                          border: `2px solid ${COLORS.indigo}`,
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          marginTop: 4,
                          flexShrink: 0,
                        }}
                      >
                        <div
                          style={{
                            width: 8,
                            height: 8,
                            borderRadius: '50%',
                            backgroundColor: COLORS.indigo,
                          }}
                        />
                      </div>
                      <div>
                        <div
                          style={{
                            fontSize: 23,
                            fontWeight: 700,
                            color: COLORS.charcoal,
                            letterSpacing: '-0.018em',
                            lineHeight: 1.25,
                          }}
                        >
                          {item.title}
                        </div>
                        <div
                          style={{
                            fontSize: 18,
                            fontWeight: 500,
                            color: COLORS.slate,
                            lineHeight: 1.38,
                            marginTop: 3,
                          }}
                        >
                          {item.desc}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        {/* Smooth Warm Earth-Botanical Aurora Wipe Outro */}
        <AbsoluteFill
          style={{
            transform: `translateX(${wipeX}px)`,
            boxShadow:
              wipeProgress > 0.01 && wipeProgress < 0.99
                ? '-24px 0 60px rgba(20, 40, 32, 0.16)'
                : undefined,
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
