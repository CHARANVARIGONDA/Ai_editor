"use client";

import { useState, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Upload, Film, Sparkles, Wand2, PlayCircle, Edit3, Type, Music, Settings2, RefreshCcw, Image as ImageIcon, Video, Music as MusicIcon, ListMusic, Move, ZoomIn, MessageSquare } from "lucide-react";
import clsx from "clsx";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { createLocalProject } from "@/lib/hooks/useProjects";
import { validateMediaFile } from "@/lib/media/pipeline";
import { MediaUploadQueue, UploadQueueEvent } from "@/lib/media/uploadQueue";

export function NewProjectModal({ open, onOpenChange }: { open: boolean; onOpenChange: (open: boolean) => void }) {
  const [step, setStep] = useState(1);
  const [title, setTitle] = useState("");
  const [files, setFiles] = useState<File[]>([]);
  const [projectId, setProjectId] = useState("");
  const cancelUploadRef = useRef(false);
  const queueRef = useRef<MediaUploadQueue | null>(null);
  const [uploadMessage, setUploadMessage] = useState("Ready for optimized upload");
  
  // Upload State
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [uploadError, setUploadError] = useState("");
  
  // Smart Flow
  const [flow, setFlow] = useState(""); // preview, auto_edit, manual
  
  // AI Preferences
  const [prefs, setPrefs] = useState({
    transitions: true,
    captions: true,
    noiseRemoval: true,
    cinematicEffects: true,
    aiVoice: false,
    musicSync: true,
    beatSync: true,
    zoomEffects: true,
    colorGrading: true,
    transitionsIntensity: "cinematic",
  });

  const router = useRouter();

  const handleNext = () => {
    if (step === 1 && title) setStep(2);
  };

  const validateFiles = (selectedFiles: File[]) => {
    if (selectedFiles.length === 0) return "Choose at least one video, photo, or audio file.";
    const invalid = selectedFiles.map(validateMediaFile).find((result) => !result.ok);
    if (invalid && !invalid.ok) return invalid.message;
    return "";
  };

  const handleFileSelection = (selectedFiles: File[]) => {
    const message = validateFiles(selectedFiles);
    setUploadError(message);
    setFiles(message ? [] : selectedFiles);
  };

  const handleUpload = async () => {
    if (files.length === 0) return;
    setUploadError("");
    setUploading(true);
    setProgress(0);
    cancelUploadRef.current = false;

    try {
      const validationMessage = validateFiles(files);
      if (validationMessage) throw new Error(validationMessage);

      const project = createLocalProject(title, {
        status: "processing",
        thumbnailUrl: null,
        timelineJson: {
          uploadedAssets: [],
          mediaPipeline: "chunked-proxy-v1",
        },
      });
      setProjectId(project.id);

      queueRef.current = new MediaUploadQueue((event: UploadQueueEvent) => {
        setProgress(event.progress);
        setUploadMessage(`${event.fileName}: ${event.message}`);
      });
      const proxies = await queueRef.current.uploadFiles(project.id, files);
      const stored = window.localStorage.getItem("reelforge.projects");
      const projects = stored ? JSON.parse(stored) : [];
      window.localStorage.setItem("reelforge.projects", JSON.stringify(projects.map((item: typeof project) => item.id === project.id ? {
        ...item,
        status: "ready",
        thumbnailUrl: proxies[0]?.thumbnailUrl || item.thumbnailUrl,
        timelineJson: {
          ...(item.timelineJson || {}),
          uploadedAssets: proxies,
          proxyReady: true,
          originalPreserved: true,
          exportUsesOriginal: true,
        },
        updatedAt: new Date(),
      } : item)));
      window.dispatchEvent(new CustomEvent("reelforge-projects-updated"));

      setStep(3);
    } catch (error: unknown) {
      setUploadError(error instanceof Error ? error.message : "We could not finish this upload. Please retry when the connection is stable.");
    } finally {
      setUploading(false);
    }
  };

  const executeFlow = async () => {
    if (!projectId) return;
    if (flow === "preview") {
      onOpenChange(false);
      router.push(`/editor/${projectId}?mode=preview`);
    } else if (flow === "manual") {
      onOpenChange(false);
      router.push(`/editor/${projectId}`);
    } else if (["viral", "story", "slideshow", "music_only"].includes(flow)) {
      setStep(4);
    } else if (flow === "auto_edit") {
      setStep(4);
    }
  };

  const startAIEdit = async () => {
    setUploading(true); // Reusing for loading state
    try {
      await new Promise(r => setTimeout(r, 1500)); // Simulating job creation
      onOpenChange(false);
      router.push(`/editor/${projectId}?auto=true&intensity=${prefs.transitionsIntensity}`);
    } finally {
      setUploading(false);
    }
  };

  const togglePref = (key: keyof typeof prefs) => {
    setPrefs(p => ({ ...p, [key]: !p[key] }));
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[700px] p-0 overflow-hidden bg-[#0a0a0a] border border-white/10 shadow-[0_0_50px_rgba(168,85,247,0.15)] text-white sm:rounded-2xl">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-purple-600/20 rounded-full blur-[100px] pointer-events-none" />
        <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-blue-600/20 rounded-full blur-[100px] pointer-events-none" />

        <div className="p-8 relative z-10">
          <DialogHeader>
            <DialogTitle className="text-2xl font-black bg-clip-text text-transparent bg-gradient-to-r from-white to-zinc-400">
              {step === 1 && "Start a new project"}
              {step === 2 && "Upload Media Assets"}
              {step === 3 && "Smart Import Flow"}
              {step === 4 && "AI Editing Preferences"}
            </DialogTitle>
            <div className="flex items-center gap-2 mt-6 mb-8">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="flex-1 h-1.5 rounded-full bg-white/5 overflow-hidden border border-white/5">
                  <div 
                    className="h-full bg-gradient-to-r from-purple-500 to-pink-500 transition-all duration-500 shadow-[0_0_10px_rgba(168,85,247,0.8)]"
                    style={{ width: i <= step ? '100%' : '0%' }}
                  />
                </div>
              ))}
            </div>
          </DialogHeader>

          {step === 1 && (
            <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="space-y-8 py-4">
              <div className="space-y-3">
                <label className="text-sm font-bold text-zinc-400 uppercase tracking-wider">Project Title</label>
                <Input
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Cinematic Travel Vlog"
                  className="py-7 text-xl bg-black/50 border-white/10 focus:border-purple-500 focus:ring-purple-500/20 text-white placeholder:text-zinc-600 rounded-xl"
                  autoFocus
                />
              </div>
              <Button 
                onClick={handleNext} 
                disabled={!title}
                className="w-full py-7 text-lg bg-white/10 hover:bg-gradient-to-r hover:from-purple-600 hover:to-pink-600 border border-white/10 hover:border-transparent text-white transition-all duration-300 rounded-xl font-bold"
              >
                Continue &rarr;
              </Button>
            </motion.div>
          )}

          {step === 2 && (
            <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="space-y-8 py-4">
              <div 
                className={clsx(
                  "border-2 border-dashed rounded-2xl p-12 text-center transition-all duration-300 relative overflow-hidden group",
                  files.length > 0 
                    ? "border-purple-500/50 bg-purple-900/10 shadow-[0_0_30px_rgba(168,85,247,0.1)]" 
                    : uploadError 
                      ? "border-red-500/50 bg-red-900/10"
                      : "border-white/10 hover:border-purple-500/50 hover:bg-white/5"
                )}
              >
                {!uploading && (
                  <input
                    type="file"
                    multiple
                    accept="video/*,image/*,audio/*"
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                    onChange={(e) => handleFileSelection(Array.from(e.target.files || []))}
                  />
                )}
                
                <div className="pointer-events-none flex flex-col items-center gap-4 relative z-0">
                  {uploading ? (
                    <>
                      <div className="w-20 h-20 bg-purple-500/20 border border-purple-500/30 rounded-full flex items-center justify-center shadow-[0_0_20px_rgba(168,85,247,0.3)]">
                        <div className="w-8 h-8 border-4 border-white/20 border-t-purple-400 rounded-full animate-spin" />
                      </div>
                      <div className="space-y-2 w-full max-w-xs">
                        <p className="text-lg font-bold text-white">Uploading {progress}%</p>
                        <div className="h-2 w-full bg-black rounded-full overflow-hidden border border-white/10">
                          <div className="h-full bg-gradient-to-r from-purple-500 to-pink-500 transition-all duration-200" style={{ width: `${progress}%` }} />
                        </div>
                        <p className="text-xs text-zinc-500">{uploadMessage}</p>
                      </div>
                    </>
                  ) : uploadError ? (
                    <>
                      <div className="w-20 h-20 bg-red-500/20 border border-red-500/30 rounded-full flex items-center justify-center">
                        <RefreshCcw className="w-10 h-10 text-red-400" />
                      </div>
                      <div className="space-y-1">
                        <p className="text-xl font-bold text-red-400">Upload Interrupted</p>
                        <p className="text-sm text-zinc-400 font-medium">{uploadError}</p>
                      </div>
                    </>
                  ) : files.length > 0 ? (
                    <>
                      <div className="w-20 h-20 bg-purple-500/20 border border-purple-500/30 rounded-full flex items-center justify-center shadow-[0_0_20px_rgba(168,85,247,0.3)] group-hover:scale-110 transition-transform">
                        <Film className="w-10 h-10 text-purple-400" />
                      </div>
                      <div className="space-y-1">
                        <p className="text-xl font-bold text-white">{files.length} file{files.length !== 1 ? 's' : ''} queued</p>
                        <p className="text-sm text-zinc-400 font-medium">
                          {(files.reduce((acc, f) => acc + f.size, 0) / (1024 * 1024)).toFixed(1)} MB total
                        </p>
                      </div>
                    </>
                  ) : (
                    <>
                      <div className="flex gap-2 mb-2 group-hover:scale-110 transition-transform duration-500">
                        <div className="w-12 h-12 bg-white/5 border border-white/10 rounded-full flex items-center justify-center -mr-4 shadow-xl"><Video className="w-5 h-5 text-zinc-400 group-hover:text-purple-400" /></div>
                        <div className="w-16 h-16 bg-white/10 border border-white/20 rounded-full flex items-center justify-center z-10 shadow-xl group-hover:border-purple-500/50"><Upload className="w-7 h-7 text-zinc-300 group-hover:text-purple-400" /></div>
                        <div className="w-12 h-12 bg-white/5 border border-white/10 rounded-full flex items-center justify-center -ml-4 shadow-xl"><MusicIcon className="w-5 h-5 text-zinc-400 group-hover:text-purple-400" /></div>
                      </div>
                      <p className="text-xl font-bold text-white">Drop your media here</p>
                      <p className="text-sm text-zinc-500 font-medium">Supports Videos, Photos, and Audio (Auto-chunking enabled)</p>
                    </>
                  )}
                </div>
              </div>
              <div className="flex gap-4">
                <Button variant="outline" onClick={() => setStep(1)} className="flex-1 py-7 text-lg border-white/10 bg-transparent hover:bg-white/5 text-white rounded-xl" disabled={uploading}>Back</Button>
                {uploading && (
                  <Button variant="outline" onClick={() => { cancelUploadRef.current = true; queueRef.current?.cancel(); }} className="py-7 text-lg border-red-500/30 bg-red-950/20 hover:bg-red-950/40 text-red-200 rounded-xl">
                    Cancel
                  </Button>
                )}
                <Button onClick={handleUpload} disabled={files.length === 0 || uploading} className="flex-1 py-7 text-lg bg-white/10 hover:bg-gradient-to-r hover:from-purple-600 hover:to-pink-600 border border-white/10 hover:border-transparent text-white transition-all duration-300 rounded-xl font-bold disabled:opacity-50">
                  {uploadError ? "Retry Upload" : uploading ? "Uploading..." : "Upload Media &rarr;"}
                </Button>
              </div>
            </motion.div>
          )}

          {step === 3 && (
            <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="space-y-6 py-4">
              <h3 className="text-center text-xl font-medium text-zinc-300 mb-6">What would you like to do with your media?</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-h-[52vh] overflow-y-auto pr-1 custom-scrollbar">
                {[
                  { id: "preview", icon: PlayCircle, title: "Just Preview Media", desc: "Open a cinematic player with no editing UI.", accent: "text-blue-400", bg: "bg-blue-500/20" },
                  { id: "auto_edit", icon: Wand2, title: "AI Auto Edit", desc: "Confirm preferences, then let AI build a reel.", accent: "text-purple-300", bg: "bg-gradient-to-r from-purple-600 to-pink-600" },
                  { id: "manual", icon: Edit3, title: "Manual Edit", desc: "Open the pro timeline and edit by hand.", accent: "text-zinc-300", bg: "bg-zinc-800" },
                  { id: "viral", icon: Sparkles, title: "Create Viral Reel", desc: "Hook-first edit with captions and beat cuts.", accent: "text-pink-300", bg: "bg-pink-500/20" },
                  { id: "story", icon: Film, title: "Generate Story Edit", desc: "Narrative pacing with emotional highlights.", accent: "text-amber-300", bg: "bg-amber-500/20" },
                  { id: "slideshow", icon: ImageIcon, title: "Create Slideshow", desc: "Photo-first edit with motion and music.", accent: "text-emerald-300", bg: "bg-emerald-500/20" },
                  { id: "music_only", icon: MusicIcon, title: "Add Music Only", desc: "Keep visuals intact and sync the soundtrack.", accent: "text-cyan-300", bg: "bg-cyan-500/20" },
                ].map((option) => (
                  <button
                    key={option.id}
                    onClick={() => setFlow(option.id)}
                  className={clsx(
                    "p-5 rounded-2xl border text-left transition-all duration-300 flex items-center gap-4 group",
                    flow === option.id ? "border-purple-500 bg-purple-900/20 shadow-[0_0_30px_rgba(168,85,247,0.2)]" : "border-white/10 bg-[#111] hover:bg-white/5"
                  )}
                >
                  <div className={clsx("w-12 h-12 rounded-full flex items-center justify-center group-hover:scale-110 transition-transform shrink-0", option.bg)}>
                    <option.icon className={clsx("w-6 h-6", option.accent)} />
                  </div>
                  <div>
                    <h4 className="font-bold text-white text-base">{option.title}</h4>
                    <p className="text-xs text-zinc-500 mt-1">{option.desc}</p>
                  </div>
                  </button>
                ))}
              </div>
              <div className="flex gap-4 pt-4">
                <Button onClick={executeFlow} disabled={!flow} className="w-full py-7 text-lg bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-500 hover:to-pink-500 shadow-[0_0_30px_rgba(168,85,247,0.4)] hover:shadow-[0_0_40px_rgba(168,85,247,0.6)] text-white border-0 transition-all duration-300 rounded-xl font-bold">
                  Continue to Workspace &rarr;
                </Button>
              </div>
            </motion.div>
          )}

          {step === 4 && (
            <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="space-y-6 py-4">
              <div className="flex items-center gap-3 mb-6">
                <Settings2 className="w-6 h-6 text-purple-400" />
                <h3 className="text-xl font-bold text-white">AI Editing Preferences</h3>
              </div>

              <div className="grid grid-cols-2 gap-3 max-h-[40vh] overflow-y-auto pr-2 custom-scrollbar">
                {[
                  { id: "beatSync", icon: ListMusic, label: "Sync cuts to music", desc: "Auto-detects beats" },
                  { id: "captions", icon: Type, label: "Add cinematic captions", desc: "Animated text" },
                  { id: "transitions", icon: Move, label: "Add transitions", desc: "Whip, fade, blur" },
                  { id: "zoomEffects", icon: ZoomIn, label: "Punch zoom effects", desc: "On key moments" },
                  { id: "noiseRemoval", icon: Music, label: "Remove background noise", desc: "Enhances voice" },
                  { id: "aiVoice", icon: MessageSquare, label: "Generate AI voiceover", desc: "From uploaded script" },
                  { id: "cinematicEffects", icon: Sparkles, label: "Add cinematic effects", desc: "Light leaks and blur" },
                  { id: "colorGrading", icon: Sparkles, label: "Movie color grading", desc: "Cinematic LUTs" },
                ].map(pref => (
                  <button
                    key={pref.id}
                    onClick={() => togglePref(pref.id as keyof typeof prefs)}
                    className={clsx(
                      "p-4 rounded-xl border text-left transition-all flex items-start gap-3",
                      prefs[pref.id as keyof typeof prefs] ? "border-purple-500 bg-purple-500/10 shadow-[0_0_15px_rgba(168,85,247,0.15)]" : "border-white/10 bg-black/40 hover:bg-white/5 opacity-60"
                    )}
                  >
                    <div className={clsx("p-2 rounded-lg mt-0.5", prefs[pref.id as keyof typeof prefs] ? "bg-purple-500/20 text-purple-400" : "bg-white/10 text-zinc-400")}>
                      <pref.icon className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="font-bold text-sm text-white">{pref.label}</div>
                      <div className="text-[10px] text-zinc-400">{pref.desc}</div>
                    </div>
                  </button>
                ))}
              </div>

              <div className="space-y-3">
                <label className="text-xs font-bold text-zinc-400 uppercase tracking-wider">Transition Intensity</label>
                <div className="grid grid-cols-4 gap-2">
                  {["minimal", "smooth", "cinematic", "hyper viral"].map((intensity) => (
                    <button
                      key={intensity}
                      onClick={() => setPrefs((current) => ({ ...current, transitionsIntensity: intensity }))}
                      className={clsx(
                        "rounded-xl border px-3 py-3 text-xs font-bold capitalize transition-all",
                        prefs.transitionsIntensity === intensity ? "border-purple-500 bg-purple-500/20 text-white" : "border-white/10 bg-black/40 text-zinc-400 hover:bg-white/5"
                      )}
                    >
                      {intensity}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex gap-4 pt-4 border-t border-white/10">
                <Button variant="outline" onClick={() => setStep(3)} className="flex-1 py-7 text-lg border-white/10 bg-transparent hover:bg-white/5 text-white rounded-xl">Back</Button>
                <Button onClick={startAIEdit} disabled={uploading} className="flex-[2] py-7 text-lg bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-500 hover:to-pink-500 shadow-[0_0_30px_rgba(168,85,247,0.4)] text-white border-0 transition-all duration-300 rounded-xl font-bold">
                  {uploading ? "Generating..." : "Generate Final Reel ✨"}
                </Button>
              </div>
            </motion.div>
          )}

        </div>
      </DialogContent>
    </Dialog>
  );
}
