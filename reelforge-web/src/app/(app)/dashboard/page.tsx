"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Plus, Film, Sparkles } from "lucide-react";
import { useProjects, useDeleteProject } from "@/lib/hooks/useProjects";
import { ProjectGrid } from "@/components/dashboard/ProjectGrid";
import { NewProjectModal } from "@/components/dashboard/NewProjectModal";

export default function DashboardPage() {
  const { data: projects, isLoading } = useProjects();
  const deleteProject = useDeleteProject();
  const [modalOpen, setModalOpen] = useState(false);

  return (
    <div className="p-8 max-w-7xl mx-auto w-full pb-24">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 mb-12">
        <div>
          <h1 className="text-4xl font-black text-transparent bg-clip-text bg-gradient-to-r from-white to-zinc-400 tracking-tight">Your Projects</h1>
          <p className="text-zinc-400 mt-2 text-lg">Manage and edit your AI-generated cinematic reels</p>
        </div>
        <Button 
          onClick={() => setModalOpen(true)}
          className="bg-white/10 hover:bg-gradient-to-r hover:from-purple-600 hover:to-pink-600 border border-white/10 hover:border-transparent text-white shadow-[0_0_20px_rgba(168,85,247,0.15)] hover:shadow-[0_0_30px_rgba(168,85,247,0.4)] transition-all duration-300 gap-2 h-12 px-6 rounded-xl text-base font-semibold"
        >
          <Sparkles className="w-5 h-5 text-purple-400 group-hover:text-white" />
          Create New Reel
        </Button>
      </div>

      {isLoading ? (
        <div className="flex justify-center items-center h-64">
          <div className="w-12 h-12 border-4 border-purple-500/30 border-t-purple-500 rounded-full animate-spin shadow-[0_0_20px_rgba(168,85,247,0.5)]" />
        </div>
      ) : projects?.length === 0 ? (
        <div className="bg-[#111] rounded-3xl border border-white/5 p-16 text-center shadow-[0_0_50px_rgba(0,0,0,0.5)] relative overflow-hidden group">
          <div className="absolute inset-0 bg-gradient-to-br from-purple-900/20 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-700 pointer-events-none" />
          
          <div className="w-24 h-24 bg-white/5 border border-white/10 backdrop-blur-md rounded-2xl flex items-center justify-center mx-auto mb-8 shadow-[0_0_30px_rgba(168,85,247,0.2)] transform group-hover:scale-110 transition-transform duration-500">
            <Film className="w-12 h-12 text-purple-400" />
          </div>
          <h2 className="text-3xl font-bold text-white mb-4">Create your first viral reel</h2>
          <p className="text-zinc-400 max-w-lg mx-auto mb-10 text-lg">
            Upload your raw footage and let our AI handle the editing, captions, beat-syncing, and cinematic transitions for you.
          </p>
          <Button 
            onClick={() => setModalOpen(true)}
            size="lg"
            className="bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-500 hover:to-pink-500 shadow-[0_0_30px_rgba(168,85,247,0.4)] hover:shadow-[0_0_40px_rgba(168,85,247,0.6)] text-white border-0 transition-all duration-300 h-14 px-8 rounded-xl text-lg font-bold"
          >
            Start Creating &rarr;
          </Button>
        </div>
      ) : (
        <ProjectGrid projects={projects || []} onDelete={(id) => deleteProject.mutate(id)} />
      )}

      <NewProjectModal open={modalOpen} onOpenChange={setModalOpen} />
    </div>
  );
}
