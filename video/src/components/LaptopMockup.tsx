import React from 'react';
import { POPPINS_FONT } from '../theme';

interface LaptopMockupProps {
  /** Inner screen width (16:10 MacBook Pro ratio by default) */
  screenWidth?: number;
  screenHeight?: number;
  /** CSS 3D perspective distance in px */
  perspective?: number;
  /** 3D pitch (tilt forward/backward in deg) */
  rotateX?: number;
  /** 3D yaw (angle left/right in deg — like dynamic product reels) */
  rotateY?: number;
  /** 2D/3D diagonal roll tilt in deg */
  rotateZ?: number;
  /** Extra horizontal light glare sweep offset (-100..100) */
  glareOffset?: number;
  children: React.ReactNode;
}

/**
 * Photorealistic 3D-Capable MacBook-style Laptop Mockup (16:10 Retina display):
 * - True CSS 3D perspective (`rotateX`, `rotateY`, `rotateZ`)
 * - Dynamic metallic aluminum lid extrusion depth that reveals realistic side thickness when angled
 * - Directional ground shadow & live moving glass screen glare reacting to tilt angle
 * - Dark anodized lid, black glass bezel, camera notch & brushed silver unibody base
 */
export const LaptopMockup: React.FC<LaptopMockupProps> = ({
  screenWidth = 1088,
  screenHeight = 680,
  perspective = 1850,
  rotateX = 0,
  rotateY = 0,
  rotateZ = 0,
  glareOffset = 0,
  children,
}) => {
  const bezelPadX = 18;
  const bezelPadTop = 22;
  const bezelPadBottom = 20;
  const lidWidth = screenWidth + bezelPadX * 2;
  const lidHeight = screenHeight + bezelPadTop + bezelPadBottom;
  const baseWidth = lidWidth + 164;

  // Dynamic 3D side extrusion thickness on the lid when angled (just like thick angled device bezels!)
  const sideStepX = Math.max(-14, Math.min(14, -rotateY * 0.62));
  const sideStepY = Math.max(-8, Math.min(8, rotateX * 0.45));
  const lidExtrusionShadows = [
    `${(sideStepX * 0.25).toFixed(1)}px ${(sideStepY * 0.25).toFixed(1)}px 0 #2f343d`,
    `${(sideStepX * 0.5).toFixed(1)}px ${(sideStepY * 0.5).toFixed(1)}px 0 #262a32`,
    `${(sideStepX * 0.75).toFixed(1)}px ${(sideStepY * 0.75).toFixed(1)}px 0 #1c2026`,
    `${sideStepX.toFixed(1)}px ${sideStepY.toFixed(1)}px 0 #14171c`,
    `${(sideStepX * 1.4).toFixed(1)}px ${26 + Math.abs(sideStepY)}px 68px -14px rgba(16, 22, 20, 0.36)`,
  ].join(', ');

  // Dynamic brushed-aluminum base depth & directional desk shadow
  const baseSideX = Math.max(-12, Math.min(12, -rotateY * 0.52));
  const baseExtrusionShadows = [
    'inset 0 2px 2px rgba(255, 255, 255, 0.88)',
    'inset 0 -4px 6px rgba(36, 40, 48, 0.36)',
    `${(baseSideX * 0.4).toFixed(1)}px 3px 0 #9aa0aa`,
    `${(baseSideX * 0.8).toFixed(1)}px 5px 0 #7b818c`,
    `${(baseSideX * 1.5).toFixed(1)}px 22px 46px -8px rgba(16, 22, 20, 0.32)`,
  ].join(', ');

  // Screen glass reflection sweeps across display smoothly as laptop tilts
  const glarePos = 24 + rotateY * 2.1 + glareOffset;
  const shadowShiftX = -rotateY * 2.4;

  const has3D = rotateX !== 0 || rotateY !== 0 || rotateZ !== 0;

  return (
    <div
      style={{
        perspective: `${perspective}px`,
        perspectiveOrigin: '50% 50%',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          position: 'relative',
          fontFamily: POPPINS_FONT,
          transform: has3D
            ? `rotateX(${rotateX}deg) rotateY(${rotateY}deg) rotateZ(${rotateZ}deg)`
            : undefined,
          transformStyle: 'preserve-3d',
        }}
      >
        {/* Top Lid & Glass Display */}
        <div
          style={{
            width: lidWidth,
            height: lidHeight,
            borderRadius: '26px 26px 4px 4px',
            background: 'linear-gradient(180deg, #323740 0%, #15181d 100%)',
            padding: 3,
            boxShadow: lidExtrusionShadows,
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
                  background:
                    'radial-gradient(circle at 35% 35%, #3c4d66 0%, #121720 65%, #07090d 100%)',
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

              {/* Dynamic Studio Glass Screen Reflection (moves as MacBook rotates!) */}
              <div
                style={{
                  position: 'absolute',
                  inset: 0,
                  background: `linear-gradient(118deg, rgba(255, 255, 255, 0) ${glarePos - 26}%, rgba(255, 255, 255, 0.13) ${glarePos}%, rgba(255, 255, 255, 0.04) ${glarePos + 14}%, rgba(255, 255, 255, 0) ${glarePos + 32}%)`,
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
            boxShadow: baseExtrusionShadows,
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
          <div
            style={{
              width: 68,
              height: 4,
              borderRadius: '0 0 4px 4px',
              backgroundColor: '#25282e',
            }}
          />
          <div
            style={{
              width: 68,
              height: 4,
              borderRadius: '0 0 4px 4px',
              backgroundColor: '#25282e',
            }}
          />
        </div>

        {/* Soft Dynamic Directional Desk Shadow */}
        <div
          style={{
            position: 'absolute',
            bottom: -26,
            width: baseWidth + 46,
            height: 38,
            borderRadius: '50%',
            background:
              'radial-gradient(ellipse at center, rgba(20, 26, 22, 0.28) 0%, rgba(20, 26, 22, 0.10) 52%, rgba(20, 26, 22, 0) 78%)',
            filter: 'blur(7px)',
            transform: `translateX(${shadowShiftX}px)`,
            zIndex: 1,
            pointerEvents: 'none',
          }}
        />
      </div>
    </div>
  );
};
