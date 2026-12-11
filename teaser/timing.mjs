import { openingPose } from '../dist/js/opening-pose.js';

export const FPS = 24;
export const WIDTH = 1920;
export const HEIGHT = 1080;
export const FRAMES = FPS * 9;
export const poseAtFrame = (frame) => openingPose(Math.min(1, frame / (FPS * 8)));
