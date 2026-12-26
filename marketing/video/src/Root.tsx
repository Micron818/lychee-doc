import type React from 'react';
import { Composition, Folder } from 'remotion';
import { getSlideDurationFrames, SLIDE_NARRATIONS } from './data/narration';
import { getTotalDurationFrames, LycheeDeckVideo, SCENE_COMPONENTS } from './LycheeDeckVideo';
import { VIDEO_FPS, VIDEO_HEIGHT, VIDEO_WIDTH } from './theme';

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="LycheeDeckVideo"
        component={LycheeDeckVideo}
        durationInFrames={getTotalDurationFrames()}
        fps={VIDEO_FPS}
        width={VIDEO_WIDTH}
        height={VIDEO_HEIGHT}
      />

      <Folder name="Slides">
        {SLIDE_NARRATIONS.map((slide) => (
          <Composition
            key={slide.id}
            id={`Slide-${slide.id.toUpperCase()}`}
            component={SCENE_COMPONENTS[slide.id]}
            durationInFrames={getSlideDurationFrames(slide.id)}
            fps={VIDEO_FPS}
            width={VIDEO_WIDTH}
            height={VIDEO_HEIGHT}
          />
        ))}
      </Folder>
    </>
  );
};
