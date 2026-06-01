export type MusicTrackRecord = {
  id: string;
  title: string;
  artist: string;
  category: string;
  movie?: string;
  reelsCount: string;
  duration: number;
  bpm: number;
  moodTags: string[];
  albumArt: string;
  previewUrl: string;
  license: "royalty_free" | "user_uploaded" | "provider";
};

export const MUSIC_CATALOG: MusicTrackRecord[] = [
  {
    id: "licensed-viral-01",
    title: "Viral Bass Drop",
    artist: "SoundHelix",
    category: "Licensed Trending Reels",
    movie: "Royalty-free preview",
    reelsCount: "verified audio",
    duration: 372,
    bpm: 128,
    moodTags: ["viral", "beat", "hook"],
    albumArt: "https://images.unsplash.com/photo-1516280440503-a50f8e749227?auto=format&fit=crop&w=300&q=80",
    previewUrl: "/api/music/preview/licensed-viral-01",
    license: "royalty_free",
  },
  {
    id: "licensed-cinematic-02",
    title: "Cinematic Lift",
    artist: "SoundHelix",
    category: "Cinematic BGMs",
    movie: "Royalty-free preview",
    reelsCount: "verified audio",
    duration: 341,
    bpm: 94,
    moodTags: ["cinematic", "build", "travel"],
    albumArt: "https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?auto=format&fit=crop&w=300&q=80",
    previewUrl: "/api/music/preview/licensed-cinematic-02",
    license: "royalty_free",
  },
  {
    id: "licensed-founder-03",
    title: "Founder Pulse",
    artist: "SoundHelix",
    category: "Startup Founder BGMs",
    movie: "Royalty-free preview",
    reelsCount: "verified audio",
    duration: 299,
    bpm: 116,
    moodTags: ["startup", "focus", "clean"],
    albumArt: "https://images.unsplash.com/photo-1556761175-5973dc0f32d7?auto=format&fit=crop&w=300&q=80",
    previewUrl: "/api/music/preview/licensed-founder-03",
    license: "royalty_free",
  },
  {
    id: "licensed-emotional-04",
    title: "Emotional Piano Bed",
    artist: "SoundHelix",
    category: "Emotional BGMs",
    movie: "Royalty-free preview",
    reelsCount: "verified audio",
    duration: 354,
    bpm: 72,
    moodTags: ["emotional", "soft", "story"],
    albumArt: "https://images.unsplash.com/photo-1520523839897-bd0b52f945a0?auto=format&fit=crop&w=300&q=80",
    previewUrl: "/api/music/preview/licensed-emotional-04",
    license: "royalty_free",
  },
];

export function getMusicTrack(id: string) {
  return MUSIC_CATALOG.find((track) => track.id === id);
}
