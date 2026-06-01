"use client";

import { useJobStatus } from "@/lib/hooks/useJobStatus";
import { CheckCircle2, Circle, Loader2, Download, Edit2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import clsx from "clsx";

export function ProcessingScreen({ jobId, projectId }: { jobId: string, projectId: string }) {
  const { status, progress, step, resultUrl, error } = useJobStatus(jobId);

  const stepsList = [
    { threshold: 0, label: "Video uploaded" },
    { threshold: 1, label: "Analyzing scenes" },
    { threshold: 30, label: "Generating captions" },
    { threshold: 60, label: "Syncing music" },
    { threshold: 90, label: "Final render" },
  ];

  if (status === "completed") {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] text-center p-8">
        <div className="w-24 h-24 bg-green-100 rounded-full flex items-center justify-center mb-6 shadow-sm">
          <CheckCircle2 className="w-12 h-12 text-green-600" />
        </div>
        <h2 className="text-3xl font-bold text-gray-900 mb-4">Your reel is ready! 🎉</h2>
        <p className="text-gray-500 mb-8 max-w-md">
          Your video has been successfully processed and is ready to be exported or edited further.
        </p>
        <div className="flex gap-4">
          <Button onClick={() => window.location.href=resultUrl || '#'} className="bg-purple-600 hover:bg-purple-700 py-6 px-8 text-base shadow-lg hover:shadow-xl transition-all">
            <Download className="w-5 h-5 mr-2" /> Download
          </Button>
          <Button onClick={() => window.location.href=`/editor/${projectId}`} variant="outline" className="py-6 px-8 text-base bg-white">
            <Edit2 className="w-5 h-5 mr-2" /> Open Editor
          </Button>
        </div>
      </div>
    );
  }

  if (status === "failed") {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] text-center p-8">
        <div className="w-24 h-24 bg-red-100 rounded-full flex items-center justify-center mb-6">
          <Circle className="w-12 h-12 text-red-600" />
        </div>
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Processing failed</h2>
        <p className="text-red-500 mb-6">{error || "An unknown error occurred."}</p>
        <Button onClick={() => window.location.href='/dashboard'} variant="outline">
          Return to Dashboard
        </Button>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center justify-center min-h-[70vh] max-w-md mx-auto p-8">
      <div className="relative mb-8">
        <div className="w-32 h-32 rounded-full border-4 border-gray-100 flex items-center justify-center">
          <div className="text-3xl font-bold text-purple-600">{progress}%</div>
        </div>
        <svg className="absolute top-0 left-0 w-32 h-32 -rotate-90 transform">
          <circle
            cx="64"
            cy="64"
            r="62"
            fill="transparent"
            stroke="url(#gradient)"
            strokeWidth="4"
            strokeDasharray={2 * Math.PI * 62}
            strokeDashoffset={2 * Math.PI * 62 * (1 - progress / 100)}
            className="transition-all duration-500 ease-out"
          />
          <defs>
            <linearGradient id="gradient" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#9333ea" />
              <stop offset="100%" stopColor="#c084fc" />
            </linearGradient>
          </defs>
        </svg>
      </div>

      <div className="w-full bg-white rounded-2xl shadow-sm border border-gray-100 p-6 space-y-4">
        {stepsList.map((s, i) => {
          const isCompleted = progress > s.threshold && progress >= (stepsList[i+1]?.threshold || 100);
          const isActive = progress >= s.threshold && !isCompleted;
          
          return (
            <div key={s.label} className="flex items-center gap-4">
              <div className="w-6 flex justify-center">
                {isCompleted ? (
                  <CheckCircle2 className="w-5 h-5 text-green-500" />
                ) : isActive ? (
                  <Loader2 className="w-5 h-5 text-purple-600 animate-spin" />
                ) : (
                  <Circle className="w-5 h-5 text-gray-200" />
                )}
              </div>
              <span className={clsx(
                "text-sm font-medium transition-colors",
                isCompleted ? "text-gray-500" : isActive ? "text-purple-700" : "text-gray-400"
              )}>
                {s.label}
              </span>
            </div>
          );
        })}
      </div>
      
      <p className="mt-8 text-sm text-gray-500 font-medium">
        About {Math.max(10, 90 - progress)} seconds remaining
      </p>
    </div>
  );
}
