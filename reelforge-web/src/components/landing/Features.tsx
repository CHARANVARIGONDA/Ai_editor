"use client";

import { motion } from "framer-motion";
import { Scissors, Captions, Music, Highlighter, Mic, TrendingUp } from "lucide-react";

const features = [
  { icon: Scissors, title: "AI Auto-Edit", desc: "Instantly removes silences and bad takes." },
  { icon: Captions, title: "Smart Captions", desc: "Dynamic, animated captions that grab attention." },
  { icon: Music, title: "Beat Sync", desc: "Automatically syncs cuts to trending music beats." },
  { icon: Highlighter, title: "HD Enhance", desc: "Upscales and color corrects raw footage." },
  { icon: Mic, title: "AI Voice-over", desc: "Add realistic voice-overs from text in seconds." },
  { icon: TrendingUp, title: "Viral Hooks", desc: "AI-generated hooks to maximize watch time." },
];

export function Features() {
  return (
    <section className="py-24 bg-gray-50">
      <div className="container mx-auto px-4 max-w-7xl">
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-5xl font-bold text-gray-900 mb-4">Everything you need to go viral</h2>
          <p className="text-xl text-gray-600">Powerful AI tools packed into a simple, intuitive interface.</p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          {features.map((feature, idx) => (
            <motion.div
              key={feature.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: idx * 0.1, duration: 0.5 }}
              className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100 hover:shadow-md transition-shadow group"
            >
              <div className="w-14 h-14 bg-purple-100 rounded-full flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                <feature.icon className="w-7 h-7 text-purple-600" />
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-3">{feature.title}</h3>
              <p className="text-gray-600 leading-relaxed">{feature.desc}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
