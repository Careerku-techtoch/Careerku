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
import { PlatformLogo, type PlatformId } from '../components/PlatformLogo';
import { StudioBackdrop } from '../components/StudioBackdrop';
import {
  CARD_SHADOW_ELEVATED,
  CARD_SHADOW_SUBTLE,
  COLORS,
  EASE_IN_OUT_SMOOTH,
  EASE_OUT_EXPO,
  POPPINS_FONT,
  TEXT_SHADOW_SOFT,
} from '../theme';

interface RawSourceChip {
  id: string;
  app: PlatformId;
  color: string;
  label: string;
  startX: number;
  startY: number;
  delay: number;
}

const RAW_SOURCES: RawSourceChip[] = [
  { id: 's1', app: 'WA', color: '#25D366', label: 'WA Group 99+', startX: -720, startY: -290, delay: 6 },
  { id: 's2', app: 'IG', color: '#E1306C', label: 'IG Story Poster', startX: 720, startY: -280, delay: 12 },
  { id: 's3', app: 'TG', color: '#229ED9', label: 'Telegram Channel', startX: -750, startY: 40, delay: 18 },
  { id: 's4', app: 'LI', color: '#0A66C2', label: 'Job Feed Post', startX: 750, startY: 45, delay: 24 },
  { id: 's5', app: 'DC', color: '#5865F2', label: '#hackathon-info', startX: -650, startY: 310, delay: 30 },
  { id: 's6', app: 'EM', color: '#EA4335', label: 'Scholarship PDF', startX: 650, startY: 300, delay: 36 },
];

interface RealUICardSpec {
  id: string;
  stripeColor: string;
  initials: string;
  avatarBg: string;
  org: string;
  categoryLine: string;
  score: string;
  title: string;
  description: string;
  location: string;
  secondChip: string;
  isAiChip?: boolean;
  skillsMatched?: string;
  dueDate: string;
  daysTag: string;
  offsetX: number;
  delay: number;
}

/**
 * Exact 1:1 mirror of the 3 latest Careerku UI OpportunityCards requested by the user:
 *  - Djarum Foundation (87%)
 *  - Bank Central Asia (80%)
 *  - Bank Mandiri (78%)
 */
const REAL_UI_CARDS: RealUICardSpec[] = [
  {
    id: 'djarum',
    stripeColor: COLORS.catScholarship,
    initials: 'DJ',
    avatarBg: '#2c302e',
    org: 'Djarum Foundation',
    categoryLine: 'Scholarship • Hybrid',
    score: '87%',
    title: 'Djarum Beasiswa Plus — Beswan Djarum',
    description:
      'One-year merit scholarship paired with intensive Character Building, Leadership, and Nation Building training.',
    location: 'National (Partner Cam...',
    secondChip: 'Checklist Ready',
    dueDate: 'Due 30 December 2026',
    daysTag: 'D-31',
    offsetX: -480,
    delay: 146,
  },
  {
    id: 'bca',
    stripeColor: COLORS.catCompetition,
    initials: 'BC',
    avatarBg: '#2f5b7c',
    org: 'Bank Central Asia',
    categoryLine: 'Competition • Hybrid',
    score: '80%',
    title: 'BCA Finhacks AI — National Hackathon',
    description:
      '48-hour AI & financial analytics hackathon focused on youth financial literacy and inclusion.',
    location: 'Jakarta / Online',
    secondChip: 'Checklist Ready',
    skillsMatched: '2/4',
    dueDate: 'Due 22 December 2026',
    daysTag: 'D-23',
    offsetX: 0,
    delay: 162,
  },
  {
    id: 'mandiri',
    stripeColor: COLORS.indigo,
    initials: 'BM',
    avatarBg: '#284664',
    org: 'Bank Mandiri',
    categoryLine: 'Internship • On-site',
    score: '78%',
    title: 'Data Analyst & BI Intern',
    description:
      'Process digital banking datasets with SQL & Python and build executive KPI dashboards.',
    location: 'Central Jakarta',
    secondChip: 'AI Analysis Ready',
    isAiChip: true,
    skillsMatched: '2/4',
    dueDate: 'Due 20 December 2026',
    daysTag: 'D-21',
    offsetX: 480,
    delay: 178,
  },
];

const MiniCompassGauge: React.FC<{ score: string }> = ({ score }) => (
  <div
    style={{
      position: 'relative',
      width: 52,
      height: 52,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      flexShrink: 0,
    }}
  >
    <svg width="52" height="52" viewBox="0 0 48 48" fill="none">
      <circle cx="24" cy="24" r="15.5" stroke="#e2e5d8" strokeWidth="4" />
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
        fontSize: 12,
        fontWeight: 800,
        color: COLORS.charcoal,
        letterSpacing: '-0.03em',
      }}
    >
      {score}
    </span>
  </div>
);

/**
 * Scene 4 (7.5s = 450 frames @ 60fps):
 * "AI Scraper in Action: Chaos -> Exact Latest Careerku UI Cards -> Laptop Mockup Reveal"
 */
export const Scene4SolutionVideo: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const enterOpacity = interpolate(frame, [0, 14], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const hubPop = spring({
    frame: frame - 4,
    fps,
    config: { damping: 14, stiffness: 145 },
  });

  const meetIn = spring({
    frame: frame - 10,
    fps,
    config: { damping: 16, stiffness: 130 },
  });
  const meetOut = interpolate(frame, [118, 136], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const hubY = interpolate(frame, [124, 158], [30, -355], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: EASE_IN_OUT_SMOOTH,
  });

  const hubSizeScale = interpolate(frame, [124, 158], [1, 0.8], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: EASE_IN_OUT_SMOOTH,
  });

  const hubFadeOut = interpolate(frame, [320, 348], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const ring1 = (frame % 70) / 70;
  const ring2 = ((frame + 35) % 70) / 70;
  const ringsFade = interpolate(frame, [112, 142], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const word1 = spring({ frame: frame - 134, fps, config: { damping: 16, stiffness: 140 } });
  const word2 = spring({ frame: frame - 154, fps, config: { damping: 16, stiffness: 140 } });
  const word3 = spring({ frame: frame - 174, fps, config: { damping: 16, stiffness: 140 } });

  const beat2FadeOut = interpolate(frame, [315, 344], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const laptopEnter = spring({
    frame: frame - 344,
    fps,
    config: { damping: 16, stiffness: 105 },
  });

  return (
    <AbsoluteFill style={{ fontFamily: POPPINS_FONT, opacity: enterOpacity }}>
      <StudioBackdrop variant="sage">
        {/* BEAT 1 HEADLINE: "Meet Careerku." */}
        {frame < 145 && (
          <div
            style={{
              position: 'absolute',
              top: 170,
              opacity: meetIn * meetOut,
              transform: `translateY(${interpolate(meetIn, [0, 1], [28, 0], { easing: EASE_OUT_EXPO })}px)`,
              fontSize: 66,
              fontWeight: 700,
              letterSpacing: '-0.03em',
              color: COLORS.charcoal,
              textShadow: TEXT_SHADOW_SOFT,
              textAlign: 'center',
            }}
          >
            Meet <span style={{ color: COLORS.emerald }}>Careerku.</span>
          </div>
        )}

        {/* BEAT 1 RAW SOURCE CHIPS FLYING INTO CENTER HUB */}
        {frame < 150 &&
          RAW_SOURCES.map((src) => {
            const travel = interpolate(frame, [src.delay, src.delay + 62], [0, 1], {
              extrapolateLeft: 'clamp',
              extrapolateRight: 'clamp',
              easing: EASE_IN_OUT_SMOOTH,
            });
            const appear = interpolate(frame, [src.delay - 6, src.delay + 8], [0, 1], {
              extrapolateLeft: 'clamp',
              extrapolateRight: 'clamp',
            });
            const vanish = interpolate(travel, [0.78, 1], [1, 0], {
              extrapolateLeft: 'clamp',
              extrapolateRight: 'clamp',
            });
            const x = interpolate(travel, [0, 1], [src.startX, 0]);
            const y = interpolate(travel, [0, 1], [src.startY, 30]);
            const scale = interpolate(travel, [0, 0.7, 1], [1, 0.85, 0.25]);

            return (
              <div
                key={src.id}
                style={{
                  position: 'absolute',
                  transform: `translate(${x}px, ${y}px) scale(${scale})`,
                  opacity: appear * vanish,
                  backgroundColor: '#ffffff',
                  border: `1.5px solid ${COLORS.borderStrong}`,
                  borderRadius: 16,
                  padding: '12px 18px',
                  boxShadow: CARD_SHADOW_SUBTLE,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 12,
                  zIndex: 3,
                }}
              >
                <PlatformLogo app={src.app} size={34} />
                <span style={{ fontSize: 15, fontWeight: 600, color: COLORS.charcoal }}>
                  {src.label}
                </span>
              </div>
            );
          })}

        {/* PULSE RINGS */}
        {frame < 150 && (
          <div
            style={{
              position: 'absolute',
              transform: `translateY(${hubY}px)`,
              opacity: ringsFade,
              pointerEvents: 'none',
            }}
          >
            {[ring1, ring2].map((r, idx) => (
              <div
                key={idx}
                style={{
                  position: 'absolute',
                  left: '50%',
                  top: '50%',
                  width: interpolate(r, [0, 1], [160, 480]),
                  height: interpolate(r, [0, 1], [160, 480]),
                  transform: 'translate(-50%, -50%)',
                  borderRadius: '50%',
                  border: `2px solid ${COLORS.emerald}`,
                  opacity: interpolate(r, [0, 0.2, 1], [0, 0.28, 0]),
                }}
              />
            ))}
          </div>
        )}

        {/* BEAT 1 & 2 CENTER CAREERKU NEW LOGO HUB */}
        {frame < 355 && (
          <div
            style={{
              position: 'absolute',
              transform: `translateY(${hubY}px) scale(${hubPop * hubSizeScale})`,
              opacity: hubFadeOut,
              width: 160,
              height: 160,
              borderRadius: '50%',
              backgroundColor: '#ffffff',
              border: `1.5px solid ${COLORS.borderStrong}`,
              boxShadow: CARD_SHADOW_ELEVATED,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              zIndex: 8,
            }}
          >
            <CareerkuBrandMark size={84} />
          </div>
        )}

        {/* BEAT 2 KINETIC HEADLINE: "AI Scrapes. Filters. Verifies." */}
        {frame >= 128 && frame < 355 && (
          <div
            style={{
              position: 'absolute',
              top: 295,
              display: 'flex',
              alignItems: 'center',
              gap: 20,
              opacity: beat2FadeOut,
              zIndex: 6,
            }}
          >
            <span
              style={{
                opacity: word1,
                transform: `translateY(${interpolate(word1, [0, 1], [24, 0])}px)`,
                fontSize: 58,
                fontWeight: 700,
                color: COLORS.charcoal,
                letterSpacing: '-0.025em',
                textShadow: TEXT_SHADOW_SOFT,
              }}
            >
              AI Scrapes.
            </span>
            <span
              style={{
                opacity: word2,
                transform: `translateY(${interpolate(word2, [0, 1], [24, 0])}px)`,
                fontSize: 58,
                fontWeight: 700,
                color: COLORS.indigo,
                letterSpacing: '-0.025em',
                textShadow: TEXT_SHADOW_SOFT,
              }}
            >
              Filters.
            </span>
            <span
              style={{
                opacity: word3,
                transform: `translateY(${interpolate(word3, [0, 1], [24, 0])}px)`,
                fontSize: 58,
                fontWeight: 700,
                color: COLORS.emerald,
                letterSpacing: '-0.025em',
                textShadow: TEXT_SHADOW_SOFT,
              }}
            >
              Verifies.
            </span>
          </div>
        )}

        {/* BEAT 2: EXACT 3 LATEST CAREERKU OPPORTUNITY CARDS (Djarum / BCA / Bank Mandiri) */}
        {frame >= 140 && frame < 355 && (
          <div
            style={{
              position: 'absolute',
              top: 635,
              display: 'flex',
              justifyContent: 'center',
              alignItems: 'center',
              opacity: beat2FadeOut,
              zIndex: 5,
            }}
          >
            {REAL_UI_CARDS.map((card) => {
              const pop = spring({
                frame: frame - card.delay,
                fps,
                config: { damping: 14, stiffness: 135 },
              });
              const x = interpolate(pop, [0, 1], [0, card.offsetX]);
              const y = interpolate(pop, [0, 1], [-140, 0]);
              const scale = interpolate(pop, [0, 1], [0.45, 1]);

              return (
                <div
                  key={card.id}
                  style={{
                    position: 'absolute',
                    width: 452,
                    height: 356,
                    transform: `translate(${x}px, ${y}px) scale(${scale})`,
                    opacity: interpolate(pop, [0, 0.25], [0, 1], { extrapolateRight: 'clamp' }),
                    backgroundColor: '#fafaf6',
                    borderRadius: 22,
                    border: `1.5px solid ${COLORS.borderSubtle}`,
                    borderTop: `4px solid ${card.stripeColor}`,
                    padding: '22px 24px 20px',
                    boxShadow: CARD_SHADOW_ELEVATED,
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                    boxSizing: 'border-box',
                  }}
                >
                  <div>
                    {/* Top Row: Org Avatar + Name/Category | Compass Match Gauge */}
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        marginBottom: 14,
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                        <div
                          style={{
                            width: 38,
                            height: 38,
                            borderRadius: '50%',
                            backgroundColor: card.avatarBg,
                            color: '#ffffff',
                            fontSize: 13,
                            fontWeight: 700,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            flexShrink: 0,
                          }}
                        >
                          {card.initials}
                        </div>
                        <div>
                          <div style={{ fontSize: 13.5, fontWeight: 700, color: COLORS.charcoal }}>
                            {card.org}
                          </div>
                          <div style={{ fontSize: 12, fontWeight: 500, color: COLORS.slate }}>
                            {card.categoryLine}
                          </div>
                        </div>
                      </div>
                      <MiniCompassGauge score={card.score} />
                    </div>

                    {/* Title & Description */}
                    <div
                      style={{
                        fontSize: 16.5,
                        fontWeight: 700,
                        color: COLORS.charcoal,
                        letterSpacing: '-0.02em',
                        marginBottom: 7,
                        lineHeight: 1.25,
                      }}
                    >
                      {card.title}
                    </div>
                    <div
                      style={{
                        fontSize: 12.5,
                        color: COLORS.slate,
                        lineHeight: 1.48,
                        marginBottom: 14,
                      }}
                    >
                      {card.description}
                    </div>

                    {/* Location & Status Chips */}
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 10 }}>
                      <span
                        style={{
                          backgroundColor: '#f1f2ea',
                          border: `1px solid ${COLORS.borderSubtle}`,
                          color: COLORS.slate,
                          padding: '5px 11px',
                          borderRadius: 999,
                          fontSize: 11.5,
                          fontWeight: 500,
                        }}
                      >
                        📍 {card.location}
                      </span>
                      <span
                        style={{
                          backgroundColor: card.isAiChip ? COLORS.emeraldSoft : '#f1f2ea',
                          border: `1px solid ${card.isAiChip ? '#bcd6c9' : COLORS.borderSubtle}`,
                          color: card.isAiChip ? COLORS.emerald : COLORS.charcoal,
                          padding: '5px 11px',
                          borderRadius: 999,
                          fontSize: 11.5,
                          fontWeight: 600,
                        }}
                      >
                        {card.isAiChip ? `✦ ${card.secondChip}` : card.secondChip}
                      </span>
                    </div>

                    {/* Optional Core Skills Matched line */}
                    {card.skillsMatched && (
                      <div style={{ fontSize: 12, color: COLORS.slate }}>
                        <strong style={{ color: COLORS.charcoal }}>{card.skillsMatched}</strong> core
                        skills matched
                      </div>
                    )}
                  </div>

                  {/* Bottom Footer: Deadline + Dual Buttons */}
                  <div>
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        borderTop: `1px solid ${COLORS.borderSubtle}`,
                        paddingTop: 11,
                        marginBottom: 11,
                        fontSize: 12,
                      }}
                    >
                      <span style={{ color: COLORS.slate, fontWeight: 500 }}>{card.dueDate}</span>
                      <span style={{ color: COLORS.charcoal, fontWeight: 700 }}>{card.daysTag}</span>
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                      <div
                        style={{
                          backgroundColor: '#f1f2ea',
                          border: `1px solid ${COLORS.borderSubtle}`,
                          color: COLORS.charcoal,
                          borderRadius: 999,
                          padding: '9px 0',
                          textAlign: 'center',
                          fontSize: 12.5,
                          fontWeight: 600,
                        }}
                      >
                        View Details
                      </div>
                      <div
                        style={{
                          backgroundColor: '#222427',
                          color: '#ffffff',
                          borderRadius: 999,
                          padding: '9px 0',
                          textAlign: 'center',
                          fontSize: 12.5,
                          fontWeight: 600,
                        }}
                      >
                        Save &amp; Track
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* BEAT 3: REALISTIC 3D ANGLED MACBOOK LAPTOP REVEAL -> SEAMLESS HANDOFF TO WELCOME SCREEN */}
        {frame >= 338 && (
          <div
            style={{
              opacity: interpolate(laptopEnter, [0, 0.28], [0, 1], { extrapolateRight: 'clamp' }),
              transform: `translateY(${interpolate(laptopEnter, [0, 1], [155, 0])}px) scale(${interpolate(laptopEnter, [0, 1], [0.78, 1])})`,
              zIndex: 12,
            }}
          >
            <LaptopMockup
              rotateX={interpolate(laptopEnter, [0, 1], [22, 5])}
              rotateY={interpolate(laptopEnter, [0, 1], [-22, 14])}
              rotateZ={interpolate(laptopEnter, [0, 1], [-4, -1.8])}
              glareOffset={interpolate(laptopEnter, [0, 1], [-24, 10])}
            >
              <Img
                src={staticFile('welcome/welcome-hero.png')}
                style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'top center' }}
              />
            </LaptopMockup>
          </div>
        )}
      </StudioBackdrop>
    </AbsoluteFill>
  );
};
