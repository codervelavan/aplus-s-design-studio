import React, {useLayoutEffect, useRef} from 'react';
import {AbsoluteFill, Composition, registerRoot, useCurrentFrame} from 'remotion';
import {House} from '../dist/reveal/architecture.js';
import {FPS, WIDTH, HEIGHT, FRAMES, poseAtFrame} from './timing.mjs';

function Teaser() {
  const frame = useCurrentFrame();
  const canvas = useRef(null);
  const house = useRef(null);
  useLayoutEffect(() => {
    house.current = new House(document.createElement('canvas'), {theme: 'paper'});
    house.current.setSize(WIDTH, HEIGHT);
    return () => house.current.renderer.dispose();
  }, []);
  useLayoutEffect(() => {
    house.current.frame(poseAtFrame(frame), -1);
    const context = canvas.current.getContext('2d');
    context.drawImage(house.current.renderer.domElement, 0, 0, WIDTH, HEIGHT);
    if (frame >= FPS * 8) {
      const title = 'A+S Design Studio';
      context.font = '48px Georgia';
      context.fillStyle = '#f5f2eb';
      context.fillRect(80, HEIGHT - 162, context.measureText(title).width + 56, 92);
      context.fillStyle = '#1a1d1a';
      context.fillText(title, 108, HEIGHT - 104);
    }
  }, [frame]);
  return <AbsoluteFill style={{backgroundColor: '#f5f2eb'}}>
    <canvas ref={canvas} width={WIDTH} height={HEIGHT} />
  </AbsoluteFill>;
}

registerRoot(() => <Composition id="AplusTeaser" component={Teaser} fps={FPS} width={WIDTH}
  height={HEIGHT} durationInFrames={FRAMES} />);
