import React from 'react';
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { StudioBackdrop } from '../components/StudioBackdrop';
import { TeamMemberAvatar, TeamMemberConfig } from '../components/TeamMemberAvatar';
import { COLORS, EASE_OUT_EXPO, POPPINS_FONT, TEXT_SHADOW_SOFT } from '../theme';

const TEAM_MEMBERS: TeamMemberConfig[] = [
  {
    id: 'jordan',
    name: 'Jordan Manaksak Hutaean',
    align: 'left',
    photoSrc: 'team/jordan.png',
  },
  {
    id: 'yosua',
    name: 'Yosua Peitho Purba',
    align: 'right',
    photoSrc: 'team/yosua.png',
  },
  {
    id: 'kapitra',
    name: 'Kapitra Fachriza Utomo',
    align: 'left',
    photoSrc: 'team/kapitra.png',
  },
  {
    id: 'arka',
    name: 'I Komang Arka Dharma',
    align: 'right',
    photoSrc: 'team/arka.png',
  },
];

const MEMBER_ACCENTS = [
  COLORS.emerald,
  COLORS.indigo,
  COLORS.catScholarship,
  COLORS.catCompetition,
];

const BLINK_OFFSETS = [12, 64, 108, 38];

/**
 * Opening Scene (0:00 - 0:05.5 | 330 frames @ 60fps):
 * Clean symmetrical 2x2 "The Team" introduction adapted to Careerku's earth-botanical palette.
 * - Non-white StudioBackdrop ('sage')
 * - "The Team" centered headline (Poppins Light + ExtraBold)
 * - 4 circular animated 2D vector portraits (modular — ready to swap to real photos anytime)
 * - Clean names only, zero clutter/subtext/badges
 */
export const Scene0TeamIntro: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const enterOpacity = interpolate(frame, [0, 14], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const exitOpacity = interpolate(frame, [302, 330], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const exitScale = interpolate(frame, [302, 330], [1, 0.975], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: EASE_OUT_EXPO,
  });

  const titleIn = spring({
    frame: frame - 6,
    fps,
    config: { damping: 16, stiffness: 125 },
  });

  const ruleWidth = interpolate(frame, [16, 46], [0, 96], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: EASE_OUT_EXPO,
  });

  return (
    <AbsoluteFill
      style={{
        fontFamily: POPPINS_FONT,
        opacity: enterOpacity * exitOpacity,
      }}
    >
      <StudioBackdrop variant="sage">
        <div
          style={{
            width: '100%',
            height: '100%',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '0 72px',
            transform: `scale(${exitScale})`,
          }}
        >
          {/* Centered "The Techtoch Team" Title + Clean Selected Case Line */}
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
                fontSize: 76,
                lineHeight: 1.08,
                letterSpacing: '-0.03em',
                color: COLORS.charcoal,
                textShadow: TEXT_SHADOW_SOFT,
                display: 'flex',
                alignItems: 'baseline',
                gap: 18,
              }}
            >
              <span style={{ fontWeight: 400, color: COLORS.slate }}>The</span>
              <span style={{ fontWeight: 800, color: COLORS.emeraldDeep }}>Techtoch</span>
              <span style={{ fontWeight: 400, color: COLORS.slate }}>Team</span>
            </div>
            {/* Minimal botanical divider bar */}
            <div
              style={{
                marginTop: 16,
                width: ruleWidth,
                height: 5,
                borderRadius: 999,
                background: `linear-gradient(90deg, ${COLORS.emerald}, ${COLORS.emeraldLogoLight})`,
              }}
            />
            {/* Clean Project + Selected Case Subtitle (Poppins, no pill badge) */}
            <div
              style={{
                marginTop: 16,
                fontSize: 27,
                fontWeight: 500,
                letterSpacing: '-0.015em',
                color: COLORS.slate,
                display: 'flex',
                alignItems: 'center',
                gap: 14,
              }}
            >
              <span style={{ fontWeight: 700, color: COLORS.emeraldDeep }}>Careerku</span>
              <span style={{ color: COLORS.emeraldPill, fontWeight: 700 }}>·</span>
              <span>Smarter Campus and Learning</span>
            </div>
          </div>

          {/* Symmetrical 2x2 Team Grid matching reference layout */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: '1fr 1fr',
              columnGap: 76,
              rowGap: 54,
              width: '100%',
              maxWidth: 1680,
              alignItems: 'center',
            }}
          >
            {TEAM_MEMBERS.map((member, index) => {
              const delay = 22 + index * 14;
              const avatarIn = spring({
                frame: frame - delay,
                fps,
                config: { damping: 14, stiffness: 135 },
              });

              const nameIn = spring({
                frame: frame - (delay + 8),
                fps,
                config: { damping: 16, stiffness: 120 },
              });

              const isLeft = member.align === 'left';
              const slideFrom = isLeft ? 28 : -28;
              const accentColor = MEMBER_ACCENTS[index];

              return (
                <div
                  key={member.id}
                  style={{
                    display: 'flex',
                    flexDirection: isLeft ? 'row' : 'row-reverse',
                    alignItems: 'center',
                    justifyContent: 'flex-end',
                    gap: 36,
                  }}
                >
                  {/* Member Name (Clean, no role subtext) */}
                  <div
                    style={{
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: isLeft ? 'flex-end' : 'flex-start',
                      textAlign: isLeft ? 'right' : 'left',
                      opacity: nameIn,
                      transform: `translateX(${interpolate(nameIn, [0, 1], [slideFrom, 0], {
                        easing: EASE_OUT_EXPO,
                      })}px)`,
                      maxWidth: 540,
                    }}
                  >
                    <div
                      style={{
                        fontSize: 36,
                        fontWeight: 700,
                        lineHeight: 1.22,
                        letterSpacing: '-0.024em',
                        color: COLORS.midnight,
                        whiteSpace: 'nowrap',
                      }}
                    >
                      {member.name}
                    </div>
                    <div
                      style={{
                        marginTop: 10,
                        width: interpolate(nameIn, [0, 1], [0, 46]),
                        height: 4,
                        borderRadius: 999,
                        backgroundColor: accentColor,
                        opacity: 0.78,
                      }}
                    />
                  </div>

                  {/* Circular Animated 2D Vector Avatar */}
                  <div
                    style={{
                      opacity: avatarIn,
                      transform: `scale(${interpolate(avatarIn, [0, 1], [0.76, 1])})`,
                    }}
                  >
                    <TeamMemberAvatar
                      member={member}
                      size={218}
                      blinkOffset={BLINK_OFFSETS[index]}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </StudioBackdrop>
    </AbsoluteFill>
  );
};
