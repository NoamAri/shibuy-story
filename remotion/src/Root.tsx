import React from 'react';
import { Composition } from 'remotion';
import { ComeHome } from './ComeHome';
import { TOTAL, FPS, W, H } from './lib';
import { Science } from './sci/Science';
import { TOTAL as SCI_TOTAL } from './sci/kit';

export const RemotionRoot: React.FC = () => (
  <>
    <Composition id="ComeHome" component={ComeHome} durationInFrames={TOTAL} fps={FPS} width={W} height={H} />
    <Composition id="Science" component={Science} durationInFrames={SCI_TOTAL} fps={FPS} width={W} height={H} />
  </>
);
