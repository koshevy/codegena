import { execFile } from 'node:child_process';
import { promisify } from 'node:util';

const decodeVideo = promisify(execFile);
const searchRadius = 12;

interface Point {
  x: number;
  y: number;
}

interface Bounds extends Point {
  width: number;
  height: number;
}

interface Edge {
  index: number;
  contrast: number;
}

function horizontalContrast(frame: Buffer, index: number): number {
  return frame[index + 1] - frame[index - 1];
}

function readEdges(frame: Buffer, width: number, height: number): Edge[] {
  const edges: Edge[] = [];

  // Text edges survive background motion and recording compression.
  for (let y = searchRadius; y < height - searchRadius; y += 1) {
    for (let x = searchRadius + 1; x < width - searchRadius - 1; x += 1) {
      const index = y * width + x;
      const contrast = horizontalContrast(frame, index);

      if (Math.abs(contrast) >= 48) {
        edges.push({ index, contrast });
      }
    }
  }

  if (edges.length < 24) {
    throw new Error('The reference frame has no readable text in the measured region.');
  }

  return edges;
}

function findOffset(
  frame: Buffer,
  width: number,
  edges: Edge[],
  referenceEnergy: number,
): Point {
  let bestMatch = 0;
  let offset = { x: 0, y: 0 };

  for (let y = -searchRadius; y <= searchRadius; y += 1) {
    for (let x = -searchRadius; x <= searchRadius; x += 1) {
      const shift = y * width + x;
      let correlation = 0;
      let frameEnergy = 0;

      for (const { index, contrast } of edges) {
        const sample = horizontalContrast(frame, index + shift);

        correlation += sample * contrast;
        frameEnergy += sample ** 2;
      }

      // Normalize contrast so the moving glow can change brightness without moving text.
      const match = correlation / Math.sqrt(referenceEnergy * frameEnergy);

      if (match > bestMatch) {
        bestMatch = match;
        offset = { x, y };
      }
    }
  }

  if (bestMatch < 0.68) {
    throw new Error('The text changed or moved outside the measured region in Safari.');
  }

  return offset;
}

/** Track visible text in native frames, using the browser bounds to place the crop. */
export async function measureSafariPosition(
  video: string,
  viewportWidth: number,
  origin: Point,
  region: Bounds,
): Promise<Point[]> {
  const x = Math.floor(origin.x + region.x) - searchRadius;
  const y = Math.floor(origin.y + region.y) - searchRadius;
  const width = Math.ceil(region.width) + 2 * searchRadius;
  const height = Math.ceil(region.height) + 2 * searchRadius;
  const crop = `crop=${width}:${height}:${x}:${y}:exact=1`;

  const { stdout: frames } = await decodeVideo(process.env['FFMPEG_PATH'] ?? 'ffmpeg', [
    '-v', 'error',
    '-i', video,
    '-an',
    '-vf', `scale=${viewportWidth}:-2,format=gray,${crop}`,
    '-vsync', '0',
    '-f', 'rawvideo',
    'pipe:1',
  ], { encoding: 'buffer', maxBuffer: 32 * 1024 * 1024 });

  const frameSize = width * height;

  if (frames.length === 0 || frames.length % frameSize !== 0) {
    throw new Error('FFmpeg did not return complete native frames.');
  }

  const edges = readEdges(frames.subarray(0, frameSize), width, height);
  const referenceEnergy = edges.reduce((sum, { contrast }) => sum + contrast ** 2, 0);

  const reference = {
    x: x + Math.min(...edges.map(({ index }) => index % width)) - origin.x,
    y: y + Math.floor(edges[0].index / width) - origin.y,
  };

  const positions: Point[] = [];

  for (let start = 0; start < frames.length; start += frameSize) {
    const frame = frames.subarray(start, start + frameSize);
    const offset = findOffset(frame, width, edges, referenceEnergy);

    positions.push({ x: reference.x + offset.x, y: reference.y + offset.y });
  }

  return positions;
}
