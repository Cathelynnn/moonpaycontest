/**
 * Note: When using the Node.JS APIs, the config file
 * doesn't apply. Instead, pass options directly to the APIs.
 *
 * All configuration options: https://remotion.dev/docs/config
 */

import { Config } from "@remotion/cli/config";

Config.setRspack(true);
Config.setVideoImageFormat("jpeg");
Config.setOverwriteOutput(true);
Config.setDefaultPremountInSeconds(2);

// Offline machines: use a preinstalled headless Chromium if present.
import fs from "node:fs";
const localShell = "/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell";
if (fs.existsSync(localShell)) Config.setBrowserExecutable(localShell);
Config.setOverwriteOutput(true);
// WebGL without a GPU: SwiftShader via ANGLE.
Config.setChromiumOpenGlRenderer("swangle");
