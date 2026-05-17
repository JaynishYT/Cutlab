import { FFmpeg } from '@ffmpeg/ffmpeg';
import { fetchFile, toBlobURL } from '@ffmpeg/util';
import { ffmpegFilter } from './filters';

const ffmpeg = new FFmpeg();
let loaded = false;

export async function loadFFmpeg(): Promise<void> {
  if (loaded) return;
  const base = 'https://unpkg.com/@ffmpeg/core@0.12.6/dist/esm';
  await ffmpeg.load({
    coreURL: await toBlobURL(`${base}/ffmpeg-core.js`, 'text/javascript'),
    wasmURL: await toBlobURL(`${base}/ffmpeg-core.wasm`, 'application/wasm'),
  });
  loaded = true;
}

export interface ExportOptions {
  resolution: '720p' | '1080p';
  format: 'mp4' | 'webm';
  trimStart?: number;
  trimEnd?: number;
  filter?: string;
  speed?: number;
}

export async function exportVideo(
  blob: Blob,
  options: ExportOptions,
  onProgress: (p: number) => void
): Promise<Blob> {
  await loadFFmpeg();
  ffmpeg.on('progress', ({ progress }) =>
    onProgress(Math.round(Math.min(100, progress * 100)))
  );

  const { resolution, format, trimStart = 0, trimEnd, filter = '', speed = 1 } =
    options;
  const height = resolution === '1080p' ? 1080 : 720;
  const ext = format === 'webm' ? 'webm' : 'mp4';
  const vfParts: string[] = [`scale=-2:${height}`];
  const ff = ffmpegFilter(filter);
  if (ff) vfParts.push(ff);
  if (speed !== 1) vfParts.push(`setpts=PTS/${speed}`);

  const args = ['-i', 'input.mp4'];
  if (trimStart > 0) args.push('-ss', String(trimStart));
  if (trimEnd && trimEnd > trimStart) args.push('-to', String(trimEnd));
  args.push('-vf', vfParts.join(','));
  if (speed !== 1) args.push('-filter:a', `atempo=${Math.min(2, Math.max(0.5, speed))}`);
  args.push(
    '-c:v',
    format === 'webm' ? 'libvpx-vp9' : 'libx264',
    '-preset',
    'fast',
    '-c:a',
    'aac',
    `output.${ext}`
  );

  await ffmpeg.writeFile('input.mp4', await fetchFile(blob));
  await ffmpeg.exec(args);
  const data = await ffmpeg.readFile(`output.${ext}`);
  return new Blob([data], {
    type: format === 'webm' ? 'video/webm' : 'video/mp4',
  });
}
