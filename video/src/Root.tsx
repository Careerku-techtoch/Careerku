import React from 'react';
import { Composition } from 'remotion';
import { CareerkuExplainer } from './CareerkuExplainer';
import { CareerkuExplainerYC } from './CareerkuExplainerYC';

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="CareerkuExplainer"
        component={CareerkuExplainer}
        durationInFrames={4155}
        fps={60}
        width={1920}
        height={1080}
      />
      <Composition
        id="CareerkuExplainerYC"
        component={CareerkuExplainerYC}
        durationInFrames={2850}
        fps={60}
        width={1920}
        height={1080}
      />
    </>
  );
};
