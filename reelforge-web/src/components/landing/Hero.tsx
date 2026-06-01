"use client";

import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { Play } from "lucide-react";

export function Hero() {
  return (
    <section className="relative min-h-[90vh] flex items-center justify-center overflow-hidden bg-gray-900 pt-20">
      <div className="absolute inset-0 z-0">
        <div className="absolute top-0 -left-1/4 w-[150%] h-[150%] bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-purple-900/40 via-gray-900 to-gray-900 animate-pulse-slow"></div>
        <div className="absolute bottom-0 right-0 w-[800px] h-[800px] bg-purple-600/20 rounded-full blur-[120px]"></div>
        <div className="absolute top-1/4 left-0 w-[600px] h-[600px] bg-blue-600/20 rounded-full blur-[120px]"></div>
      </div>
      
      <div className="container relative z-10 mx-auto px-4 text-center">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
          className="max-w-4xl mx-auto space-y-8"
        >
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/5 border border-white/10 text-purple-300 text-sm font-medium backdrop-blur-sm mb-4">
            <span className="flex h-2 w-2 rounded-full bg-purple-500 animate-pulse"></span>
            ReelForge AI is now in Beta
          </div>
          
          <h1 className="text-5xl md:text-7xl font-extrabold text-white tracking-tight leading-tight">
            Turn raw footage into <span className="text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-pink-600">viral reels</span> in seconds
          </h1>
          
          <p className="text-xl text-gray-300 max-w-2xl mx-auto leading-relaxed">
            AI-powered editing, captions, beat sync, and hooks — export ready in under 2 minutes.
          </p>

          <motion.div 
            className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.4, duration: 0.8 }}
          >
            <Button onClick={() => window.location.href='/login'} size="lg" className="w-full sm:w-auto h-14 px-8 text-lg font-semibold bg-white text-purple-900 hover:bg-gray-100 rounded-full transition-transform hover:scale-105 shadow-[0_0_40px_-10px_rgba(124,58,237,0.5)]">
              Start for free &rarr;
            </Button>
            <Button onClick={() => window.location.href='#demo'} variant="outline" size="lg" className="w-full sm:w-auto h-14 px-8 text-lg font-semibold text-white border-white/20 hover:bg-white/10 hover:text-white rounded-full backdrop-blur-sm">
              <Play className="w-5 h-5 mr-2 fill-white" /> Watch demo
            </Button>
          </motion.div>
          
          <motion.p 
            className="text-sm text-gray-400 font-medium"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.6, duration: 0.8 }}
          >
            No credit card required • 3 free exports/month
          </motion.p>
        </motion.div>
      </div>
    </section>
  );
}
