"use client";

import { MusicTrackRecord } from "@/lib/audio/catalog";
import { motion } from "framer-motion";
import { BarChart3, Clock, Flame, Heart, Pause, Play, Plus, Volume2 } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";

export default function TrendingMusicPage() {
  const [tracks, setTracks] = useState<MusicTrackRecord[]>([]);
  const [notice, setNotice] = useState("");
  const [activeCategory, setActiveCategory] = useState("All");
  const [playing, setPlaying] = useState<string | null>(null);
  const [volume, setVolume] = useState(0.65);
  const [error, setError] = useState("");
  const audioRef = useRef<HTMLAudioElement>(null);

  useEffect(() => {
    fetch("/api/music/tracks")
      .then(async (response) => {
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || "Music catalog failed to load.");
        setTracks(data.tracks);
        setNotice(data.notice || "");
      })
      .catch((err: Error) => setError(err.message));
  }, []);

  const categories = useMemo(() => ["All", ...Array.from(new Set(tracks.map((track) => track.category)))], [tracks]);
  const filteredSongs = useMemo(() => activeCategory === "All" ? tracks : tracks.filter((song) => song.category === activeCategory), [activeCategory, tracks]);
  const activeSong = tracks.find((song) => song.id === playing);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.volume = volume;
  }, [volume]);

  const togglePlay = async (song: MusicTrackRecord) => {
    const audio = audioRef.current;
    if (!audio) return;
    setError("");
    try {
      if (playing === song.id) {
        audio.pause();
        setPlaying(null);
        return;
      }
      audio.src = song.previewUrl;
      audio.volume = volume;
      await audio.play();
      setPlaying(song.id);
    } catch {
      setPlaying(null);
      setError("Music playback failed. The audio source may be blocked or unavailable.");
    }
  };

  const handleUseSong = (song: MusicTrackRecord) => {
    window.localStorage.setItem("reelforge.selectedSong", JSON.stringify(song));
    setError("Song saved. Open the editor and it will be inserted into the music track.");
  };

  return (
    <div className="min-h-screen p-8 lg:p-12 pb-24 bg-[radial-gradient(circle_at_top_left,rgba(59,130,246,0.18),transparent_35%),radial-gradient(circle_at_top_right,rgba(236,72,153,0.14),transparent_30%),#050505]">
      <audio ref={audioRef} onEnded={() => setPlaying(null)} onError={() => { setPlaying(null); setError("Music playback failed. The audio source could not be loaded."); }} />
      <div className="max-w-7xl mx-auto mb-10">
        <motion.div initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div>
            <h1 className="text-4xl md:text-5xl font-black mb-4 tracking-tight">
              <span className="bg-clip-text text-transparent bg-gradient-to-r from-sky-300 via-fuchsia-300 to-rose-300">Music Engine</span>
            </h1>
            <p className="text-zinc-400 text-lg max-w-2xl">Only playable, licensed audio is enabled. Instagram/movie songs need a licensed provider connection before they can appear here.</p>
          </div>
          <div className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/5 px-4 py-3 backdrop-blur-xl">
            <Volume2 className="w-5 h-5 text-sky-300" />
            <input aria-label="Volume" type="range" min="0" max="1" step="0.05" value={volume} onChange={(event) => setVolume(Number(event.target.value))} className="accent-sky-400" />
          </div>
        </motion.div>

        {(notice || error) && (
          <div className={`mt-6 rounded-xl border px-4 py-3 text-sm ${error ? "border-red-500/30 bg-red-950/30 text-red-200" : "border-amber-400/25 bg-amber-950/20 text-amber-100"}`}>
            {error || notice}
          </div>
        )}

        <div className="mt-9 overflow-x-auto pb-4 scrollbar-hide">
          <div className="flex gap-3">
            {categories.map((category) => (
              <button key={category} onClick={() => { setActiveCategory(category); setPlaying(null); audioRef.current?.pause(); }} className={`whitespace-nowrap px-5 py-2.5 rounded-full text-sm font-bold transition-all duration-300 ${activeCategory === category ? "bg-white text-black shadow-[0_0_24px_rgba(255,255,255,0.24)]" : "bg-white/5 text-zinc-400 hover:bg-white/10 hover:text-white border border-white/10"}`}>
                {category}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
        {filteredSongs.map((song, idx) => {
          const isPlaying = playing === song.id;
          return (
            <motion.article key={song.id} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: idx * 0.04 }} className="group relative overflow-hidden rounded-2xl border border-white/10 bg-white/[0.045] p-4 backdrop-blur-xl transition-all duration-300 hover:border-sky-400/50 hover:shadow-[0_0_34px_rgba(56,189,248,0.18)]">
              {isPlaying && <div className="absolute inset-0 bg-sky-400/5" />}
              <div className="flex gap-4">
                <div className="relative w-24 h-24 rounded-xl overflow-hidden shrink-0 shadow-lg">
                  <img src={song.albumArt} alt={song.title} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" />
                  <button onClick={() => togglePlay(song)} className="absolute inset-0 m-auto w-11 h-11 rounded-full bg-black/45 text-white border border-white/30 backdrop-blur-md flex items-center justify-center transition hover:scale-110 hover:bg-sky-500">
                    {isPlaying ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5 ml-0.5" />}
                  </button>
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-3">
                    <h2 className="text-lg font-black text-white truncate">{song.title}</h2>
                    <span className="flex items-center gap-1 rounded-full border border-orange-400/25 bg-orange-500/10 px-2 py-1 text-xs font-black text-orange-300">
                      <Flame className="w-3.5 h-3.5" /> {song.license}
                    </span>
                  </div>
                  <p className="mt-1 text-sm text-zinc-300 truncate">{song.movie}</p>
                  <p className="text-xs text-zinc-500 truncate">{song.artist}</p>

                  <div className="mt-3 flex items-center gap-2 text-[11px] text-zinc-400">
                    <span className="rounded-md border border-white/10 bg-white/5 px-2 py-1">{song.reelsCount}</span>
                    <span className="flex items-center gap-1"><Clock className="w-3 h-3" />{Math.floor(song.duration / 60)}:{String(song.duration % 60).padStart(2, "0")}</span>
                    <span className="flex items-center gap-1"><BarChart3 className="w-3 h-3" />{song.bpm} BPM</span>
                  </div>

                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {song.moodTags.map((tag) => <span key={tag} className="rounded-full bg-white/5 px-2 py-0.5 text-[10px] font-bold text-zinc-400">#{tag}</span>)}
                  </div>
                </div>
              </div>

              <div className="mt-4 flex h-10 items-end gap-1">
                {Array.from({ length: 34 }).map((_, i) => (
                  <motion.div key={i} className={`flex-1 rounded-t ${isPlaying ? "bg-sky-400" : "bg-white/15"}`} animate={isPlaying ? { height: [`${18 + ((i * 7) % 52)}%`, `${42 + ((i * 11) % 58)}%`, `${18 + ((i * 7) % 52)}%`] } : { height: `${18 + ((i * 7) % 62)}%` }} transition={{ duration: 0.55, repeat: isPlaying ? Infinity : 0, delay: i * 0.012 }} />
                ))}
              </div>

              <div className="mt-4 flex items-center justify-between">
                <button className="flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm font-bold text-zinc-300 transition hover:bg-white/10 hover:text-rose-300">
                  <Heart className="w-4 h-4" /> Save
                </button>
                <button onClick={() => handleUseSong(song)} className="flex items-center gap-2 rounded-xl border border-sky-400/30 bg-sky-500/15 px-4 py-2 text-sm font-black text-sky-200 transition hover:bg-sky-500 hover:text-white">
                  <Plus className="w-4 h-4" /> Use Song
                </button>
              </div>
            </motion.article>
          );
        })}
      </div>
      {!activeSong && tracks.length === 0 && !error && <p className="mx-auto mt-10 max-w-7xl text-zinc-500">Loading verified music catalog...</p>}
    </div>
  );
}
