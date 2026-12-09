import { describe, expect, it } from '@rstest/core';
import type { FrameMap } from '../src/component/player/scenes/frame-calculator';
import {
  isNoteShown,
  placeNotesOnFrames,
} from '../src/component/player/scenes/note-frames';

const frameMap = {
  scriptFrames: [
    { type: 'img', startFrame: 0, durationInFrames: 9, capturedAt: 100 },
    { type: 'insight', startFrame: 9, durationInFrames: 30, capturedAt: 100 },
    { type: 'spinning-pointer', startFrame: 39, durationInFrames: 9 },
    { type: 'img', startFrame: 48, durationInFrames: 15, capturedAt: 200 },
    { type: 'img', startFrame: 63, durationInFrames: 6 },
  ],
  totalDurationInFrames: 69,
  fps: 30,
  stepsDurationInFrames: 69,
  imageWidth: 100,
  imageHeight: 100,
} as FrameMap;

const note = (ts: number) => ({ ts, title: `note ${ts}` });

describe('placeNotesOnFrames', () => {
  it('places a note on the first screenshot taken at or after it', () => {
    const [before, between, same] = placeNotesOnFrames(
      [note(50), note(150), note(200)],
      frameMap,
      62,
    );
    expect(before).toMatchObject({ startFrame: 0, nextPictureFrame: 48 });
    expect(between).toMatchObject({ startFrame: 48, nextPictureFrame: 69 });
    expect(same).toMatchObject({ startFrame: 48, nextPictureFrame: 69 });
  });

  it('places a note after the last screenshot on the last step frame', () => {
    const [after] = placeNotesOnFrames([note(300)], frameMap, 62);
    expect(after).toMatchObject({ startFrame: 62, nextPictureFrame: 69 });
  });
});

describe('isNoteShown', () => {
  const placed = { note: note(150), startFrame: 48, nextPictureFrame: 63 };

  it('shows the note until the picture changes', () => {
    expect(isNoteShown(placed, 47, 10)).toBe(false);
    expect(isNoteShown(placed, 48, 10)).toBe(true);
    expect(isNoteShown(placed, 62, 10)).toBe(true);
    expect(isNoteShown(placed, 63, 10)).toBe(false);
  });

  it('keeps the note for at least the minimum frames', () => {
    expect(isNoteShown(placed, 70, 30)).toBe(true);
    expect(isNoteShown(placed, 78, 30)).toBe(false);
  });
});
