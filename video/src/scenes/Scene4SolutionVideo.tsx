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
  app: string;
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

interface CleanCardSpec {
  category: string;
  stripeColor: string;
  initials: string;
  accent: string;
  org: string;
  title: string;
  meta: string;
  score: string;
  offsetX: number;
  delay: number;
}

const CLEAN_CARDS: CleanCardSpec[] = [
  {
    category: 'Competition',
    stripeColor: COLORS.catCompetition,
    initials: 'GM',
    accent: '#9f7b4f',
    org: 'Kemendikbudristek',
    title: 'GEMASTIK XIX — Software Eng.',
    meta: 'National Finals • Checklist Ready',
    score: '99%',
    offsetX: -415,
    delay: 148,
  },
  {
    category: 'Internship',
    stripeColor: COLORS.indigo,
    initials: 'GT',
    accent: '#1e5640',
    org: 'GoTo Financial',
    title: 'Software Engineer Intern (FE)',
    meta: 'South Jakarta • AI Analysis Ready',
    score: '93%',
    offsetX: 0,
    delay: 164,
  },
  {
    category: 'Scholarship',
    stripeColor: COLORS.catScholarship,
    initials: 'BI',
    accent: '#28527a',
    org: 'Bank Indonesia',
    title: 'GenBI Regular S1 Scholarship',
    meta: 'Monthly Stipend • Leadership',
    score: '93%',
    offsetX: 415,
    delay: 180,
  },
];

/**
 * Scene 4 (7.5s = 450 frames @ 60fps):
 * "AI Scraper in Action: Chaos -> Earth-Botanical Verified Cards -> Laptop Mockup Reveal"
 *  - Beat 1 (0..140f): Scattered raw sources fly into the new Forest Green Compass Needle Careerku Hub
 *  - Beat 2 (135..330f): "AI Scrapes. Filters. Verifies." + 3 structured earth-botanical cards
 *  - Beat 3 (330..450f): Smooth reveal of the realistic MacBook Laptop Mockup opening onto real Discover UI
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

  const hubY = interpolate(frame, [124, 158], [30, -275], {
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

  // Beat 2 kinetic words
  const word1 = spring({ frame: frame - 134, fps, config: { damping: 16, stiffness: 140 } });
  const word2 = spring({ frame: frame - 154, fps, config: { damping: 16, stiffness: 140 } });
  const word3 = spring({ frame: frame - 174, fps, config: { damping: 16, stiffness: 140 } });

  const beat2FadeOut = interpolate(frame, [315, 344], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  // Beat 3: Laptop enters smoothly with scale + subtle lift, landing at exact Scene 5 position (scale 1.0)
  const laptopEnter = spring({
    frame: frame - 344,
    fps,
    config: { damping: 16, stiffness: 105 },
  });

  return (
    <AbsoluteFill
      style={{
        backgroundColor: COLORS.bgCream,
        fontFamily: POPPINS_FONT,
        opacity: enterOpacity,
        justifyContent: 'center',
        alignItems: 'center',
        overflow: 'hidden',
      }}
    >
      {/* Ambient soft glow */}
      <div
        style={{
          position: 'absolute',
          width: 860,
          height: 860,
          borderRadius: '50%',
          background:
            'radial-gradient(circle, rgba(30, 86, 64, 0.06) 0%, rgba(247, 248, 242, 0) 70%)',
        }}
      />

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
              <div
                style={{
                  width: 32,
                  height: 32,
                  borderRadius: 9,
                  backgroundColor: src.color,
                  color: '#ffffff',
                  fontSize: 12,
                  fontWeight: 800,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                {src.app}
              </div>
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
            transform: `translateY(${hubY}px) scale(${hubPop})`,
            opacity: hubFadeOut,
            width: 164,
            height: 164,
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
          <CareerkuBrandMark size={86} />
        </div>
      )}

      {/* BEAT 2 KINETIC HEADLINE: "AI Scrapes. Filters. Verifies." */}
      {frame >= 128 && frame < 355 && (
        <div
          style={{
            position: 'absolute',
            top: 398,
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

      {/* BEAT 2 THREE EARTH-BOTANICAL VERIFIED CARDS */}
      {frame >= 140 && frame < 355 && (
        <div
          style={{
            position: 'absolute',
            top: 660,
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            opacity: beat2FadeOut,
            zIndex: 5,
          }}
        >
          {CLEAN_CARDS.map((card) => {
            const pop = spring({
              frame: frame - card.delay,
              fps,
              config: { damping: 14, stiffness: 135 },
            });
            const x = interpolate(pop, [0, 1], [0, card.offsetX]);
            const y = interpolate(pop, [0, 1], [-120, 0]);
            const scale = interpolate(pop, [0, 1], [0.4, 1]);

            return (
              <div
                key={card.category}
                style={{
                  position: 'absolute',
                  width: 375,
                  transform: `translate(${x}px, ${y}px) scale(${scale})`,
                  opacity: interpolate(pop, [0, 0.25], [0, 1], { extrapolateRight: 'clamp' }),
                  backgroundColor: '#ffffff',
                  borderRadius: 22,
                  border: `1.5px solid ${COLORS.borderStrong}`,
                  borderTop: `4px solid ${card.stripeColor}`,
                  padding: 22,
                  boxShadow: CARD_SHADOW_ELEVATED,
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 14,
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                  }}
                >
                  <span
                    style={{
                      fontSize: 12,
                      fontWeight: 700,
                      textTransform: 'uppercase',
                      letterSpacing: '0.06em',
                      color: card.stripeColor,
                    }}
                  >
                    {card.category}
                  </span>
                  <span
                    style={{
                      backgroundColor: COLORS.emeraldSoft,
                      color: COLORS.emerald,
                      fontSize: 12,
                      fontWeight: 700,
                      padding: '4px 12px',
                      borderRadius: 999,
                    }}
                  >
                    ✓ {card.score} Match
                  </span>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <div
                    style={{
                      width: 40,
                      height: 40,
                      borderRadius: '50%',
                      backgroundColor: card.accent,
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
                    <div style={{ fontSize: 12, fontWeight: 600, color: COLORS.slate }}>
                      {card.org}
                    </div>
                    <div style={{ fontSize: 15, fontWeight: 700, color: COLORS.charcoal }}>
                      {card.title}
                    </div>
                  </div>
                </div>

                <div
                  style={{
                    backgroundColor: COLORS.bgSubtle,
                    borderRadius: 10,
                    padding: '8px 12px',
                    fontSize: 12,
                    fontWeight: 600,
                    color: COLORS.charcoal,
                  }}
                >
                  {card.meta}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* BEAT 3: REALISTIC MACBOOK LAPTOP REVEAL -> SEAMLESS HANDOFF TO SCENE 5 */}
      {frame >= 338 && (
        <div
          style={{
            opacity: interpolate(laptopEnter, [0, 0.3], [0, 1], { extrapolateRight: 'clamp' }),
            transform: `translateY(${interpolate(laptopEnter, [0, 1], [90, 0])}px) scale(${interpolate(laptopEnter, [0, 1], [0.84, 1])})`,
            zIndex: 12,
          }}
        >
          <LaptopMockup>
            <Img
              src={staticFile('ui-discover.png')}
              style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'top center' }}
            />
          </LaptopMockup>
        </div>
      )}
    </AbsoluteFill>
  );
};
