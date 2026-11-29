import React from 'react';
import { AbsoluteFill, Sequence } from 'remotion';
import { YCScene1OrbitProblem } from './yc/YCScene1OrbitProblem';
import { YCScene2LogoAndSCurve } from './yc/YCScene2LogoAndSCurve';
import { YCScene3MacroUIDiscover } from './yc/YCScene3MacroUIDiscover';
import { YCScene4DepthCarouselAnalyze } from './yc/YCScene4DepthCarouselAnalyze';
import { YCScene5DashboardAndOrbit } from './yc/YCScene5DashboardAndOrbit';
import { YCScene6CursorCTAOutro } from './yc/YCScene6CursorCTAOutro';

/**
 * Version 2 (YC SaaS Explainer Style — inspired by Flike / What a Story)
 * Total Duration: 47.5 seconds (2850 frames @ 60fps, 1920x1080)
 * - 0:00.0–0:08.5 (510f) : Orbiting Problem Icons + 2.5D Depth-of-Field Notification Clutter
 * - 0:08.2–0:17.5 (558f) : Crisp Compass Logo Reveal -> 3-Node Multi-Color S-Curve Ribbon
 * - 0:17.5–0:26.5 (540f) : Macro UI Zoom (Discover) + Animated Cursor Click + Confetti Burst
 * - 0:26.5–0:35.0 (510f) : 2.5D Depth-Layered Carousel (AI Skill Gap Analysis) + Cursor Click
 * - 0:35.0–0:42.5 (450f) : Tracker -> Unified Dashboard + Positive Resolution Orbit
 * - 0:42.5–0:47.5 (300f) : Clean Light Outro + Cursor-Clicked CTA Pill + Confetti
 */
export const CareerkuExplainerYC: React.FC = () => {
  return (
    <AbsoluteFill style={{ backgroundColor: '#f5f9f6' }}>
      <Sequence from={0} durationInFrames={510}>
        <YCScene1OrbitProblem />
      </Sequence>

      <Sequence from={492} durationInFrames={558}>
        <YCScene2LogoAndSCurve />
      </Sequence>

      <Sequence from={1050} durationInFrames={540}>
        <YCScene3MacroUIDiscover />
      </Sequence>

      <Sequence from={1590} durationInFrames={510}>
        <YCScene4DepthCarouselAnalyze />
      </Sequence>

      <Sequence from={2100} durationInFrames={450}>
        <YCScene5DashboardAndOrbit />
      </Sequence>

      <Sequence from={2550} durationInFrames={300}>
        <YCScene6CursorCTAOutro />
      </Sequence>
    </AbsoluteFill>
  );
};
