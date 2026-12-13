/**
 * All configuration options: https://remotion.dev/docs/config
 */
import { Config } from '@remotion/cli/config';
import fs from 'node:fs';

Config.setRspack(true);
Config.setVideoImageFormat('jpeg');
Config.setOverwriteOutput(true);
Config.setDefaultPremountInSeconds(2);
// WebGL without a GPU: SwiftShader via ANGLE.
Config.setChromiumOpenGlRenderer('swangle');

// Optional: use a preinstalled headless Chromium if present (offline machines).
const localShell = '/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell';
if (fs.existsSync(localShell)) Config.setBrowserExecutable(localShell);
