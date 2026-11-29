import React from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { COLORS } from '../theme';

interface StudioBackdropProps {
  variant?: 'sage' | 'campus' | 'emerald-dark' | 'aurora-light';
  children?: React.ReactNode;
}

/**
 * Rich, non-white motion backgrounds for Careerku Versi 1:
 * - 'campus': Softly blurred 2D flat-illustrated sunlit university library / campus hall (for Confused Students scene)
 * - 'sage': Textured earth-botanical eucalyptus/sage studio gradient + subtle dot grid + drifting bokeh orbs (for Laptop & UI scenes)
 * - 'aurora-light': Warm, luminous earth-botanical cream-sage-mint aurora mesh + subtle compass rings (for Mid-Video Careerku Brand Reveal)
 * - 'emerald-dark': Dramatic deep forest-emerald & midnight radial spotlight
 */
export const StudioBackdrop: React.FC<StudioBackdropProps> = ({
  variant = 'sage',
  children,
}) => {
  const frame = useCurrentFrame();
  const driftA = Math.sin(frame * 0.015) * 32;
  const driftB = Math.cos(frame * 0.012) * 28;

  if (variant === 'aurora-light') {
    return (
      <AbsoluteFill
        style={{
          background:
            'radial-gradient(ellipse at 50% 44%, #f7f9f2 0%, #e6efe8 52%, #d0e2d7 100%)',
          justifyContent: 'center',
          alignItems: 'center',
          overflow: 'hidden',
        }}
      >
        {/* Warm Luminous Aurora Color Mesh Orbs */}
        <div
          style={{
            position: 'absolute',
            left: '8%',
            top: '-14%',
            width: 760,
            height: 760,
            borderRadius: '50%',
            background:
              'radial-gradient(circle, rgba(52, 211, 153, 0.22) 0%, rgba(52, 211, 153, 0) 68%)',
            transform: `translate(${driftA}px, ${driftB}px)`,
            pointerEvents: 'none',
          }}
        />
        <div
          style={{
            position: 'absolute',
            right: '6%',
            bottom: '-18%',
            width: 840,
            height: 840,
            borderRadius: '50%',
            background:
              'radial-gradient(circle, rgba(30, 86, 64, 0.16) 0%, rgba(30, 86, 64, 0) 68%)',
            transform: `translate(${-driftA}px, ${-driftB}px)`,
            pointerEvents: 'none',
          }}
        />
        <div
          style={{
            position: 'absolute',
            left: '26%',
            bottom: '-22%',
            width: 660,
            height: 660,
            borderRadius: '50%',
            background:
              'radial-gradient(circle, rgba(168, 127, 57, 0.14) 0%, rgba(168, 127, 57, 0) 68%)',
            transform: `translate(${driftB * 0.8}px, ${driftA * 0.5}px)`,
            pointerEvents: 'none',
          }}
        />
        <div
          style={{
            position: 'absolute',
            right: '22%',
            top: '-10%',
            width: 580,
            height: 580,
            borderRadius: '50%',
            background:
              'radial-gradient(circle, rgba(60, 105, 120, 0.14) 0%, rgba(60, 105, 120, 0) 68%)',
            transform: `translate(${-driftB * 0.7}px, ${driftA * 0.6}px)`,
            pointerEvents: 'none',
          }}
        />

        {/* Delicate Botanical Compass Rings */}
        <svg
          width="1920"
          height="1080"
          viewBox="0 0 1920 1080"
          style={{ position: 'absolute', inset: 0, opacity: 0.14, pointerEvents: 'none' }}
        >
          {[220, 370, 540, 730].map((r, i) => (
            <circle
              key={r}
              cx="960"
              cy="540"
              r={r}
              fill="none"
              stroke={COLORS.emerald}
              strokeWidth={i === 0 ? '1.6' : '1.2'}
              strokeDasharray={i === 1 ? '6 10' : undefined}
            />
          ))}
        </svg>

        {/* Subtle Architectural Dot Grid */}
        <div
          style={{
            position: 'absolute',
            inset: 0,
            backgroundImage: `radial-gradient(${COLORS.emerald}1e 1.4px, transparent 1.4px)`,
            backgroundSize: '36px 36px',
            opacity: 0.45,
            pointerEvents: 'none',
          }}
        />

        {children}
      </AbsoluteFill>
    );
  }

  if (variant === 'emerald-dark') {
    return (
      <AbsoluteFill
        style={{
          background:
            'radial-gradient(circle at 50% 45%, #194d3a 0%, #11352a 48%, #141b29 100%)',
          justifyContent: 'center',
          alignItems: 'center',
          overflow: 'hidden',
        }}
      >
        {/* Animated Ambient Light Orbs */}
        <div
          style={{
            position: 'absolute',
            width: 820,
            height: 820,
            borderRadius: '50%',
            background:
              'radial-gradient(circle, rgba(52, 211, 153, 0.16) 0%, rgba(16, 185, 129, 0) 68%)',
            transform: `translate(${driftA}px, ${driftB}px)`,
          }}
        />
        {/* Subtle Compass Rings */}
        <svg
          width="1920"
          height="1080"
          viewBox="0 0 1920 1080"
          style={{ position: 'absolute', inset: 0, opacity: 0.14, pointerEvents: 'none' }}
        >
          {[220, 380, 560, 760].map((r) => (
            <circle key={r} cx="960" cy="540" r={r} fill="none" stroke="#79b49a" strokeWidth="1.5" />
          ))}
        </svg>
        {children}
      </AbsoluteFill>
    );
  }

  if (variant === 'campus') {
    return (
      <AbsoluteFill
        style={{
          background: 'linear-gradient(180deg, #d7e5dc 0%, #e4eadf 58%, #cfd9cb 100%)',
          justifyContent: 'center',
          alignItems: 'center',
          overflow: 'hidden',
        }}
      >
        {/* Illustrated 2D Sunlit University Campus / Library Lounge Background (softly blurred for depth!) */}
        <svg
          width="1920"
          height="1080"
          viewBox="0 0 1920 1080"
          style={{
            position: 'absolute',
            inset: 0,
            filter: 'blur(3.5px)',
            transform: `scale(1.03) translateX(${driftA * 0.25}px)`,
            pointerEvents: 'none',
          }}
        >
          {/* Warm architectural wall base */}
          <rect x="0" y="0" width="1920" height="780" fill="#dfe7dc" />
          {/* Lower wooden/sage dado wall & campus floor */}
          <rect x="0" y="760" width="1920" height="320" fill="#ccd6c6" />
          <rect x="0" y="756" width="1920" height="10" fill="#b8c6b2" />

          {/* 3 Tall Arched Campus Windows showing sunlit sky & botanical trees outside */}
          {[240, 810, 1380].map((wx, idx) => (
            <g key={wx}>
              {/* Window sky */}
              <path
                d={`M ${wx} 620 L ${wx} 190 A 150 150 0 0 1 ${wx + 300} 190 L ${wx + 300} 620 Z`}
                fill="#eef5f0"
              />
              {/* Soft distant campus building silhouette */}
              <rect x={wx + 24} y="430" width="95" height="190" fill="#d3e1d7" />
              <rect x={wx + 150} y="385" width="118" height="235" fill="#c7d8cd" />
              {/* Stylized green campus tree canopies outside window */}
              <circle cx={wx + 65} cy="525" r="78" fill="#a8c7b3" opacity="0.72" />
              <circle cx={wx + 235} cy="505" r="88" fill="#94baa3" opacity="0.65" />
              <circle cx={wx + 150} cy="560" r="72" fill="#b6d2bf" opacity="0.75" />
              {/* Window mullions */}
              <line x1={wx + 150} y1="40" x2={wx + 150} y2="620" stroke="#c8d5c7" strokeWidth="10" />
              <line x1={wx} y1="360" x2={wx + 300} y2="360" stroke="#c8d5c7" strokeWidth="10" />
              {/* Window sill */}
              <rect x={wx - 14} y="614" width="328" height="20" rx="6" fill="#bdcbb9" />
              {/* Warm diagonal sunbeam */}
              <polygon
                points={`${wx + 40},180 ${wx + 280},180 ${wx + 420 + idx * 15},980 ${wx + 120},980`}
                fill="#fffdf0"
                opacity="0.24"
              />
            </g>
          ))}

          {/* Left & Right Stylized Library Bookshelves */}
          {[40, 1745].map((bx) => (
            <g key={bx} opacity="0.65">
              <rect x={bx} y="250" width="135" height="510" rx="8" fill="#b9c7b4" />
              {[320, 420, 520, 620].map((sy) => (
                <g key={sy}>
                  <rect x={bx + 12} y={sy} width="111" height="10" fill="#9fb19b" />
                  <rect x={bx + 18} y={sy - 54} width="20" height="54" rx="3" fill="#6f9682" />
                  <rect x={bx + 42} y={sy - 64} width="24" height="64" rx="3" fill="#89a896" />
                  <rect x={bx + 70} y={sy - 48} width="18" height="48" rx="3" fill="#c7b28a" />
                  <rect x={bx + 92} y={sy - 58} width="24" height="58" rx="3" fill="#7c98a3" />
                </g>
              ))}
            </g>
          ))}

          {/* Hanging Warm Study Hall Pendant Lamps */}
          {[560, 1360].map((lx) => (
            <g key={lx} opacity="0.55">
              <line x1={lx} y1="0" x2={lx} y2="115" stroke="#8ea08d" strokeWidth="4" />
              <path d={`M ${lx - 44} 150 Q ${lx} 95 ${lx + 44} 150 Z`} fill="#7c9684" />
              <ellipse cx={lx} cy="152" rx="34" ry="8" fill="#f7eed1" />
            </g>
          ))}

          {/* Potted Botanical Plants on Left & Right Floor */}
          {[160, 1760].map((px) => (
            <g key={px} opacity="0.65">
              <rect x={px - 28} y="760" width="56" height="62" rx="10" fill="#b8886e" />
              <ellipse cx={px - 18} cy="728" rx="22" ry="42" transform={`rotate(-22 ${px - 18} 728)`} fill="#5c8e74" />
              <ellipse cx={px + 18} cy="726" rx="22" ry="44" transform={`rotate(20 ${px + 18} 726)`} fill="#4a7c63" />
              <ellipse cx={px} cy="710" rx="20" ry="46" fill="#6ca084" />
            </g>
          ))}
        </svg>

        {/* Soft translucent radial breathing veil behind left & right headlines so bold Poppins text pops cleanly */}
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background:
              'radial-gradient(ellipse at 18% 45%, rgba(244, 247, 241, 0.72) 0%, rgba(244, 247, 241, 0) 44%), radial-gradient(ellipse at 84% 46%, rgba(244, 247, 241, 0.72) 0%, rgba(244, 247, 241, 0) 44%)',
            pointerEvents: 'none',
          }}
        />
        {children}
      </AbsoluteFill>
    );
  }

  // Default 'sage': Rich Textured Earth-Botanical Eucalyptus Studio Backdrop (NOT plain white!)
  return (
    <AbsoluteFill
      style={{
        background:
          'linear-gradient(135deg, #d3e1d7 0%, #e4e8dc 46%, #cddcd5 100%)',
        justifyContent: 'center',
        alignItems: 'center',
        overflow: 'hidden',
      }}
    >
      {/* Slow-drifting botanical color mesh orbs */}
      <div
        style={{
          position: 'absolute',
          left: -140,
          top: -120,
          width: 780,
          height: 780,
          borderRadius: '50%',
          background:
            'radial-gradient(circle, rgba(30, 86, 64, 0.14) 0%, rgba(30, 86, 64, 0) 68%)',
          transform: `translate(${driftA}px, ${driftB}px)`,
          pointerEvents: 'none',
        }}
      />
      <div
        style={{
          position: 'absolute',
          right: -120,
          bottom: -140,
          width: 820,
          height: 820,
          borderRadius: '50%',
          background:
            'radial-gradient(circle, rgba(60, 105, 120, 0.16) 0%, rgba(60, 105, 120, 0) 68%)',
          transform: `translate(${-driftA}px, ${-driftB}px)`,
          pointerEvents: 'none',
        }}
      />
      <div
        style={{
          position: 'absolute',
          right: '18%',
          top: '-10%',
          width: 560,
          height: 560,
          borderRadius: '50%',
          background:
            'radial-gradient(circle, rgba(168, 127, 57, 0.10) 0%, rgba(168, 127, 57, 0) 68%)',
          transform: `translate(${driftB}px, ${driftA * 0.5}px)`,
          pointerEvents: 'none',
        }}
      />

      {/* Crisp Subtle Architectural Dot Grid */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          backgroundImage: `radial-gradient(${COLORS.emerald}22 1.5px, transparent 1.5px)`,
          backgroundSize: '36px 36px',
          opacity: 0.55,
          pointerEvents: 'none',
        }}
      />

      {/* Soft Studio Spotlight behind center device */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background:
            'radial-gradient(ellipse at 50% 48%, rgba(255, 255, 255, 0.38) 0%, rgba(255, 255, 255, 0) 64%)',
          pointerEvents: 'none',
        }}
      />

      {children}
    </AbsoluteFill>
  );
};
