"use client";

import { use, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { AudioWaveform, ChevronLeft, Download, Film, Layers, Mic, Music, Pause, Play, Plus, Sparkles, Type, UploadCloud, Video, Wand2 } from "lucide-react";
import { useProject } from "@/lib/hooks/useProjects";
import { ProxyAsset } from "@/lib/media/pipeline";
import { MediaWorkerClient } from "@/lib/media/workerClient";
import { MusicTrackRecord } from "@/lib/audio/catalog";

type ClipType = "video" | "image" | "music" | "voice" | "caption";
type Clip = {
  id: string;
  type: ClipType;
  src?: string;
  text?: string;
  name: string;
  duration: number;
  transition?: "none" | "fade" | "zoom" | "blur";
  waveform?: number[];
};

type EditorAsset = {
  id: string;
  type: "video" | "image";
  src: string;
  name: string;
  duration: number;
  proxy?: boolean;
  waveform?: number[];
};

type Tracks = {
  video: Clip[];
  music: Clip[];
  voice: Clip[];
  caption: Clip[];
};

const EMPTY_TRACKS: Tracks = { video: [], music: [], voice: [], caption: [] };
const TIMELINE_WINDOW_SECONDS = 120;

function formatTime(time: number) {
  const mins = Math.floor(time / 60).toString().padStart(2, "0");
  const secs = Math.floor(time % 60).toString().padStart(2, "0");
  return `${mins}:${secs}`;
}

function activeClipAt(track: Clip[], currentTime: number) {
  let elapsed = 0;
  for (const clip of track) {
    if (currentTime >= elapsed && currentTime < elapsed + clip.duration) {
      return { clip, start: elapsed };
    }
    elapsed += clip.duration;
  }
  return { clip: null as Clip | null, start: 0 };
}

function transitionProps(type?: Clip["transition"]) {
  if (type === "zoom") return { initial: { scale: 1.18, opacity: 0 }, animate: { scale: 1, opacity: 1 }, exit: { scale: 0.92, opacity: 0 } };
  if (type === "blur") return { initial: { filter: "blur(18px)", opacity: 0 }, animate: { filter: "blur(0px)", opacity: 1 }, exit: { filter: "blur(18px)", opacity: 0 } };
  return { initial: { opacity: 0 }, animate: { opacity: 1 }, exit: { opacity: 0 } };
}

export default function EditorPage({ params }: { params: Promise<{ projectId: string }> }) {
  const { projectId } = use(params);
  const { data: project } = useProject(projectId);

  const [tracks, setTracks] = useState<Tracks>(() => {
    if (typeof window === "undefined") return EMPTY_TRACKS;
    const raw = window.localStorage.getItem(`reelforge.timeline.${projectId}`);
    if (!raw) return EMPTY_TRACKS;
    try {
      return JSON.parse(raw) as Tracks;
    } catch {
      return EMPTY_TRACKS;
    }
  });
  const [localAssets, setLocalAssets] = useState<EditorAsset[]>([]);
  const [musicLibrary, setMusicLibrary] = useState<MusicTrackRecord[]>([]);
  const [activeTab, setActiveTab] = useState("media");
  const [currentTime, setCurrentTime] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [voiceInput, setVoiceInput] = useState("");
  const [isGeneratingVoice, setIsGeneratingVoice] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");

  const bgMusicRef = useRef<HTMLAudioElement>(null);
  const voiceAudioRef = useRef<HTMLAudioElement>(null);
  const previewVideoRef = useRef<HTMLVideoElement>(null);
  const objectUrlsRef = useRef<string[]>([]);
  const workerRef = useRef<MediaWorkerClient | null>(null);

  const projectAssets = useMemo(() => {
    const uploaded = (project?.timelineJson?.uploadedAssets || []) as ProxyAsset[];
    return uploaded
      .filter((asset) => asset.kind !== "audio")
      .map((asset): EditorAsset => ({
        id: asset.id,
        type: asset.kind === "image" ? "image" : "video",
        src: asset.proxyUrl,
        name: asset.originalName,
        duration: asset.duration || 30,
        proxy: true,
        waveform: asset.waveform,
      }));
  }, [project]);

  const assets = useMemo(() => [...projectAssets, ...localAssets], [projectAssets, localAssets]);
  const totalDuration = Math.max(15, ...Object.values(tracks).map((track) => track.reduce((sum, clip) => sum + clip.duration, 0)));
  const activeVideo = activeClipAt(tracks.video, currentTime);
  const activeMusic = activeClipAt(tracks.music, currentTime).clip;
  const activeVoice = activeClipAt(tracks.voice, currentTime).clip;
  const activeCaption = activeClipAt(tracks.caption, currentTime).clip;

  const visibleVideoClips = useMemo(() => {
    return tracks.video.reduce<{ elapsed: number; clips: Clip[] }>((acc, clip) => {
      const start = acc.elapsed;
      const end = start + clip.duration;
      return {
        elapsed: end,
        clips: end >= currentTime - 15 && start <= currentTime + TIMELINE_WINDOW_SECONDS ? [...acc.clips, clip] : acc.clips,
      };
    }, { elapsed: 0, clips: [] }).clips;
  }, [tracks.video, currentTime]);

  useEffect(() => {
    workerRef.current = new MediaWorkerClient();
    const musicNode = bgMusicRef.current;
    const voiceNode = voiceAudioRef.current;
    const videoNode = previewVideoRef.current;
    return () => {
      objectUrlsRef.current.forEach((url) => URL.revokeObjectURL(url));
      objectUrlsRef.current = [];
      workerRef.current?.dispose();
      musicNode?.pause();
      voiceNode?.pause();
      videoNode?.pause();
    };
  }, []);

  useEffect(() => {
    window.localStorage.setItem(`reelforge.timeline.${projectId}`, JSON.stringify(tracks));
  }, [tracks, projectId]);

  useEffect(() => {
    fetch("/api/music/tracks")
      .then(async (response) => {
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || "Music catalog failed to load.");
        setMusicLibrary(data.tracks);
      })
      .catch((err: Error) => setError(err.message));
  }, []);

  useEffect(() => {
    let interval: NodeJS.Timeout | undefined;
    if (isPlaying) {
      interval = setInterval(() => {
        setCurrentTime((time) => {
          if (time >= totalDuration) {
            setIsPlaying(false);
            return 0;
          }
          return time + 0.1;
        });
      }, 100);
    }
    return () => interval && clearInterval(interval);
  }, [isPlaying, totalDuration]);

  useEffect(() => {
    const music = bgMusicRef.current;
    if (!music) return;
    if (activeMusic?.src && isPlaying) {
      if (music.src !== new URL(activeMusic.src, window.location.origin).href) music.src = activeMusic.src;
      music.volume = activeVoice ? 0.16 : 0.72;
      music.play().catch(() => setError("Music playback failed. Check the track source or browser permissions."));
    } else {
      music.pause();
    }
  }, [activeMusic, activeVoice, isPlaying]);

  useEffect(() => {
    const voice = voiceAudioRef.current;
    if (!voice) return;
    if (activeVoice?.src && isPlaying) {
      if (voice.src !== new URL(activeVoice.src, window.location.origin).href) voice.src = activeVoice.src;
      voice.volume = 1;
      voice.play().catch(() => setError("Voice playback failed. Regenerate the voice or retry playback."));
    } else {
      voice.pause();
    }
  }, [activeVoice, isPlaying]);

  useEffect(() => {
    const video = previewVideoRef.current;
    if (!video) return;
    if (isPlaying) video.play().catch(() => setError("Video preview failed to play."));
    else video.pause();
  }, [activeVideo.clip, isPlaying]);

  const addAssetToTimeline = (asset: EditorAsset) => {
    setTracks((current) => ({
      ...current,
      video: [...current.video, { id: crypto.randomUUID(), type: asset.type, src: asset.src, name: asset.name, duration: Math.min(asset.duration || 5, 30), transition: "fade" }],
    }));
    setNotice(`${asset.name} inserted into the video track.`);
  };

  const addMusicToTimeline = async (song: MusicTrackRecord) => {
    setError("");
    const waveform = await workerRef.current?.request<number[]>("waveform", { id: song.id }).catch(() => []);
    setTracks((current) => ({
      ...current,
      music: [{ id: song.id, type: "music", src: song.previewUrl, name: song.title, duration: song.duration, waveform }],
    }));
    setCurrentTime(0);
    setNotice(`${song.title} inserted into the music track.`);
  };

  useEffect(() => {
    const raw = window.localStorage.getItem("reelforge.selectedSong");
    if (!raw) return;
    window.setTimeout(() => {
      try {
        void addMusicToTimeline(JSON.parse(raw));
        window.localStorage.removeItem("reelforge.selectedSong");
      } catch {
        setError("Selected song could not be inserted.");
      }
    }, 0);
  }, []);

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files || []);
    const newAssets = files
      .filter((file) => file.type.startsWith("video/") || file.type.startsWith("image/"))
      .map((file): EditorAsset => {
        const url = URL.createObjectURL(file);
        objectUrlsRef.current.push(url);
        return { id: crypto.randomUUID(), type: file.type.startsWith("video/") ? "video" : "image", src: url, name: file.name, duration: 10, proxy: false };
      });
    setLocalAssets((current) => [...current, ...newAssets]);
  };

  const generateAIVoice = async () => {
    if (!voiceInput.trim()) return;
    setIsGeneratingVoice(true);
    setError("");
    try {
      const response = await fetch("/api/voice/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: voiceInput, projectId }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Voice generation failed.");
      const voiceClip: Clip = { id: data.id, type: "voice", src: data.audioUrl, text: voiceInput, name: "AI Voice", duration: data.duration };
      const captions: Clip[] = data.captions.map((caption: { id: string; text: string; duration: number }) => ({
        id: caption.id,
        type: "caption",
        text: caption.text,
        name: "Auto-Caption",
        duration: caption.duration,
      }));
      setTracks((current) => ({ ...current, voice: [...current.voice, voiceClip], caption: [...current.caption, ...captions] }));
      setVoiceInput("");
      setNotice("Voice generated and inserted into the timeline.");
      setIsPlaying(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Voice generation failed.");
    } finally {
      setIsGeneratingVoice(false);
    }
  };

  const generateAIAutoEdit = async () => {
    if (assets.length === 0) {
      setError("Upload or add visual media before generating an AI edit.");
      return;
    }
    const longest = Math.max(...assets.map((asset) => asset.duration || 30));
    const analysis = await workerRef.current?.request<{ highlights: { end: number; start: number; reason: string }[] }>("analyze-long-video", { duration: longest });
    const transitions: Clip["transition"][] = ["fade", "zoom", "blur"];
    const video = (analysis?.highlights || []).slice(0, 10).map((highlight, index): Clip => {
      const asset = assets[index % assets.length];
      return {
        id: crypto.randomUUID(),
        type: asset.type,
        src: asset.src,
        name: `${asset.name} (${highlight.reason})`,
        duration: Math.min(30, Math.max(8, highlight.end - highlight.start)),
        transition: transitions[index % transitions.length],
      };
    });
    setTracks((current) => ({ ...current, video }));
    setCurrentTime(0);
    setNotice("AI highlights generated from the available media.");
  };

  const handleExport = async () => {
    setIsExporting(true);
    setError("");
    try {
      const response = await fetch("/api/exports", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ projectId, quality: "4k", fps: 60, timeline: tracks }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Export failed.");
      setNotice(`Export queued: ${data.job.id}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Export failed.");
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div className="flex h-screen flex-col overflow-hidden bg-zinc-950 text-zinc-200">
      <audio ref={bgMusicRef} preload="metadata" />
      <audio ref={voiceAudioRef} preload="metadata" />

      <header className="flex h-14 shrink-0 items-center justify-between border-b border-zinc-800 bg-zinc-950 px-4">
        <div className="flex items-center gap-3">
          <Link href="/dashboard" className="rounded-lg p-2 text-zinc-400 hover:bg-zinc-800 hover:text-white"><ChevronLeft className="h-5 w-5" /></Link>
          <div>
            <h1 className="font-bold text-white">ReelForge Pro Editor</h1>
            <p className="text-xs text-zinc-500">Proxy preview, persistent timeline, real audio paths</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <button onClick={generateAIAutoEdit} className="flex items-center gap-2 rounded-lg bg-purple-600 px-4 py-2 text-sm font-bold text-white hover:bg-purple-500"><Sparkles className="h-4 w-4" /> AI Highlights</button>
          <button onClick={handleExport} disabled={isExporting} className="flex items-center gap-2 rounded-lg bg-white px-4 py-2 text-sm font-bold text-black hover:bg-zinc-200 disabled:opacity-60"><Download className="h-4 w-4" /> {isExporting ? "Queueing" : "Export"}</button>
        </div>
      </header>

      {(error || notice) && <div className={`border-b px-4 py-2 text-sm ${error ? "border-red-500/30 bg-red-950/40 text-red-200" : "border-emerald-500/20 bg-emerald-950/25 text-emerald-200"}`}>{error || notice}</div>}

      <div className="flex min-h-0 flex-1">
        <aside className="flex w-80 shrink-0 flex-col border-r border-zinc-800 bg-zinc-950">
          <div className="flex gap-1 border-b border-zinc-800 p-2">
            {[{ id: "media", icon: Layers }, { id: "music", icon: Music }, { id: "voice", icon: Mic }].map((tab) => (
              <button key={tab.id} onClick={() => setActiveTab(tab.id)} className={`flex-1 rounded-lg p-2 text-xs font-bold uppercase ${activeTab === tab.id ? "bg-zinc-800 text-white" : "text-zinc-500 hover:bg-zinc-900 hover:text-zinc-300"}`}><tab.icon className="mx-auto mb-1 h-4 w-4" />{tab.id}</button>
            ))}
          </div>
          <div className="min-h-0 flex-1 overflow-y-auto p-4">
            {activeTab === "media" && <div className="space-y-4">
              <label className="flex cursor-pointer items-center justify-center gap-2 rounded-xl border-2 border-dashed border-purple-500/30 bg-purple-500/5 p-4 text-sm font-bold text-purple-300 hover:bg-purple-500/10"><UploadCloud className="h-5 w-5" /> Add Media<input type="file" multiple className="hidden" accept="video/*,image/*" onChange={handleFileUpload} /></label>
              <div className="grid grid-cols-2 gap-2">{assets.map((asset) => <div key={asset.id} className="group relative aspect-video overflow-hidden rounded-lg border border-zinc-800 bg-zinc-900">{asset.type === "image" ? <img src={asset.src} alt={asset.name} className="h-full w-full object-cover" /> : <video src={asset.src} className="h-full w-full object-cover" preload="metadata" muted /> }<button onClick={() => addAssetToTimeline(asset)} className="absolute inset-0 hidden items-center justify-center bg-black/60 text-white group-hover:flex"><Plus className="h-6 w-6" /></button></div>)}</div>
            </div>}
            {activeTab === "music" && <div className="space-y-2">{musicLibrary.map((song) => <button key={song.id} onClick={() => void addMusicToTimeline(song)} className="flex w-full items-center justify-between rounded-lg border border-zinc-800 bg-zinc-900 p-3 text-left hover:border-emerald-500/50"><span><span className="block text-sm font-bold text-white">{song.title}</span><span className="text-xs text-zinc-500">{song.artist} - {formatTime(song.duration)}</span></span><Plus className="h-4 w-4 text-zinc-400" /></button>)}{musicLibrary.length === 0 && <p className="text-sm text-zinc-500">Loading verified music catalog...</p>}</div>}
            {activeTab === "voice" && <div className="space-y-3 rounded-xl border border-zinc-800 bg-zinc-900 p-4"><textarea value={voiceInput} onChange={(event) => setVoiceInput(event.target.value)} placeholder="Type script here..." className="h-32 w-full resize-none rounded-lg border border-zinc-700 bg-black p-3 text-sm text-zinc-200 outline-none focus:border-purple-500" /><button onClick={generateAIVoice} disabled={isGeneratingVoice || !voiceInput.trim()} className="flex w-full items-center justify-center gap-2 rounded-lg bg-purple-600 py-2 font-bold text-white hover:bg-purple-500 disabled:opacity-60"><Wand2 className="h-4 w-4" /> {isGeneratingVoice ? "Generating" : "Generate Speech & Captions"}</button><p className="text-xs text-zinc-500">Requires a configured TTS provider. Failures are shown explicitly.</p></div>}
          </div>
        </aside>

        <main className="flex min-w-0 flex-1 flex-col bg-black">
          <div className="flex min-h-0 flex-1 items-center justify-center bg-[radial-gradient(circle_at_center,rgba(39,39,42,0.9),#000)] p-6">
            <div className="relative aspect-[9/16] h-full max-h-[72vh] overflow-hidden rounded-xl border border-zinc-800 bg-zinc-950 shadow-2xl">
              <AnimatePresence mode="wait">
                {!activeVideo.clip ? <motion.div key="empty" className="absolute inset-0 flex flex-col items-center justify-center text-zinc-700"><Video className="mb-4 h-16 w-16" /><p>No visual media in timeline</p></motion.div> : <motion.div key={activeVideo.clip.id} {...transitionProps(activeVideo.clip.transition)} transition={{ duration: 0.35 }} className="absolute inset-0">{activeVideo.clip.type === "image" ? <img src={activeVideo.clip.src} alt={activeVideo.clip.name} className="h-full w-full object-cover" /> : <video ref={previewVideoRef} src={activeVideo.clip.src} className="h-full w-full object-cover" muted playsInline preload="metadata" />}</motion.div>}
              </AnimatePresence>
              {activeCaption && isPlaying && <div className="absolute bottom-24 left-4 right-4 text-center"><span className="bg-black/70 px-3 py-2 text-xl font-black text-white shadow-lg">{activeCaption.text}</span></div>}
            </div>
          </div>
          <div className="flex h-16 shrink-0 items-center justify-center gap-6 border-t border-zinc-900 bg-zinc-950"><span className="font-mono text-xs text-zinc-500">{formatTime(currentTime)}</span><button onClick={() => setIsPlaying((value) => !value)} className="rounded-full bg-white p-4 text-black hover:bg-zinc-200">{isPlaying ? <Pause className="h-6 w-6" /> : <Play className="h-6 w-6" />}</button><span className="font-mono text-xs text-zinc-600">{formatTime(totalDuration)}</span></div>
        </main>
      </div>

      <div className="h-72 shrink-0 border-t border-zinc-900 bg-zinc-950">
        <div className="grid h-full grid-cols-[10rem_1fr]">
          <div className="border-r border-zinc-800 text-xs font-bold text-zinc-400"><div className="flex h-1/4 items-center gap-2 border-b border-zinc-900 px-3"><Video className="h-4 w-4 text-purple-400" />Video</div><div className="flex h-1/4 items-center gap-2 border-b border-zinc-900 px-3"><Type className="h-4 w-4 text-yellow-400" />Captions</div><div className="flex h-1/4 items-center gap-2 border-b border-zinc-900 px-3"><Mic className="h-4 w-4 text-blue-400" />Voice</div><div className="flex h-1/4 items-center gap-2 px-3"><Music className="h-4 w-4 text-emerald-400" />Music</div></div>
          <div className="relative overflow-x-auto">
            <div className="absolute bottom-0 top-0 z-20 w-px bg-white" style={{ left: `${(currentTime / totalDuration) * 100}%` }} />
            <div className="flex h-1/4 items-center border-b border-zinc-900 px-1">{visibleVideoClips.map((clip) => <div key={clip.id} style={{ width: `${(clip.duration / totalDuration) * 100}%` }} className="mx-px h-12 min-w-16 rounded bg-purple-600 px-2 py-1 text-xs font-bold text-white">{clip.name}</div>)}</div>
            <div className="flex h-1/4 items-center border-b border-zinc-900 px-1">{tracks.caption.map((clip) => <div key={clip.id} style={{ width: `${(clip.duration / totalDuration) * 100}%` }} className="mx-px h-10 min-w-16 rounded bg-yellow-600 px-2 py-1 text-xs font-bold text-white">{clip.text}</div>)}</div>
            <div className="flex h-1/4 items-center border-b border-zinc-900 px-1">{tracks.voice.map((clip) => <div key={clip.id} style={{ width: `${(clip.duration / totalDuration) * 100}%` }} className="mx-px flex h-10 min-w-16 items-center rounded bg-blue-600 px-2 text-xs font-bold text-white"><AudioWaveform className="mr-1 h-3 w-3" />{clip.name}</div>)}</div>
            <div className="flex h-1/4 items-center px-1">{tracks.music.map((clip) => <div key={clip.id} style={{ width: `${(clip.duration / totalDuration) * 100}%` }} className="mx-px h-12 min-w-16 rounded bg-emerald-600 px-2 py-1 text-xs font-bold text-white">{clip.name}</div>)}</div>
          </div>
        </div>
      </div>

      {isExporting && <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/90"><div className="rounded-2xl border border-white/10 bg-zinc-950 p-8 text-center"><Film className="mx-auto mb-4 h-10 w-10 animate-pulse text-purple-400" /><p className="font-bold text-white">Queueing export...</p></div></div>}
    </div>
  );
}
