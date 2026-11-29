import React from 'react';
import { Img, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { COLORS } from '../theme';

export type TeamAvatarVariant = 'jordan' | 'yosua' | 'kapitra' | 'arka';

export interface TeamMemberConfig {
  id: TeamAvatarVariant;
  name: string;
  align: 'left' | 'right';
  /**
   * Optional path inside `public/` (e.g. 'team/jordan.jpg').
   * Leave undefined to render the animated 2D flat editorial vector character.
   * Simply set `photoSrc` later to swap any member to a real photo!
   */
  photoSrc?: string;
}

interface TeamMemberAvatarProps {
  member: TeamMemberConfig;
  size?: number;
  blinkOffset?: number;
}

const AVATAR_THEMES: Record<
  TeamAvatarVariant,
  {
    circleBg: string;
    circleBgBottom: string;
    ringTint: string;
    shirt: string;
    shirtAccent: string;
    skin: string;
    skinShadow: string;
    hair: string;
    glasses?: boolean;
  }
> = {
  jordan: {
    circleBg: '#dfece5',
    circleBgBottom: '#cde0d6',
    ringTint: '#1e5640',
    shirt: COLORS.emerald, // Deep Forest Emerald crewneck
    shirtAccent: '#f7f8f2',
    skin: '#f1b993',
    skinShadow: '#e2a37b',
    hair: '#1b2033',
  },
  yosua: {
    circleBg: '#dde9ed',
    circleBgBottom: '#cadce2',
    ringTint: '#3c6978',
    shirt: COLORS.midnight, // Midnight Navy jacket
    shirtAccent: '#eef2eb',
    skin: '#f3be99',
    skinShadow: '#e4a982',
    hair: '#1f2336',
    glasses: true,
  },
  kapitra: {
    circleBg: '#f2ead9',
    circleBgBottom: '#e5d9c0',
    ringTint: '#a87f39',
    shirt: COLORS.indigo, // Earth-botanical Slate-Teal hoodie
    shirtAccent: '#2b4f5c',
    skin: '#ebb18a',
    skinShadow: '#da9c74',
    hair: '#1a1d2b',
  },
  arka: {
    circleBg: '#f1e4df',
    circleBgBottom: '#e5d1ca',
    ringTint: '#a55246',
    shirt: COLORS.catCompetition, // Warm Terracotta overshirt
    shirtAccent: '#f7f8f2',
    skin: '#eeb690',
    skinShadow: '#dd9f78',
    hair: '#22212b',
  },
};

/**
 * Modular circular team portrait.
 * - Renders a clean, friendly, gently animated 2D vector portrait matching ConfusedStudentsRig.tsx.
 * - Supports instant drop-in swap to real photos via `member.photoSrc`.
 */
export const TeamMemberAvatar: React.FC<TeamMemberAvatarProps> = ({
  member,
  size = 216,
  blinkOffset = 0,
}) => {
  const frame = useCurrentFrame();
  const theme = AVATAR_THEMES[member.id];
  const clipId = `team-avatar-clip-${member.id}`;
  const gradId = `team-avatar-bg-${member.id}`;

  // Gentle organic breathing, head tilt, and natural blinking
  const breathY = Math.sin(frame * 0.055 + blinkOffset * 0.08) * 1.8;
  const headTilt = Math.sin(frame * 0.042 + blinkOffset * 0.12) * 1.9;
  const blinkCycle = (frame + blinkOffset) % 156;
  const eyeScaleY =
    blinkCycle > 146 && blinkCycle < 153
      ? interpolate(blinkCycle, [146, 149.5, 153], [1, 0.08, 1])
      : 1;

  return (
    <div
      style={{
        width: size,
        height: size,
        borderRadius: '50%',
        padding: 7,
        backgroundColor: '#ffffff',
        boxShadow:
          '0 20px 44px -10px rgba(20, 40, 32, 0.16), 0 4px 12px -2px rgba(20, 40, 32, 0.08)',
        border: `2px solid ${theme.ringTint}26`,
        flexShrink: 0,
        position: 'relative',
      }}
    >
      {member.photoSrc ? (
        <div
          style={{
            width: '100%',
            height: '100%',
            borderRadius: '50%',
            overflow: 'hidden',
            backgroundColor: theme.circleBg,
            position: 'relative',
          }}
        >
          <Img
            src={staticFile(member.photoSrc)}
            style={{
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              objectPosition: 'center 22%',
              transform: `scale(${interpolate(frame, [0, 330], [1.02, 1.07], {
                extrapolateLeft: 'clamp',
                extrapolateRight: 'clamp',
              })})`,
            }}
          />
        </div>
      ) : (
        <svg
          width="100%"
          height="100%"
          viewBox="0 0 220 220"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          style={{ display: 'block' }}
        >
          <defs>
            <clipPath id={clipId}>
              <circle cx="110" cy="110" r="108" />
            </clipPath>
            <linearGradient id={gradId} x1="0" y1="0" x2="220" y2="220" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor={theme.circleBg} />
              <stop offset="100%" stopColor={theme.circleBgBottom} />
            </linearGradient>
          </defs>

          <g clipPath={`url(#${clipId})`}>
            {/* Soft Earth-Botanical Circle Backdrop */}
            <circle cx="110" cy="110" r="110" fill={`url(#${gradId})`} />
            {/* Subtle Ambient Arch Accent */}
            <circle cx="110" cy="212" r="96" fill="#ffffff" fillOpacity="0.28" />

            {/* Animated Character Bust */}
            <g transform={`translate(0, ${breathY})`}>
              {/* Shoulders & Outfit */}
              <path
                d="M36 226 C 40 176, 68 158, 110 158 C 152 158, 180 176, 184 226 Z"
                fill={theme.shirt}
              />

              {/* Distinct Outfit Collar Details per Member */}
              {member.id === 'jordan' && (
                <>
                  {/* White tee collar peek under emerald crewneck */}
                  <path
                    d="M88 158 Q 110 178 132 158 L 128 154 Q 110 170 92 154 Z"
                    fill={theme.shirtAccent}
                  />
                  {/* Subtle sweater shoulder seam */}
                  <path
                    d="M72 172 Q 110 190 148 172"
                    stroke="#143e2d"
                    strokeWidth="2.4"
                    strokeOpacity="0.35"
                    fill="none"
                  />
                </>
              )}

              {member.id === 'yosua' && (
                <>
                  {/* Cream inner tee + midnight navy open collar jacket */}
                  <path d="M90 158 L 110 218 L 130 158 Z" fill={theme.shirtAccent} />
                  <path d="M84 159 L 103 196 L 94 158 Z" fill="#2c3057" />
                  <path d="M136 159 L 117 196 L 126 158 Z" fill="#2c3057" />
                </>
              )}

              {member.id === 'kapitra' && (
                <>
                  {/* Slate-teal hoodie neckline & drawstrings */}
                  <path
                    d="M82 162 Q 110 184 138 162"
                    stroke={theme.shirtAccent}
                    strokeWidth="6"
                    strokeLinecap="round"
                    fill="none"
                  />
                  <line x1="99" y1="176" x2="96" y2="205" stroke="#eef2eb" strokeWidth="3.2" strokeLinecap="round" />
                  <line x1="121" y1="176" x2="124" y2="205" stroke="#eef2eb" strokeWidth="3.2" strokeLinecap="round" />
                </>
              )}

              {member.id === 'arka' && (
                <>
                  {/* Terracotta collared overshirt over warm cream tee */}
                  <path d="M92 158 L 110 214 L 128 158 Z" fill={theme.shirtAccent} />
                  <path d="M85 158 L 98 184 L 106 168 Z" fill="#8b4237" />
                  <path d="M135 158 L 122 184 L 114 168 Z" fill="#8b4237" />
                </>
              )}

              {/* Neck + Chin Shadow */}
              <rect x="95" y="132" width="30" height="34" rx="12" fill={theme.skinShadow} />

              {/* Animated Head Group */}
              <g
                style={{
                  transformOrigin: '110px 136px',
                  transform: `rotate(${headTilt}deg)`,
                }}
              >
                {/* Ears */}
                <circle cx="67" cy="104" r="10.5" fill={theme.skinShadow} />
                <circle cx="153" cy="104" r="10.5" fill={theme.skinShadow} />

                {/* Face Base */}
                <path
                  d="M68 82 C 68 44, 152 44, 152 82 C 152 122, 134 146, 110 146 C 86 146, 68 122, 68 82 Z"
                  fill={theme.skin}
                />

                {/* Soft Warm Cheek Blush */}
                <ellipse cx="84" cy="113" rx="8" ry="4.2" fill="#e69482" opacity="0.32" />
                <ellipse cx="136" cy="113" rx="8" ry="4.2" fill="#e69482" opacity="0.32" />

                {/* Hairstyles — 4 Distinct Modern Indonesian Student/Founder Cuts */}
                {member.id === 'jordan' && (
                  /* Clean wavy side-part */
                  <g fill={theme.hair}>
                    <path d="M64 94 C 60 54, 80 32, 112 32 C 142 32, 159 54, 155 94 L 149 98 C 148 79, 141 68, 126 66 C 113 65, 97 73, 83 72 C 74 72, 70 82, 70 98 Z" />
                    <path d="M84 37 C 98 28, 124 27, 138 38 C 122 36, 98 37, 84 44 Z" />
                  </g>
                )}

                {member.id === 'yosua' && (
                  /* Textured modern tousled top with bangs */
                  <g fill={theme.hair}>
                    <path d="M64 95 C 58 55, 78 30, 114 30 C 145 30, 162 55, 156 95 L 150 98 C 149 80, 143 69, 132 67 L 124 77 L 118 64 C 106 62, 96 68, 89 77 L 85 66 C 75 70, 70 81, 69 98 Z" />
                    <path d="M84 36 L 75 26 L 97 32 Z" />
                    <path d="M126 32 L 140 25 L 139 39 Z" />
                  </g>
                )}

                {member.id === 'kapitra' && (
                  /* Neat short-cropped tapered fade */
                  <g fill={theme.hair}>
                    <path d="M67 88 C 65 53, 83 34, 110 34 C 137 34, 155 53, 153 88 L 148 92 C 147 75, 140 65, 126 63 C 115 62, 105 62, 94 63 C 80 65, 73 75, 72 92 Z" />
                    <path d="M78 46 Q 110 32 142 46 Q 110 42 78 46 Z" fill="#2d3247" opacity="0.4" />
                  </g>
                )}

                {member.id === 'arka' && (
                  /* Natural layered swept bangs (comma hair vibe) */
                  <g fill={theme.hair}>
                    <path d="M63 98 C 59 54, 79 31, 110 31 C 142 31, 161 54, 157 98 L 150 100 C 149 81, 143 69, 130 66 C 122 65, 117 72, 114 81 C 110 70, 102 64, 90 67 C 77 70, 71 81, 70 100 Z" />
                    <path d="M106 64 C 112 74, 116 80, 125 81 C 117 75, 115 66, 113 60 Z" />
                  </g>
                )}

                {/* Eyebrows (warm & friendly) */}
                <path
                  d="M82 88 Q 92 83 101 87"
                  stroke={theme.hair}
                  strokeWidth="3.4"
                  strokeLinecap="round"
                  fill="none"
                />
                <path
                  d="M119 87 Q 128 83 138 88"
                  stroke={theme.hair}
                  strokeWidth="3.4"
                  strokeLinecap="round"
                  fill="none"
                />

                {/* Eyes with natural blinking */}
                <g transform={`translate(92, 101) scale(1, ${eyeScaleY})`}>
                  <circle cx="0" cy="0" r="4" fill={theme.hair} />
                  <circle cx="1.3" cy="-1.3" r="1.2" fill="#ffffff" />
                </g>
                <g transform={`translate(128, 101) scale(1, ${eyeScaleY})`}>
                  <circle cx="0" cy="0" r="4" fill={theme.hair} />
                  <circle cx="1.3" cy="-1.3" r="1.2" fill="#ffffff" />
                </g>

                {/* Optional Glasses (Yosua) */}
                {theme.glasses && (
                  <g>
                    <rect
                      x="76"
                      y="90"
                      width="30"
                      height="22"
                      rx="8"
                      stroke={theme.hair}
                      strokeWidth="3.2"
                      fill="#ffffff"
                      fillOpacity="0.2"
                    />
                    <rect
                      x="114"
                      y="90"
                      width="30"
                      height="22"
                      rx="8"
                      stroke={theme.hair}
                      strokeWidth="3.2"
                      fill="#ffffff"
                      fillOpacity="0.2"
                    />
                    <line x1="106" y1="100" x2="114" y2="100" stroke={theme.hair} strokeWidth="3.2" />
                  </g>
                )}

                {/* Nose */}
                <path
                  d="M110 103 L 108 113 L 113 114"
                  stroke="#c5835d"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  fill="none"
                />

                {/* Warm Confident Smile (subtle variation per member) */}
                {member.id === 'kapitra' ? (
                  /* Bright open smile */
                  <path
                    d="M97 124 Q 110 136 123 124 Z"
                    fill="#ffffff"
                    stroke="#b56d52"
                    strokeWidth="2.4"
                    strokeLinejoin="round"
                  />
                ) : (
                  /* Warm closed smile */
                  <path
                    d="M98 125 Q 110 135 122 125"
                    stroke="#b56d52"
                    strokeWidth="3.2"
                    strokeLinecap="round"
                    fill="none"
                  />
                )}
              </g>
            </g>
          </g>
        </svg>
      )}
    </div>
  );
};
