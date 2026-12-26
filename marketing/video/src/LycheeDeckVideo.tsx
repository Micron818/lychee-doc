import React from 'react';
import { linearTiming, TransitionSeries } from '@remotion/transitions';
import { fade } from '@remotion/transitions/fade';
import { getSlideDurationFrames, SLIDE_NARRATIONS, type SlideId } from './data/narration';
import { TRANSITION_FRAMES } from './theme';
import { P01Cover } from './scenes/P01Cover';
import { P02Values } from './scenes/P02Values';
import { P03Blueprint } from './scenes/P03Blueprint';
import { P04MasterBom } from './scenes/P04MasterBom';
import { P05Pegging } from './scenes/P05Pegging';
import { P06Mrp } from './scenes/P06Mrp';
import { P07WorkOrder } from './scenes/P07WorkOrder';
import { P08Finance } from './scenes/P08Finance';
import { P09PdfI18n } from './scenes/P09PdfI18n';
import { P10Modules } from './scenes/P10Modules';
import { P11Governance } from './scenes/P11Governance';
import { P12Closing } from './scenes/P12Closing';

export const SCENE_COMPONENTS: Record<SlideId, React.FC> = {
  p01: P01Cover,
  p02: P02Values,
  p03: P03Blueprint,
  p04: P04MasterBom,
  p05: P05Pegging,
  p06: P06Mrp,
  p07: P07WorkOrder,
  p08: P08Finance,
  p09: P09PdfI18n,
  p10: P10Modules,
  p11: P11Governance,
  p12: P12Closing,
};

export function getTotalDurationFrames(): number {
  const sum = SLIDE_NARRATIONS.reduce((acc, s) => acc + getSlideDurationFrames(s.id), 0);
  const overlaps = (SLIDE_NARRATIONS.length - 1) * TRANSITION_FRAMES;
  return sum - overlaps;
}

export const LycheeDeckVideo: React.FC = () => {
  return (
    <TransitionSeries>
      {SLIDE_NARRATIONS.map((slide, idx) => {
        const Component = SCENE_COMPONENTS[slide.id];
        const durationInFrames = getSlideDurationFrames(slide.id);

        return (
          <React.Fragment key={slide.id}>
            {idx > 0 && (
              <TransitionSeries.Transition
                presentation={fade()}
                timing={linearTiming({ durationInFrames: TRANSITION_FRAMES })}
              />
            )}
            <TransitionSeries.Sequence durationInFrames={durationInFrames}>
              <Component />
            </TransitionSeries.Sequence>
          </React.Fragment>
        );
      })}
    </TransitionSeries>
  );
};
