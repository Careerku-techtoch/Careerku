import React from 'react';
import { AbsoluteFill, Sequence } from 'remotion';
import { Scene0TeamIntro } from './scenes/Scene0TeamIntro';
import { Scene1Intro } from './scenes/Scene1Intro';
import { Scene2Hook } from './scenes/Scene2Hook';
import { Scene3Problem } from './scenes/Scene3Problem';
import { Scene4SolutionVideo } from './scenes/Scene4SolutionVideo';
import { Scene4Discover } from './scenes/Scene4Discover';
import { Scene5Analyze } from './scenes/Scene5Analyze';
import { Scene6TrackerOutro } from './scenes/Scene6TrackerOutro';

/**
 * Version 1 — Total Duration: 60.25 seconds (3615 frames @ 60fps)
 * - 0:00.0–0:05.5  (330f) : Opening — "The Team" 2x2 Animated Vector Introduction
 * - 0:05.5–0:13.0  (450f) : Hook — Confused Students in Illustrated Campus Lounge
 * - 0:13.0–0:22.0  (540f) : Extended Problem — 16-Card Notification Pileup + Eligibility Doubt
 * - 0:22.0–0:24.75 (165f) : MID-VIDEO BRAND REVEAL — Careerku Compass Logo on Deep Forest Emerald Spotlight
 * - 0:24.75–0:32.25 (450f): AI Scraper in Action -> Realistic MacBook Laptop Reveal
 * - 0:32.25–0:41.25 (540f): Real Discover UI on MacBook Laptop + Pop-Out 93% Match Card
 * - 0:41.25–0:49.75 (510f): Real AI Analysis UI on MacBook Laptop + Clean 3-Line Copy
 * - 0:49.75–1:00.25 (630f): Real Tracker & Unified Dashboard on MacBook Laptop + Outro Wipe
 */
export const CareerkuExplainer: React.FC = () => {
  return (
    <AbsoluteFill style={{ backgroundColor: '#d3e1d7' }}>
      <Sequence from={0} durationInFrames={330}>
        <Scene0TeamIntro />
      </Sequence>

      <Sequence from={330} durationInFrames={450}>
        <Scene2Hook />
      </Sequence>

      <Sequence from={780} durationInFrames={540}>
        <Scene3Problem />
      </Sequence>

      <Sequence from={1320} durationInFrames={165}>
        <Scene1Intro />
      </Sequence>

      <Sequence from={1485} durationInFrames={450}>
        <Scene4SolutionVideo />
      </Sequence>

      <Sequence from={1935} durationInFrames={540}>
        <Scene4Discover />
      </Sequence>

      <Sequence from={2475} durationInFrames={510}>
        <Scene5Analyze />
      </Sequence>

      <Sequence from={2985} durationInFrames={630}>
        <Scene6TrackerOutro />
      </Sequence>
    </AbsoluteFill>
  );
};
