import React from 'react';
import { Composition } from 'remotion';
import { ComeHome } from './ComeHome';
import { TOTAL, FPS, W, H } from './lib';
import { Science } from './sci/Science';
import { TOTAL as SCI_TOTAL } from './sci/kit';
import { Survived, tl as survivedTL } from './v/survived/Survived';
import { Myth, tl as mythTL } from './v/myth/Myth';
import { Garagara, tl as garaTL } from './v/garagara/Garagara';
import { Twenty, tl as twentyTL } from './v/twenty/Twenty';
import { Frog, tl as frogTL } from './v/frog/Frog';

export const RemotionRoot: React.FC = () => (
  <>
    <Composition id="ComeHome" component={ComeHome} durationInFrames={TOTAL} fps={FPS} width={W} height={H} />
    <Composition id="Science" component={Science} durationInFrames={SCI_TOTAL} fps={FPS} width={W} height={H} />
    <Composition id="Survived" component={Survived} durationInFrames={survivedTL.TOTAL} fps={FPS} width={W} height={H} />
    <Composition id="Myth" component={Myth} durationInFrames={mythTL.TOTAL} fps={FPS} width={W} height={H} />
    <Composition id="Garagara" component={Garagara} durationInFrames={garaTL.TOTAL} fps={FPS} width={W} height={H} />
    <Composition id="Twenty" component={Twenty} durationInFrames={twentyTL.TOTAL} fps={FPS} width={W} height={H} />
    <Composition id="Frog" component={Frog} durationInFrames={frogTL.TOTAL} fps={FPS} width={W} height={H} />
  </>
);
