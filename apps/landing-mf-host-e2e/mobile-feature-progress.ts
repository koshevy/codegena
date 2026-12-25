const desktopChapterStops = [0, 4, 8, 11, 13, 15, 17];
const mobileChapterLength = 2;

/** Keeps existing story checkpoints at the same chapter and stage of playback. */
export function getMobileFeatureProgress(progress: number): number {
  const position = progress * 17;
  const endIndex = desktopChapterStops.findIndex((stop) => position < stop);

  if (endIndex === -1) {
    return 1 + (position - 17) / 12;
  }

  const chapter = Math.max(0, endIndex - 1);
  const start = desktopChapterStops[chapter];
  const end = desktopChapterStops[chapter + 1];
  const chapterProgress = (position - start) / (end - start);

  return ((chapter + chapterProgress) * mobileChapterLength) / 12;
}
