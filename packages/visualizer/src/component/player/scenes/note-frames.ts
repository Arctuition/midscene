import type { ExecutionTaskNote } from '@midscene/core';
import type { AnimationScript } from '../../../utils/replay-scripts';
import type { FrameMap } from './frame-calculator';

export const noteMinShowMs = 1000;

export interface NoteOnFrames {
  note: ExecutionTaskNote;
  startFrame: number;
  // Where the picture changes after startFrame.
  nextPictureFrame: number;
}

// Every note once, in time order. Scripts of one task share one notes array.
export const notesInScripts = (
  scripts: AnimationScript[],
): ExecutionTaskNote[] => {
  const noteLists = new Set(scripts.map((script) => script.notes));
  return [...noteLists]
    .flatMap((notes) => notes ?? [])
    .sort((a, b) => a.ts - b.ts);
};

// A note shows with the first screenshot taken at or after it,
// so it happened between that screenshot and the one before.
// A note after the last screenshot shows on the last frame of the steps.
export const placeNotesOnFrames = (
  notes: ExecutionTaskNote[],
  frameMap: FrameMap,
  lastStepFrame: number,
): NoteOnFrames[] => {
  const shots = frameMap.scriptFrames.filter(
    (frame) => frame.capturedAt !== undefined,
  );
  return notes.map((note) => {
    const index = shots.findIndex((shot) => shot.capturedAt! >= note.ts);
    if (index === -1) {
      return {
        note,
        startFrame: lastStepFrame,
        nextPictureFrame: frameMap.totalDurationInFrames,
      };
    }
    const shot = shots[index];
    const nextPicture = shots
      .slice(index + 1)
      .find((frame) => frame.capturedAt !== shot.capturedAt);
    return {
      note,
      startFrame: shot.startFrame,
      nextPictureFrame:
        nextPicture?.startFrame ?? frameMap.totalDurationInFrames,
    };
  });
};

// Shown until the picture changes, and for at least minFrames.
export const isNoteShown = (
  placed: NoteOnFrames,
  frame: number,
  minFrames: number,
): boolean =>
  frame >= placed.startFrame &&
  frame < Math.max(placed.nextPictureFrame, placed.startFrame + minFrames);
