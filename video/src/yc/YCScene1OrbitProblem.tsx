import React from 'react';
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { PlatformLogo, type PlatformId } from '../components/PlatformLogo';
import { CARD_SHADOW_ELEVATED, COLORS, EASE_OUT_EXPO, POPPINS_FONT } from '../theme';
import { YCBackground } from './YCBackground';

interface OrbitIcon {
  app: PlatformId;
  color: string;
  badge: string;
  radius: number;
  baseAngle: number;
  speed: number;
}

const ORBIT_ICONS: OrbitIcon[] = [
  { app: 'WA', color: '#25D366', badge: '99+', radius: 260, baseAngle: -0.6, speed: 0.009 },
  { app: 'IG', color: '#E1306C', badge: '14', radius: 260, baseAngle: 1.5, speed: 0.009 },
  { app: 'TG', color: '#229ED9', badge: '42', radius: 260, baseAngle: 3.6, speed: 0.009 },
  { app: 'LI', color: '#0A66C2', badge: '18', radius: 375, baseAngle: 0.35, speed: -0.0065 },
  { app: 'DC', color: '#5865F2', badge: '!', radius: 375, baseAngle: 2.05, speed: -0.0065 },
  { app: 'EM', color: '#EA4335', badge: '9', radius: 375, baseAngle: 3.45, speed: -0.0065 },
  { app: 'PDF', color: '#a55246', badge: '48p', radius: 375, baseAngle: 5.05, speed: -0.0065 },
];

interface DepthCard {
  app: PlatformId;
  color: string;
  title: string;
  sub: string;
  x: number;
  y: number;
  blur: number;
  scale: number;
  opacity: number;
  delay: number;
}

const DEPTH_CARDS: DepthCard[] = [
  // Soft-blurred background cards (2.5D rack-focus depth like Flike 0:08)
  { app: 'TG', color: '#229ED9', title: 'Channel Info Lomba', sub: '340+ posts since last week', x: -560, y: -275, blur: 5, scale: 0.86, opacity: 0.65, delay: 0 },
  { app: 'LI', color: '#0A66C2', title: 'Tech Internships ID', sub: '42 new roles posted today', x: 540, y: -260, blur: 5, scale: 0.85, opacity: 0.65, delay: 8 },
  { app: 'DC', color: '#5865F2', title: '#hackathon-info', sub: 'Team needed — closes tonight', x: -540, y: 270, blur: 4, scale: 0.88, opacity: 0.68, delay: 14 },
  { app: 'EM', color: '#EA4335', title: 'Scholarship Portal', sub: 'Missing transcript & essay', x: 530, y: 265, blur: 4, scale: 0.88, opacity: 0.68, delay: 20 },
  // Sharp foreground cards
  { app: 'WA', color: '#25D366', title: 'Info Magang 2026', sub: '99+ unread messages • link buried', x: -370, y: -115, blur: 0, scale: 1.04, opacity: 1, delay: 24 },
  { app: 'IG', color: '#E1306C', title: '@infobeasiswa.id', sub: 'Story poster expires in 2 hours', x: 350, y: -45, blur: 0, scale: 1.04, opacity: 1, delay: 38 },
  { app: 'EM', color: '#a55246', title: 'Beasiswa Nasional 2026', sub: 'Registration closed yesterday at 23:59', x: -40, y: 155, blur: 0, scale: 1.08, opacity: 1, delay: 54 },
];

/**
 * YC Scene 1 (8.5s = 510 frames @ 60fps):
 * Follows Flike 0:00-0:12:
 *  - Part A (0..255f): Confused student avatar centered in concentric rings surrounded by orbiting SaaS icons + red badges
 *  - Part B (255..510f): Rack-focus 2.5D depth-of-field floating notification clutter
 */
export const YCScene1OrbitProblem: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const enterOpacity = interpolate(frame, [0, 14], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const exitOpacity = interpolate(frame, [488, 510], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  // Part A zoom-through transition into Part B
  const partAOut = interpolate(frame, [235, 265], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const partAZoom = interpolate(frame, [230, 268], [1, 1.32], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: EASE_OUT_EXPO,
  });

  const centerPop = spring({ frame: frame - 6, fps, config: { damping: 14, stiffness: 135 } });
  const titleAIn = spring({ frame: frame - 18, fps, config: { damping: 16, stiffness: 125 } });

  // Part B (local frame >= 245)
  const bLocal = frame - 245;
  const partBIn = interpolate(bLocal, [0, 22], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const titleBIn = spring({ frame: bLocal - 68, fps, config: { damping: 16, stiffness: 125 } });

  const headTilt = Math.sin(frame * 0.08) * 4;

  return (
    <AbsoluteFill style={{ fontFamily: POPPINS_FONT, opacity: enterOpacity * exitOpacity }}>
      <YCBackground showRings ringScale={partAZoom} ringOpacity={partAOut}>
        {/* ================= PART A: ORBITAL PROBLEM HOOK ================= */}
        {frame < 275 && (
          <AbsoluteFill
            style={{
              justifyContent: 'center',
              alignItems: 'center',
              opacity: partAOut,
              transform: `scale(${partAZoom})`,
            }}
          >
            {/* Orbiting Platform Icons with Red Notification Dots */}
            {ORBIT_ICONS.map((item, idx) => {
              const pop = spring({
                frame: frame - (12 + idx * 7),
                fps,
                config: { damping: 13, stiffness: 170 },
              });
              const angle = item.baseAngle + frame * item.speed;
              const x = Math.cos(angle) * item.radius;
              const y = Math.sin(angle) * item.radius - 36;

              return (
                <div
                  key={item.app}
                  style={{
                    position: 'absolute',
                    transform: `translate(${x}px, ${y}px) scale(${pop})`,
                    width: 82,
                    height: 82,
                    borderRadius: 24,
                    backgroundColor: '#ffffff',
                    boxShadow: CARD_SHADOW_ELEVATED,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <PlatformLogo app={item.app} size={54} />
                  {/* Red notification dot (Flike style) */}
                  <div
                    style={{
                      position: 'absolute',
                      top: -9,
                      right: -9,
                      minWidth: 28,
                      height: 28,
                      padding: '0 7px',
                      borderRadius: 999,
                      backgroundColor: '#e11d48',
                      color: '#ffffff',
                      fontSize: 12,
                      fontWeight: 800,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      boxShadow: '0 4px 10px rgba(225, 29, 72, 0.35)',
                    }}
                  >
                    {item.badge}
                  </div>
                </div>
              );
            })}

            {/* Center Circular Confused Student Avatar */}
            <div
              style={{
                width: 224,
                height: 224,
                borderRadius: '50%',
                backgroundColor: '#dfece5',
                border: '6px solid #ffffff',
                boxShadow: CARD_SHADOW_ELEVATED,
                transform: `translateY(-36px) scale(${centerPop})`,
                overflow: 'hidden',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <svg
                width="220"
                height="220"
                viewBox="0 0 220 220"
                style={{ transform: `rotate(${headTilt}deg)` }}
              >
                {/* Sweater */}
                <path d="M35 225 C38 165, 68 145, 110 145 C152 145, 182 165, 185 225 Z" fill={COLORS.midnight} />
                {/* Neck */}
                <rect x="96" y="122" width="28" height="32" rx="12" fill="#e5a77e" />
                {/* Head */}
                <ellipse cx="110" cy="96" rx="44" ry="48" fill="#f3ba92" />
                {/* Hair */}
                <path
                  d="M64 88 C62 46, 86 28, 116 30 C148 32, 160 56, 155 88 L148 92 C145 72, 134 64, 120 64 L110 74 L104 62 C90 62, 78 70, 72 90 Z"
                  fill="#191d36"
                />
                {/* Worried brows */}
                <path d="M82 82 Q92 76 101 84" stroke="#191d36" strokeWidth="3.8" strokeLinecap="round" fill="none" />
                <path d="M119 84 Q128 76 138 82" stroke="#191d36" strokeWidth="3.8" strokeLinecap="round" fill="none" />
                {/* Glasses */}
                <rect x="75" y="88" width="29" height="21" rx="7" stroke="#191d36" strokeWidth="3.5" fill="#ffffff" fillOpacity="0.2" />
                <rect x="116" y="88" width="29" height="21" rx="7" stroke="#191d36" strokeWidth="3.5" fill="#ffffff" fillOpacity="0.2" />
                <line x1="104" y1="98" x2="116" y2="98" stroke="#191d36" strokeWidth="3.5" />
                {/* Eyes */}
                <circle cx="90" cy="98" r="4" fill="#191d36" />
                <circle cx="130" cy="98" r="4" fill="#191d36" />
                {/* Frown */}
                <path d="M98 124 Q110 116 122 124" stroke="#b66f53" strokeWidth="3.5" strokeLinecap="round" fill="none" />
              </svg>
            </div>

            {/* Clean Bottom Headline (Minimal 4 words, zero clutter) */}
            <div
              style={{
                position: 'absolute',
                bottom: 72,
                opacity: titleAIn,
                transform: `translateY(${interpolate(titleAIn, [0, 1], [24, 0])}px)`,
                fontSize: 48,
                fontWeight: 700,
                color: COLORS.charcoal,
                letterSpacing: '-0.025em',
              }}
            >
              Opportunities are <span style={{ color: COLORS.emerald }}>scattered everywhere.</span>
            </div>
          </AbsoluteFill>
        )}

        {/* ================= PART B: 2.5D DEPTH-OF-FIELD CLUTTER ================= */}
        {frame >= 242 && (
          <AbsoluteFill
            style={{
              justifyContent: 'center',
              alignItems: 'center',
              opacity: partBIn,
            }}
          >
            {DEPTH_CARDS.map((card, i) => {
              const pop = spring({
                frame: bLocal - card.delay,
                fps,
                config: { damping: 14, stiffness: 150 },
              });
              const bob = Math.sin(bLocal * 0.055 + i) * 5;
              return (
                <div
                  key={card.title}
                  style={{
                    position: 'absolute',
                    width: 470,
                    transform: `translate(${card.x}px, ${card.y + bob}px) scale(${card.scale * interpolate(pop, [0, 1], [0.78, 1])})`,
                    opacity: card.opacity * interpolate(pop, [0, 0.3], [0, 1], { extrapolateRight: 'clamp' }),
                    filter: card.blur > 0 ? `blur(${card.blur}px)` : undefined,
                    backgroundColor: '#ffffff',
                    borderRadius: 20,
                    padding: '20px 24px',
                    border: `1.5px solid ${COLORS.borderSubtle}`,
                    boxShadow: CARD_SHADOW_ELEVATED,
                    display: 'flex',
                    alignItems: 'center',
                    gap: 16,
                    zIndex: card.blur > 0 ? 2 : 10,
                  }}
                >
                  <PlatformLogo app={card.app} size={48} />
                  <div>
                    <div style={{ fontSize: 17, fontWeight: 700, color: COLORS.charcoal }}>
                      {card.title}
                    </div>
                    <div style={{ fontSize: 14, fontWeight: 500, color: COLORS.slate }}>
                      {card.sub}
                    </div>
                  </div>
                </div>
              );
            })}

            {/* Clean Bottom Punch */}
            <div
              style={{
                position: 'absolute',
                bottom: 72,
                opacity: titleBIn,
                transform: `translateY(${interpolate(titleBIn, [0, 1], [24, 0])}px)`,
                fontSize: 48,
                fontWeight: 700,
                color: COLORS.midnight,
                letterSpacing: '-0.025em',
                zIndex: 20,
              }}
            >
              Until the deadline <span style={{ color: COLORS.rose }}>passes you by.</span>
            </div>
          </AbsoluteFill>
        )}
      </YCBackground>
    </AbsoluteFill>
  );
};
