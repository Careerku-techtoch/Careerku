import React from 'react';
import { AbsoluteFill, Sequence } from 'remotion';
import { AudioTrack } from './components/AudioTrack';
import { Scene0TeamIntro } from './scenes/Scene0TeamIntro';
import { Scene1Intro } from './scenes/Scene1Intro';
import { Scene2Hook } from './scenes/Scene2Hook';
import { Scene3Problem } from './scenes/Scene3Problem';
import { Scene4SolutionVideo } from './scenes/Scene4SolutionVideo';
import { Scene4Welcome } from './scenes/Scene4Welcome';
import { Scene4Discover } from './scenes/Scene4Discover';
import { Scene5Analyze } from './scenes/Scene5Analyze';
import { Scene6TrackerOutro } from './scenes/Scene6TrackerOutro';
import { Scene7ProgressOutro } from './scenes/Scene7ProgressOutro';

/**
 * Version 1 — Total Duration: 81.25 seconds (4875 frames @ 60fps)
 * - 0:00.0–0:05.5  (330f) : Opening — "The Techtoch Team" + Smarter Campus and Learning
 * - 0:05.5–0:13.0  (450f) : Hook — Confused Students in Illustrated Campus Lounge
 * - 0:13.0–0:22.0  (540f) : Extended Problem — 16-Card Notification Pileup + Eligibility Doubt
 * - 0:22.0–0:24.75 (165f) : MID-VIDEO BRAND REVEAL — Careerku on Warm Earth-Botanical Aurora
 * - 0:24.75–0:32.25 (450f): AI Scraper in Action -> 3D MacBook Reveal (Welcome Hero)
 * - 0:32.25–0:41.25 (540f): Real Welcome Screen Auto-Scroll + Directional GSAP Section Reveals -> Click CTA
 * - 0:41.25–0:50.25 (540f): Real Discover UI on 3D MacBook + Pop-Out 93% Match Card
 * - 0:50.25–0:58.75 (510f): Real AI Analysis UI on 3D MacBook + Clean 3-Line Copy
 * - 0:58.75–1:05.25 (390f): Real Tracker & Unified Dashboard on 3D MacBook
 * - 1:05.25–1:21.25 (960f): Honest Progress & Next Steps (Completed vs To Be Developed) + Aurora Outro Wipe
 * + Clear Audio: Breathable Andrew VO + Warm Earth-Botanical Studio BGM with smooth auto-ducking
 */
export const CareerkuExplainer: React.FC = () => {
  return (
    <AbsoluteFill style={{ backgroundColor: '#d3e1d7' }}>
      <AudioTrack />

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
        <Scene4Welcome />
      </Sequence>

      <Sequence from={2475} durationInFrames={540}>
        <Scene4Discover />
      </Sequence>

      <Sequence from={3015} durationInFrames={510}>
        <Scene5Analyze />
      </Sequence>

      <Sequence from={3525} durationInFrames={390}>
        <Scene6TrackerOutro />
      </Sequence>

      <Sequence from={3915} durationInFrames={960}>
        <Scene7ProgressOutro />
      </Sequence>
    </AbsoluteFill>
  );
};
