import React from 'react';
import { POPPINS_FONT } from '../theme';

interface LaptopMockupProps {
  /** Inner screen width (16:10 MacBook Pro ratio by default) */
  screenWidth?: number;
  screenHeight?: number;
  /** Optional subtle browser URL pill shown inside top bar if desired */
  children: React.ReactNode;
}

/**
 * Photorealistic MacBook-style Laptop Mockup (16:10 Retina display):
 * - Dark anodized aluminum lid + crisp black glass bezel + subtle camera notch & lens dot
 * - Delicate glass screen reflection overlay
 * - Brushed metallic space-silver aluminum unibody base with thumb indentation & multi-layer desk shadow
 */
export const LaptopMockup: React.FC<LaptopMockupProps> = ({
  screenWidth = 1088,
  screenHeight = 680,
  children,
}) => {
  const bezelPadX = 18;
  const bezelPadTop = 22;
  const bezelPadBottom = 20;
  const lidWidth = screenWidth + bezelPadX * 2;
  const lidHeight = screenHeight + bezelPadTop + bezelPadBottom;
  const baseWidth = lidWidth + 164;

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        position: 'relative',
        fontFamily: POPPINS_FONT,
      }}
    >
      {/* Top Lid & Glass Display */}
      <div
        style={{
          width: lidWidth,
          height: lidHeight,
          borderRadius: '26px 26px 4px 4px',
          background: 'linear-gradient(180deg, #2d3138 0%, #15171b 100%)',
          padding: 3,
          boxShadow: '0 26px 68px -16px rgba(18, 22, 20, 0.34)',
          position: 'relative',
          zIndex: 2,
        }}
      >
        {/* Inner Pure Black Bezel */}
        <div
          style={{
            width: '100%',
            height: '100%',
            borderRadius: '23px 23px 2px 2px',
            backgroundColor: '#0e1013',
            padding: `${bezelPadTop - 3}px ${bezelPadX - 3}px ${bezelPadBottom - 3}px`,
            position: 'relative',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxSizing: 'border-box',
          }}
        >
          {/* MacBook Top Camera Notch & Lens */}
          <div
            style={{
              position: 'absolute',
              top: 0,
              left: '50%',
              transform: 'translateX(-50%)',
              width: 118,
              height: 18,
              backgroundColor: '#0e1013',
              borderRadius: '0 0 10px 10px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 6,
              zIndex: 10,
            }}
          >
            <div
              style={{
                width: 7,
                height: 7,
                borderRadius: '50%',
                background: 'radial-gradient(circle at 35% 35%, #3c4d66 0%, #121720 65%, #07090d 100%)',
                border: '1px solid #222833',
              }}
            />
          </div>

          {/* 16:10 Retina Screen Viewport */}
          <div
            style={{
              width: screenWidth,
              height: screenHeight,
              borderRadius: 10,
              overflow: 'hidden',
              backgroundColor: '#e4e7db',
              position: 'relative',
            }}
          >
            {children}

            {/* Subtle Glass Screen Reflection */}
            <div
              style={{
                position: 'absolute',
                inset: 0,
                background:
                  'linear-gradient(122deg, rgba(255, 255, 255, 0.08) 0%, rgba(255, 255, 255, 0.02) 32%, rgba(255, 255, 255, 0) 52%)',
                pointerEvents: 'none',
                zIndex: 15,
              }}
            />
          </div>
        </div>
      </div>

      {/* Hinge Shadow Strip */}
      <div
        style={{
          width: lidWidth - 10,
          height: 5,
          background: 'linear-gradient(180deg, #0b0c0f 0%, #2a2e35 100%)',
          zIndex: 3,
        }}
      />

      {/* Brushed Metallic Aluminum Unibody Base */}
      <div
        style={{
          width: baseWidth,
          height: 22,
          borderRadius: '4px 4px 18px 18px',
          background:
            'linear-gradient(90deg, #989ea8 0%, #d4d8df 6%, #eceef2 22%, #dcdfe5 50%, #eceef2 78%, #d4d8df 94%, #989ea8 100%)',
          boxShadow:
            'inset 0 2px 2px rgba(255, 255, 255, 0.85), inset 0 -4px 6px rgba(36, 40, 48, 0.35), 0 20px 44px -10px rgba(18, 22, 20, 0.30)',
          position: 'relative',
          zIndex: 3,
        }}
      >
        {/* Center Thumb-Opening Notch */}
        <div
          style={{
            position: 'absolute',
            top: 0,
            left: '50%',
            transform: 'translateX(-50%)',
            width: 156,
            height: 8,
            borderRadius: '0 0 10px 10px',
            background: 'linear-gradient(180deg, #8e949f 0%, #b7bcc5 100%)',
            boxShadow: 'inset 0 1px 3px rgba(0, 0, 0, 0.28)',
          }}
        />
      </div>

      {/* Bottom Rubber Feet & Ground Contact Shadow */}
      <div
        style={{
          width: baseWidth - 90,
          height: 5,
          display: 'flex',
          justifyContent: 'space-between',
          zIndex: 2,
        }}
      >
        <div style={{ width: 68, height: 4, borderRadius: '0 0 4px 4px', backgroundColor: '#25282e' }} />
        <div style={{ width: 68, height: 4, borderRadius: '0 0 4px 4px', backgroundColor: '#25282e' }} />
      </div>

      {/* Soft Realistic Desk Shadow */}
      <div
        style={{
          position: 'absolute',
          bottom: -24,
          width: baseWidth + 40,
          height: 36,
          borderRadius: '50%',
          background:
            'radial-gradient(ellipse at center, rgba(24, 28, 24, 0.24) 0%, rgba(24, 28, 24, 0.08) 52%, rgba(24, 28, 24, 0) 78%)',
          filter: 'blur(6px)',
          zIndex: 1,
          pointerEvents: 'none',
        }}
      />
    </div>
  );
};
