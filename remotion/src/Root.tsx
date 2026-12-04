import React from 'react';
import { Composition } from 'remotion';
import { ComeHome } from './ComeHome';
import { TOTAL, FPS, W, H } from './lib';

export const RemotionRoot: React.FC = () => (
  <Composition id="ComeHome" component={ComeHome} durationInFrames={TOTAL} fps={FPS} width={W} height={H} />
);
