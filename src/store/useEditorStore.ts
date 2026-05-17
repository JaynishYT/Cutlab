import { create } from 'zustand';
import { temporal } from 'zundo';

export interface Layer {
  id: string;
  type: 'text' | 'emoji' | 'image';
  x: number;
  y: number;
  width: number;
  height: number;
  text?: string;
  emoji?: string;
  url?: string;
  font?: string;
  size?: number;
  color?: string;
  opacity: number;
  rotation: number;
  scale: number;
  visible: boolean;
}

export interface VideoSegment {
  id: string;
  startTime: number;
  endTime: number;
  label: string;
}

export interface TimelineAudio {
  id: string;
  name: string;
  url: string;
  duration: string;
  volume: number;
  fadeIn: number;
  fadeOut: number;
  startTime: number;
}

export interface ExportSettings {
  resolution: '720p' | '1080p';
  format: 'mp4' | 'webm';
}

interface EditorState {
  videoSrc: string | null;
  videoFile: File | null;
  videoName: string;
  layers: Layer[];
  segments: VideoSegment[];
  timelineAudio: TimelineAudio[];
  currentTime: number;
  duration: number;
  isPlaying: boolean;
  trimStart: number;
  trimEnd: number;
  playbackSpeed: number;
  videoFilter: string;
  transition: string;
  selectedLayerId: string | null;
  isExporting: boolean;
  exportProgress: number;
  exportSettings: ExportSettings;

  setVideo: (file: File | null, url: string | null) => void;
  addLayer: (l: Omit<Layer, 'id'> & { id?: string }) => void;
  removeLayer: (id: string) => void;
  updateLayer: (id: string, patch: Partial<Layer>) => void;
  selectLayer: (id: string | null) => void;
  addAudioTrack: (track: Omit<TimelineAudio, 'id' | 'volume' | 'fadeIn' | 'fadeOut' | 'startTime'>) => void;
  removeAudioTrack: (id: string) => void;
  updateAudioTrack: (id: string, patch: Partial<TimelineAudio>) => void;
  setCurrentTime: (t: number) => void;
  setDuration: (d: number) => void;
  setPlaying: (v: boolean) => void;
  setTrimStart: (t: number) => void;
  setTrimEnd: (t: number) => void;
  setPlaybackSpeed: (s: number) => void;
  setVideoFilter: (f: string) => void;
  setTransition: (t: string) => void;
  splitAtPlayhead: () => void;
  setExporting: (v: boolean, progress?: number) => void;
  setExportSettings: (s: Partial<ExportSettings>) => void;
  resetProject: () => void;
}

const uid = () => `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

const initialState = {
  videoSrc: null as string | null,
  videoFile: null as File | null,
  videoName: '',
  layers: [] as Layer[],
  segments: [] as VideoSegment[],
  timelineAudio: [] as TimelineAudio[],
  currentTime: 0,
  duration: 0,
  isPlaying: false,
  trimStart: 0,
  trimEnd: 0,
  playbackSpeed: 1,
  videoFilter: '',
  transition: 'none',
  selectedLayerId: null as string | null,
  isExporting: false,
  exportProgress: 0,
  exportSettings: { resolution: '720p' as const, format: 'mp4' as const },
};

const useEditorStore = create<EditorState>()(
  temporal(
    (set, get) => ({
      ...initialState,

      setVideo: (file, url) => {
        const prev = get().videoSrc;
        if (prev) URL.revokeObjectURL(prev);
        set({
          videoFile: file,
          videoSrc: url,
          videoName: file?.name ?? '',
          trimStart: 0,
          trimEnd: 0,
          segments: [],
          currentTime: 0,
          duration: 0,
        });
      },

      addLayer: (l) =>
        set((s) => ({
          layers: [...s.layers, { ...l, id: l.id ?? uid() } as Layer],
        })),

      removeLayer: (id) =>
        set((s) => ({
          layers: s.layers.filter((x) => x.id !== id),
          selectedLayerId: s.selectedLayerId === id ? null : s.selectedLayerId,
        })),

      updateLayer: (id, patch) =>
        set((s) => ({
          layers: s.layers.map((x) => (x.id === id ? { ...x, ...patch } : x)),
        })),

      selectLayer: (id) => set({ selectedLayerId: id }),

      addAudioTrack: (track) =>
        set((s) => {
          if (s.timelineAudio.some((a) => a.url === track.url)) return s;
          return {
            timelineAudio: [
              ...s.timelineAudio,
              {
                ...track,
                id: uid(),
                volume: 0.8,
                fadeIn: 0,
                fadeOut: 0,
                startTime: 0,
              },
            ],
          };
        }),

      removeAudioTrack: (id) =>
        set((s) => ({
          timelineAudio: s.timelineAudio.filter((a) => a.id !== id),
        })),

      updateAudioTrack: (id, patch) =>
        set((s) => ({
          timelineAudio: s.timelineAudio.map((a) =>
            a.id === id ? { ...a, ...patch } : a
          ),
        })),

      setCurrentTime: (t) => set({ currentTime: t }),
      setDuration: (d) => {
        const dur = Math.max(0, d);
        set((s) => ({
          duration: dur,
          trimEnd: s.trimEnd <= 0 ? dur : Math.min(s.trimEnd, dur),
          segments:
            s.segments.length === 0 && dur > 0
              ? [{ id: uid(), startTime: 0, endTime: dur, label: 'Clip 1' }]
              : s.segments,
        }));
      },
      setPlaying: (v) => set({ isPlaying: v }),
      setTrimStart: (t) =>
        set((s) => ({ trimStart: Math.max(0, Math.min(t, s.trimEnd - 0.1)) })),
      setTrimEnd: (t) =>
        set((s) => ({
          trimEnd: Math.min(s.duration, Math.max(t, s.trimStart + 0.1)),
        })),
      setPlaybackSpeed: (speed) => set({ playbackSpeed: speed }),
      setVideoFilter: (f) => set({ videoFilter: f }),
      setTransition: (t) => set({ transition: t }),

      splitAtPlayhead: () => {
        const { currentTime, segments, duration } = get();
        if (duration <= 0 || segments.length === 0) return;
        const t = Math.max(0.1, Math.min(currentTime, duration - 0.1));
        const next: VideoSegment[] = [];
        segments.forEach((seg, i) => {
          if (t > seg.startTime && t < seg.endTime) {
            next.push({
              ...seg,
              id: seg.id,
              endTime: t,
              label: seg.label || `Clip ${i + 1}`,
            });
            next.push({
              id: uid(),
              startTime: t,
              endTime: seg.endTime,
              label: `Clip ${i + 2}`,
            });
          } else {
            next.push(seg);
          }
        });
        if (next.length > segments.length) set({ segments: next });
      },

      setExporting: (v, progress = 0) =>
        set({ isExporting: v, exportProgress: progress }),
      setExportSettings: (s) =>
        set((st) => ({ exportSettings: { ...st.exportSettings, ...s } })),

      resetProject: () => {
        const src = get().videoSrc;
        if (src) URL.revokeObjectURL(src);
        set({ ...initialState, exportSettings: get().exportSettings });
      },
    }),
    { limit: 50 }
  )
);

export default useEditorStore;
