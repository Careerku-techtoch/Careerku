import React from 'react';
import { Audio, Sequence, staticFile } from 'remotion';

interface VoClip {
  id: string;
  file: string;
  startFrame: number;
  /** Exact measured duration in frames @ 60fps */
  durationFrames: number;
}

/**
 * Sparse, breathable 1-person English Voiceover (Andrew Neural) synced to Versi 1 (4875 frames = 81.25s).
 * Leaves generous 1.2s–3.6s visual & musical breathing gaps between thoughts!
 */
const VO_CLIPS: readonly VoClip[] = [
  { id: 'vo-01-team', file: 'audio/vo-01-team.mp3', startFrame: 30, durationFrames: 248 },
  { id: 'vo-02-hook', file: 'audio/vo-02-hook.mp3', startFrame: 372, durationFrames: 338 },
  { id: 'vo-03-problem', file: 'audio/vo-03-problem.mp3', startFrame: 860, durationFrames: 278 },
  { id: 'vo-04-reveal', file: 'audio/vo-04-reveal.mp3', startFrame: 1352, durationFrames: 112 },
  { id: 'vo-05-solution', file: 'audio/vo-05-solution.mp3', startFrame: 1530, durationFrames: 346 },
  { id: 'vo-06-welcome', file: 'audio/vo-06-welcome.mp3', startFrame: 2010, durationFrames: 311 },
  { id: 'vo-07-discover', file: 'audio/vo-07-discover.mp3', startFrame: 2560, durationFrames: 287 },
  { id: 'vo-08-analyze', file: 'audio/vo-08-analyze.mp3', startFrame: 3120, durationFrames: 190 },
  { id: 'vo-09-tracker', file: 'audio/vo-09-tracker.mp3', startFrame: 3595, durationFrames: 223 },
  { id: 'vo-10-progress', file: 'audio/vo-10-progress.mp3', startFrame: 3948, durationFrames: 608 },
  { id: 'vo-11-outro', file: 'audio/vo-11-outro.mp3', startFrame: 4655, durationFrames: 197 },
];

const BGM_BASE_VOL = 0.34;
const BGM_DUCK_VOL = 0.13;
const DUCK_RAMP_FRAMES = 18;

/** Smooth automatic sidechain ducking so Andrew's voice is always studio-clear over the warm BGM */
function getBgmVolume(frame: number): number {
  let duckFactor = 0; // 0 = full BGM, 1 = fully ducked under voice

  for (const clip of VO_CLIPS) {
    const start = clip.startFrame - 8;
    const end = clip.startFrame + clip.durationFrames + 10;

    if (frame >= start - DUCK_RAMP_FRAMES && frame <= end + DUCK_RAMP_FRAMES) {
      let localDuck = 1;
      if (frame < start) {
        localDuck = (frame - (start - DUCK_RAMP_FRAMES)) / DUCK_RAMP_FRAMES;
      } else if (frame > end) {
        localDuck = 1 - (frame - end) / DUCK_RAMP_FRAMES;
      }
      if (localDuck > duckFactor) {
        duckFactor = localDuck;
      }
    }
  }

  // Smooth fade-out at very end of video (4790..4875)
  const outroFade = frame > 4790 ? Math.max(0, 1 - (frame - 4790) / 85) : 1;
  const vol = BGM_BASE_VOL * (1 - duckFactor) + BGM_DUCK_VOL * duckFactor;
  return vol * outroFade;
}

export const AudioTrack: React.FC = () => {
  return (
    <>
      {/* Cohesive Warm Earth-Botanical Studio BGM with Smooth Sidechain Ducking */}
      <Audio src={staticFile('audio/bgm-careerku.mp3')} volume={getBgmVolume} />

      {/* Synced Breathable Andrew VO Clips */}
      {VO_CLIPS.map((clip) => (
        <Sequence
          key={clip.id}
          from={clip.startFrame}
          durationInFrames={clip.durationFrames + 18}
        >
          <Audio src={staticFile(clip.file)} volume={0.96} />
        </Sequence>
      ))}
    </>
  );
};
