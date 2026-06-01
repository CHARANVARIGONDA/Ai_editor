import { create } from "zustand";
import { TimelineState, Clip } from "@/types";

export const useEditorStore = create<TimelineState & {
  setCurrentTime: (time: number) => void;
  play: () => void;
  pause: () => void;
  addClip: (clip: Clip) => void;
  removeClip: (id: string) => void;
  updateClip: (id: string, updates: Partial<Clip>) => void;
  setZoom: (zoom: number) => void;
}>((set) => ({
  tracks: [],
  currentTime: 0,
  duration: 0,
  isPlaying: false,
  selectedClipId: null,
  zoom: 1,
  setCurrentTime: (time) => set({ currentTime: time }),
  play: () => set({ isPlaying: true }),
  pause: () => set({ isPlaying: false }),
  addClip: (clip) => set((state) => ({ tracks: [[...state.tracks[0] || [], clip]] })), // simplified
  removeClip: (id) => set((state) => ({
    tracks: state.tracks.map(track => track.filter(c => c.id !== id))
  })),
  updateClip: (id, updates) => set((state) => ({
    tracks: state.tracks.map(track => track.map(c => c.id === id ? { ...c, ...updates } : c))
  })),
  setZoom: (zoom) => set({ zoom }),
}));
