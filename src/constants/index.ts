export const SAMPLE_TRACKS = [
  {
    name: 'Ambient Loop',
    url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3',
    duration: '6:12',
  },
  {
    name: 'Upbeat Track',
    url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3',
    duration: '8:38',
  },
];

export const TRANSITIONS = [
  { id: 'none', label: 'None' },
  { id: 'fade', label: 'Fade' },
  { id: 'slide', label: 'Slide' },
  { id: 'wipe', label: 'Wipe' },
] as const;

export const SPEED_OPTIONS = [0.5, 0.75, 1, 1.25, 1.5, 2] as const;

export const EMOJI_STICKERS = [
  '😀', '🔥', '⭐', '💥', '🎉', '❤️', '👍', '🚀',
  '🎬', '💯', '✨', '🌈', '🎵', '💎', '🏆', '😎',
  '🥳', '💫', '⚡', '🎯',
];
