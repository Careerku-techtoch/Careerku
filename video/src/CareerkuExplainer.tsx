import React from 'react';
import { AbsoluteFill, Sequence } from 'remotion';
import { Scene1Intro } from './scenes/Scene1Intro';
import { Scene2Hook } from './scenes/Scene2Hook';
import { Scene3Problem } from './scenes/Scene3Problem';
import { Scene4SolutionVideo } from './scenes/Scene4SolutionVideo';
import { Scene4Discover } from './scenes/Scene4Discover';
import { Scene5Analyze } from './scenes/Scene5Analyze';
import { Scene6TrackerOutro } from './scenes/Scene6TrackerOutro';
import { COLORS } from './theme';

/**
 * Total Duration: ~54.35 seconds (3261 frames @ 60fps) — balanced, crisp tempo
 * - 0:00.0–0:02.6  (156f) : Scene 1 — New Careerku Compass Logo Intro
 * - 0:02.35–0:09.85 (450f): Scene 2 — Animated Confused Students -> Direct Problem Hook
 * - 0:09.85–0:18.85 (540f): Scene 3 — 16-Card Notification Avalanche + Eligibility Doubt
 * - 0:18.85–0:26.35 (450f): Scene 4 — AI Scraper in Action -> Realistic MacBook Laptop Reveal
 * - 0:26.35–0:35.35 (540f): Scene 5 — Real Discover UI on Laptop + Pop-Out 93% Match Card
 * - 0:35.35–0:43.85 (510f): Scene 6 — Real AI Analysis UI on Laptop + Plus-Plus Coach Copy
 * - 0:43.85–0:54.35 (630f): Scene 7 — Real Tracker & Unified Dashboard on Laptop + Outro Wipe
 */
export const CareerkuExplainer: React.FC = () => {
  return (
    <AbsoluteFill style={{ backgroundColor: COLORS.bgCream }}>
      <Sequence from={0} durationInFrames={156}>
        <Scene1Intro />
      </Sequence>

      <Sequence from={141} durationInFrames={450}>
        <Scene2Hook />
      </Sequence>

      <Sequence from={591} durationInFrames={540}>
        <Scene3Problem />
      </Sequence>

      <Sequence from={1131} durationInFrames={450}>
        <Scene4SolutionVideo />
      </Sequence>

      <Sequence from={1581} durationInFrames={540}>
        <Scene4Discover />
      </Sequence>

      <Sequence from={2121} durationInFrames={510}>
        <Scene5Analyze />
      </Sequence>

      <Sequence from={2631} durationInFrames={630}>
        <Scene6TrackerOutro />
      </Sequence>
    </AbsoluteFill>
  );
};
