import { cssFilter, ffmpegFilter } from './filters';

describe('filters', () => {
  it('maps css filters', () => {
    expect(cssFilter('grayscale')).toContain('grayscale');
    expect(cssFilter('')).toBe('none');
  });

  it('maps ffmpeg filters', () => {
    expect(ffmpegFilter('sepia')).toContain('colorchannelmixer');
  });
});
