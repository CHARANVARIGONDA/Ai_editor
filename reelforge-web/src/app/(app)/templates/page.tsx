"use client";

import { motion } from "framer-motion";
import { Play, Flame, Clock, Music, ArrowRight, Star, Sparkles, TrendingUp } from "lucide-react";
import { useState } from "react";

const TEMPLATE_CATEGORIES = [
  "All",
  "Trending Instagram",
  "Viral Telugu",
  "Viral Hindi",
  "Motivational",
  "Podcast",
  "Startup Founder",
  "Cinematic Dark",
  "Luxury",
  "Tharun Speaks Style",
  "Alex Hormozi Style",
];

const TEMPLATES = [
  {
    id: "tharun-speaks",
    title: "Tharun Speaks Style",
    category: "Motivational",
    creator: "ReelForge AI",
    duration: "0:30",
    music: "Cinematic Motivation BGM",
    transitions: "Beat Sync, Punch Zoom",
    trending: true,
    thumbnail: "https://images.unsplash.com/photo-1552664730-d307ca884978?auto=format&fit=crop&w=600&q=80",
    color: "from-blue-600 to-purple-600",
  },
  {
    id: "hormozi-style",
    title: "Alex Hormozi Style",
    category: "Startup Founder",
    creator: "Pro Editors",
    duration: "0:45",
    music: "Intense Phonk",
    transitions: "Pop-up Captions, Whoosh",
    trending: true,
    thumbnail: "https://images.unsplash.com/photo-1556761175-5973dc0f32d7?auto=format&fit=crop&w=600&q=80",
    color: "from-yellow-500 to-orange-600",
  },
  {
    id: "luxury-cars",
    title: "Dubai Luxury Escapes",
    category: "Luxury",
    creator: "Aesthetic Edits",
    duration: "0:15",
    music: "Slowed + Reverb R&B",
    transitions: "Smooth Fade, Whip Pan",
    trending: false,
    thumbnail: "https://images.unsplash.com/photo-1503376712341-ea1c0fc4410a?auto=format&fit=crop&w=600&q=80",
    color: "from-gray-700 to-black",
  },
  {
    id: "podcast-clip",
    title: "Viral Podcast Clip",
    category: "Podcast",
    creator: "Content Machine",
    duration: "0:59",
    music: "Lofi Chill Beat",
    transitions: "Split Screen, Blur",
    trending: true,
    thumbnail: "https://images.unsplash.com/photo-1590602847861-f357a9332bbc?auto=format&fit=crop&w=600&q=80",
    color: "from-pink-500 to-rose-500",
  },
  {
    id: "cinematic-dark",
    title: "Midnight Tokyo",
    category: "Cinematic Dark",
    creator: "Neon Dreams",
    duration: "0:20",
    music: "Cyberpunk Synthwave",
    transitions: "Glitch, CRT Effect",
    trending: false,
    thumbnail: "https://images.unsplash.com/photo-1542931287-023b922fa89b?auto=format&fit=crop&w=600&q=80",
    color: "from-indigo-900 to-purple-900",
  },
  {
    id: "viral-telugu",
    title: "Mass BGM Edit",
    category: "Viral Telugu",
    creator: "Tollywood Vibes",
    duration: "0:30",
    music: "Trending Telugu Hook",
    transitions: "Beat Flash, Shake",
    trending: true,
    thumbnail: "https://images.unsplash.com/photo-1603522209141-8f553a948da6?auto=format&fit=crop&w=600&q=80",
    color: "from-red-600 to-orange-600",
  },
];

export default function TemplatesPage() {
  const [activeCategory, setActiveCategory] = useState("All");

  const filteredTemplates = activeCategory === "All" 
    ? TEMPLATES 
    : TEMPLATES.filter(t => t.category === activeCategory || t.title.includes(activeCategory));

  return (
    <div className="min-h-screen p-8 lg:p-12 pb-24">
      {/* Header section */}
      <div className="max-w-7xl mx-auto mb-12">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex flex-col md:flex-row md:items-end justify-between gap-6"
        >
          <div>
            <h1 className="text-4xl md:text-5xl font-black mb-4 tracking-tight">
              <span className="bg-clip-text text-transparent bg-gradient-to-r from-purple-400 via-fuchsia-500 to-pink-500">
                Premium Templates
              </span>
            </h1>
            <p className="text-zinc-400 text-lg max-w-xl">
              Choose a viral preset. Our AI will automatically trim, sync to beats, and apply cinematic effects in seconds.
            </p>
          </div>
          
          <button className="flex items-center gap-2 bg-white/5 hover:bg-white/10 border border-white/10 px-5 py-3 rounded-xl text-white font-medium transition-all backdrop-blur-md">
            <Sparkles className="w-5 h-5 text-purple-400" />
            Create Custom Preset
          </button>
        </motion.div>

        {/* Categories */}
        <div className="mt-10 overflow-x-auto pb-4 scrollbar-hide">
          <div className="flex gap-3">
            {TEMPLATE_CATEGORIES.map((category) => (
              <button
                key={category}
                onClick={() => setActiveCategory(category)}
                className={`whitespace-nowrap px-5 py-2.5 rounded-full text-sm font-medium transition-all duration-300 ${
                  activeCategory === category
                    ? "bg-gradient-to-r from-purple-600 to-pink-600 text-white shadow-[0_0_20px_rgba(168,85,247,0.4)]"
                    : "bg-white/5 text-zinc-400 hover:bg-white/10 hover:text-white border border-white/5"
                }`}
              >
                {category === "Trending Instagram" && <Flame className="w-4 h-4 inline-block mr-1.5 -mt-0.5 text-orange-500" />}
                {category}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Templates Grid */}
      <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {filteredTemplates.map((template, idx) => (
          <motion.div
            key={template.id}
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: idx * 0.1 }}
            className="group relative rounded-2xl overflow-hidden bg-[#111] border border-white/10 hover:border-purple-500/50 transition-all duration-500 hover:shadow-[0_0_40px_rgba(168,85,247,0.2)]"
          >
            {/* Thumbnail */}
            <div className="relative aspect-[9/16] overflow-hidden bg-black">
              {/* Simulate Video with Image Scaling */}
              <motion.img
                src={template.thumbnail}
                alt={template.title}
                className="w-full h-full object-cover transition-transform duration-1000 group-hover:scale-110 opacity-60 group-hover:opacity-100"
              />
              
              {/* Gradient Overlay */}
              <div className="absolute inset-0 bg-gradient-to-t from-black via-black/40 to-transparent opacity-80" />

              {/* Top Badges */}
              <div className="absolute top-4 left-4 right-4 flex justify-between items-start">
                <div className="flex flex-col gap-2">
                  {template.trending && (
                    <span className="bg-red-500/20 text-red-400 border border-red-500/30 backdrop-blur-md text-xs font-bold px-2.5 py-1 rounded-md flex items-center gap-1 shadow-[0_0_10px_rgba(239,68,68,0.3)]">
                      <TrendingUp className="w-3 h-3" /> TRENDING
                    </span>
                  )}
                  <span className="bg-black/50 backdrop-blur-md text-white/80 border border-white/10 text-xs font-medium px-2.5 py-1 rounded-md flex items-center gap-1">
                    <Clock className="w-3 h-3" /> {template.duration}
                  </span>
                </div>
                <div className="bg-black/50 backdrop-blur-md p-2 rounded-full border border-white/10">
                  <Star className="w-4 h-4 text-yellow-500" />
                </div>
              </div>

              {/* Play Button Overlay (Hover) */}
              <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                <div className="w-16 h-16 rounded-full bg-white/10 backdrop-blur-md border border-white/20 flex items-center justify-center shadow-[0_0_30px_rgba(255,255,255,0.2)] transform group-hover:scale-110 transition-transform">
                  <Play className="w-6 h-6 text-white ml-1" />
                </div>
              </div>

              {/* Bottom Content */}
              <div className="absolute bottom-0 left-0 right-0 p-5 z-10">
                <p className="text-purple-400 text-xs font-bold mb-1 tracking-wider uppercase">
                  {template.creator}
                </p>
                <h3 className="text-xl font-bold text-white mb-3">
                  {template.title}
                </h3>

                <div className="space-y-2 mb-4">
                  <div className="flex items-center gap-2 text-sm text-zinc-300">
                    <Music className="w-4 h-4 text-blue-400" />
                    <span className="truncate">{template.music}</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm text-zinc-300">
                    <Sparkles className="w-4 h-4 text-pink-400" />
                    <span className="truncate">{template.transitions}</span>
                  </div>
                </div>

                <button className="w-full py-3 rounded-xl bg-white/10 hover:bg-gradient-to-r hover:from-purple-600 hover:to-pink-600 border border-white/10 hover:border-transparent text-white font-semibold transition-all duration-300 flex items-center justify-center gap-2 group/btn">
                  Use Template
                  <ArrowRight className="w-4 h-4 group-hover/btn:translate-x-1 transition-transform" />
                </button>
              </div>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
