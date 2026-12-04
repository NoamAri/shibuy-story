import { Config } from '@remotion/cli/config';
Config.setVideoImageFormat('jpeg');
Config.setJpegQuality(92);
Config.setBrowserExecutable(process.env.CHROME_PATH || null);
Config.setChromiumOpenGlRenderer('swangle');
