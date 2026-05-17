export const VIDEO_FILTERS = [
  { id: '', label: 'None' },
  { id: 'grayscale', label: 'Grayscale' },
  { id: 'sepia', label: 'Sepia' },
  { id: 'contrast', label: 'High Contrast' },
  { id: 'saturate', label: 'Vivid' },
  { id: 'brightness', label: 'Bright' },
  { id: 'vintage', label: 'Vintage' },
] as const;

export type FilterId = (typeof VIDEO_FILTERS)[number]['id'];

const CSS_MAP: Record<string, string> = {
  '': 'none',
  grayscale: 'grayscale(100%)',
  sepia: 'sepia(80%)',
  contrast: 'contrast(1.5)',
  saturate: 'saturate(2)',
  brightness: 'brightness(1.2)',
  vintage: 'sepia(40%) contrast(1.1) brightness(0.95)',
};

const FFMPEG_MAP: Record<string, string> = {
  '': '',
  grayscale: 'hue=s=0',
  sepia: 'colorchannelmixer=.393:.769:.189:0:.349:.686:.168:0:.272:.534:.131',
  contrast: 'eq=contrast=1.4',
  saturate: 'eq=saturation=2',
  brightness: 'eq=brightness=0.12',
  vintage: 'eq=contrast=1.1:brightness=-0.05:saturation=0.8',
};

export function cssFilter(id: string): string {
  return CSS_MAP[id] ?? 'none';
}

export function ffmpegFilter(id: string): string {
  return FFMPEG_MAP[id] ?? '';
}
