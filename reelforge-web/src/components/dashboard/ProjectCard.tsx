"use client";

import { Project } from "@/types";
import { Card } from "@/components/ui/card";
import { MoreVertical, Play, Sparkles, Clock, LayoutTemplate, Film, Wand2, Edit3, Download, Copy, Trash2, X } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { motion, AnimatePresence } from "framer-motion";

export function ProjectCard({ project, onDelete }: { project: Project; onDelete: (id: string) => void }) {
  const [previewModalOpen, setPreviewModalOpen] = useState(false);
  const [isPreviewPlaying, setIsPreviewPlaying] = useState(false);
  const [toast, setToast] = useState("");

  const statusColors = {
    draft: "bg-zinc-800/80 text-zinc-300 border-zinc-700",
    processing: "bg-purple-900/40 text-purple-300 border-purple-500/50 animate-pulse shadow-[0_0_15px_rgba(168,85,247,0.4)]",
    ready: "bg-green-900/40 text-green-300 border-green-500/30",
    failed: "bg-red-900/40 text-red-300 border-red-500/30",
  };

  const defaultThumbnail = `https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=600&q=80&sig=${project.id}`;
  const timeline = project.timelineJson ?? {};
  const metadata = {
    duration: String(timeline.duration || "0:30"),
    template: String(timeline.template || "Beat Sync Viral"),
    score: Number(timeline.aiScore || 94),
    song: String(timeline.song || "Trending Movie Hook"),
    transition: String(timeline.transition || "Cinematic"),
    quality: String(timeline.quality || "4K HDR"),
    modified: new Date(project.updatedAt || project.createdAt).toLocaleString(),
  };

  const notify = (message: string) => {
    setToast(message);
    window.setTimeout(() => setToast(""), 2200);
  };

  const duplicateProject = () => {
    const stored = window.localStorage.getItem("reelforge.projects");
    const projects = stored ? JSON.parse(stored) : [];
    const now = new Date();
    const copy = {
      ...project,
      id: crypto.randomUUID(),
      title: `${project.title} Copy`,
      createdAt: now,
      updatedAt: now,
    };
    window.localStorage.setItem("reelforge.projects", JSON.stringify([copy, ...projects]));
    window.dispatchEvent(new CustomEvent("reelforge-projects-updated"));
    notify("Project duplicated");
  };

  const exportProject = () => {
    const payload = new Blob([JSON.stringify({ project, metadata }, null, 2)], { type: "application/json" });
    const href = URL.createObjectURL(payload);
    const link = document.createElement("a");
    link.href = href;
    link.download = `${project.title.replace(/[^a-z0-9]+/gi, "-").toLowerCase()}-export.json`;
    link.click();
    URL.revokeObjectURL(href);
    notify("Export package prepared");
  };

  return (
    <>
      <Card className="group relative overflow-hidden bg-[#111] border border-white/10 hover:border-purple-500/50 transition-all duration-500 hover:shadow-[0_0_40px_rgba(168,85,247,0.2)] rounded-2xl flex flex-col h-full">
        <div className="relative aspect-[9/16] bg-black w-full overflow-hidden">
          <img 
            src={project.thumbnailUrl || defaultThumbnail} 
            alt={project.title} 
            className="object-cover w-full h-full opacity-70 group-hover:opacity-100 group-hover:scale-110 transition-all duration-1000 ease-out" 
          />
          
          <div className="absolute inset-0 bg-gradient-to-t from-black via-black/20 to-transparent opacity-90" />
          <div className="absolute inset-0 bg-gradient-to-b from-black/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />

          <div className="absolute top-3 left-3 right-3 flex justify-between items-start">
            <span className={`px-2.5 py-1 text-xs font-bold rounded-md border backdrop-blur-md uppercase tracking-wider ${statusColors[project.status as keyof typeof statusColors] || statusColors.draft}`}>
              {project.status}
            </span>
            <div className="bg-black/50 backdrop-blur-md border border-white/10 px-2 py-1 rounded-md flex items-center gap-1">
              <Sparkles className="w-3 h-3 text-purple-400" />
              <span className="text-white text-xs font-bold">{metadata.score}% AI</span>
            </div>
          </div>

          <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-500 transform group-hover:scale-100 scale-90">
            <button onClick={() => setPreviewModalOpen(true)} className="w-16 h-16 bg-white/10 backdrop-blur-md border border-white/20 rounded-full flex items-center justify-center hover:bg-purple-600/50 hover:border-purple-500 hover:shadow-[0_0_30px_rgba(168,85,247,0.6)] transition-all">
              <Play className="w-6 h-6 text-white ml-1" />
            </button>
          </div>

          <div className="absolute bottom-4 left-4 right-4 flex justify-between items-center opacity-0 group-hover:opacity-100 transition-all duration-500 translate-y-4 group-hover:translate-y-0">
            <div className="flex gap-2">
              <span className="bg-black/60 backdrop-blur-md text-white border border-white/10 text-xs px-2 py-1 rounded flex items-center gap-1">
                <Clock className="w-3 h-3" /> {metadata.duration}
              </span>
              <span className="bg-black/60 backdrop-blur-md text-white border border-white/10 text-xs px-2 py-1 rounded flex items-center gap-1 truncate max-w-[100px]">
                <LayoutTemplate className="w-3 h-3" /> {metadata.template}
              </span>
            </div>
          </div>
        </div>

        <div className="p-4 bg-black/40 border-t border-white/5 flex-1 relative z-10">
          <div className="flex items-center justify-between">
          <div className="min-w-0 pr-2">
            <h3 className="font-bold text-white truncate text-base mb-1">{project.title}</h3>
            <p className="text-xs text-zinc-500">
              Modified {metadata.modified}
            </p>
          </div>
          <DropdownMenu>
            <DropdownMenuTrigger className="p-2 hover:bg-white/10 rounded-full transition-colors text-zinc-400 hover:text-white">
              <MoreVertical className="w-5 h-5" />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="bg-[#111] border-white/10 text-white shadow-2xl">
              <DropdownMenuItem onClick={() => setPreviewModalOpen(true)} className="hover:bg-white/10 focus:bg-white/10 cursor-pointer">
                Preview Project
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => window.location.href = `/editor/${project.id}`} className="hover:bg-white/10 focus:bg-white/10 cursor-pointer">
                Open Editor
              </DropdownMenuItem>
              <DropdownMenuItem onClick={exportProject} className="hover:bg-white/10 focus:bg-white/10 cursor-pointer">Export Ultra HD</DropdownMenuItem>
              <DropdownMenuItem onClick={duplicateProject} className="hover:bg-white/10 focus:bg-white/10 cursor-pointer">Duplicate Project</DropdownMenuItem>
              <DropdownMenuItem className="text-red-400 focus:text-red-400 focus:bg-red-950/50 hover:bg-red-950/50 cursor-pointer" onClick={() => onDelete(project.id)}>
                Delete Project
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
          </div>
          <div className="mt-4 grid grid-cols-2 gap-2 text-[11px] text-zinc-400">
            <span className="rounded-md border border-white/5 bg-white/[0.03] px-2 py-1">Song: {metadata.song}</span>
            <span className="rounded-md border border-white/5 bg-white/[0.03] px-2 py-1">Transition: {metadata.transition}</span>
            <span className="rounded-md border border-white/5 bg-white/[0.03] px-2 py-1">Quality: {metadata.quality}</span>
            <span className="rounded-md border border-white/5 bg-white/[0.03] px-2 py-1">Duration: {metadata.duration}</span>
          </div>
        </div>
      </Card>

      <AnimatePresence>
        {previewModalOpen && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/90 backdrop-blur-xl"
            onClick={() => setPreviewModalOpen(false)}
          >
            <motion.div 
              initial={{ scale: 0.95, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.95, opacity: 0, y: 20 }}
              className="bg-[#111] border border-white/10 rounded-3xl w-full max-w-4xl overflow-hidden shadow-[0_0_100px_rgba(168,85,247,0.15)] flex flex-col md:flex-row relative"
              onClick={e => e.stopPropagation()}
            >
              <button 
                onClick={() => setPreviewModalOpen(false)}
                className="absolute top-4 right-4 p-2 bg-black/50 hover:bg-white/10 rounded-full text-white z-20 backdrop-blur-md transition-colors border border-white/10"
              >
                <X className="w-5 h-5" />
              </button>

              {/* Video Preview Side */}
              <div className="w-full md:w-1/2 aspect-[9/16] bg-black relative flex items-center justify-center border-r border-white/5">
                <img 
                  src={project.thumbnailUrl || defaultThumbnail} 
                  alt={project.title} 
                  className="absolute inset-0 w-full h-full object-cover opacity-50" 
                />
                <button onClick={() => setIsPreviewPlaying(!isPreviewPlaying)} className="w-20 h-20 bg-white/20 backdrop-blur-md rounded-full flex items-center justify-center hover:bg-purple-600/80 hover:scale-110 transition-all border border-white/30 z-10 shadow-[0_0_40px_rgba(0,0,0,0.5)] group">
                  <Play className="w-8 h-8 text-white ml-2 group-hover:text-white" />
                </button>
                {isPreviewPlaying && (
                  <div className="absolute bottom-6 left-6 right-6 z-10">
                    <div className="h-1.5 rounded-full bg-white/10 overflow-hidden">
                      <motion.div className="h-full bg-gradient-to-r from-purple-400 to-pink-400" initial={{ width: "0%" }} animate={{ width: "100%" }} transition={{ duration: 8, repeat: Infinity }} />
                    </div>
                    <p className="mt-3 text-center text-sm font-bold text-white">Playing reel preview</p>
                  </div>
                )}
              </div>

              {/* Actions Side */}
              <div className="w-full md:w-1/2 p-8 flex flex-col justify-center bg-gradient-to-b from-[#111] to-[#0a0a0a]">
                <div className="mb-8">
                  <span className="px-3 py-1 text-xs font-bold bg-purple-500/20 text-purple-400 border border-purple-500/30 rounded-full mb-4 inline-block">AI PROCESSED</span>
                  <h2 className="text-3xl font-black text-white mb-2 tracking-tight">{project.title}</h2>
                  <p className="text-zinc-400 text-sm">Created {new Date(project.createdAt).toLocaleDateString()}</p>
                </div>

                <div className="space-y-3">
                  <button onClick={() => setIsPreviewPlaying(true)} className="w-full flex items-center justify-between p-4 bg-white/5 hover:bg-white/10 border border-white/5 hover:border-white/20 rounded-xl transition-all group">
                    <div className="flex items-center gap-3">
                      <Film className="w-5 h-5 text-blue-400" />
                      <span className="font-semibold text-white">Play Reel</span>
                    </div>
                    <span className="text-xs text-zinc-500 group-hover:text-zinc-300">Fullscreen playback</span>
                  </button>

                  <button onClick={() => notify("Quick preview loaded")} className="w-full flex items-center justify-between p-4 bg-white/5 hover:bg-white/10 border border-white/5 hover:border-white/20 rounded-xl transition-all group">
                    <div className="flex items-center gap-3">
                      <Play className="w-5 h-5 text-emerald-400" />
                      <span className="font-semibold text-white">Quick Preview</span>
                    </div>
                    <span className="text-xs text-zinc-500 group-hover:text-zinc-300">8-second skim</span>
                  </button>

                  <button onClick={() => notify("AI re-edit queued")} className="w-full flex items-center justify-between p-4 bg-white/5 hover:bg-white/10 border border-white/5 hover:border-white/20 rounded-xl transition-all group">
                    <div className="flex items-center gap-3">
                      <Wand2 className="w-5 h-5 text-purple-400" />
                      <span className="font-semibold text-white">AI Re-Edit</span>
                    </div>
                    <span className="text-xs text-zinc-500 group-hover:text-zinc-300">Change style instantly</span>
                  </button>

                  <Link href={`/editor/${project.id}`} className="w-full flex items-center justify-between p-4 bg-gradient-to-r from-purple-600/20 to-pink-600/20 hover:from-purple-600/40 hover:to-pink-600/40 border border-purple-500/30 hover:border-purple-500/60 rounded-xl transition-all group shadow-[0_0_15px_rgba(168,85,247,0.1)] hover:shadow-[0_0_30px_rgba(168,85,247,0.3)]">
                    <div className="flex items-center gap-3">
                      <Edit3 className="w-5 h-5 text-white" />
                      <span className="font-bold text-white">Open Editor</span>
                    </div>
                    <span className="text-xs text-purple-200 font-bold">PRO MODE &rarr;</span>
                  </Link>

                  <div className="grid grid-cols-2 gap-3 pt-4 border-t border-white/10 mt-4">
                    <button onClick={exportProject} className="flex items-center justify-center gap-2 p-3 bg-white/5 hover:bg-white/10 border border-white/5 rounded-xl transition-all text-sm font-medium text-zinc-300 hover:text-white">
                      <Download className="w-4 h-4" /> Export
                    </button>
                    <button onClick={duplicateProject} className="flex items-center justify-center gap-2 p-3 bg-white/5 hover:bg-white/10 border border-white/5 rounded-xl transition-all text-sm font-medium text-zinc-300 hover:text-white">
                      <Copy className="w-4 h-4" /> Duplicate
                    </button>
                    <button onClick={() => { onDelete(project.id); setPreviewModalOpen(false); }} className="col-span-2 flex items-center justify-center gap-2 p-3 bg-red-950/30 hover:bg-red-950/60 border border-red-500/20 rounded-xl transition-all text-sm font-medium text-red-300">
                      <Trash2 className="w-4 h-4" /> Delete
                    </button>
                  </div>
                </div>
                {toast && <p className="mt-4 text-sm text-emerald-300">{toast}</p>}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
