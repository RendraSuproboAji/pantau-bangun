'use client';

import React from 'react';
import { Sparkles, Calendar, CheckCircle2 } from 'lucide-react';
import { DailyStory } from '@/domain/types';
import { SafeImage } from '@/components/ui/SafeImage';

interface DailyStoryDigestProps {
  stories: DailyStory[];
}

export function DailyStoryDigest({ stories }: DailyStoryDigestProps) {
  if (!stories || stories.length === 0) return null;
  const currentStory = stories[0];

  return (
    <div className="bg-gradient-to-br from-indigo-900 via-slate-900 to-blue-950 rounded-2xl p-4 text-white shadow-md space-y-3 border border-indigo-800/40">
      {/* Header */}
      <div className="flex items-center justify-between pb-2 border-b border-indigo-800/50">
        <div className="flex items-center gap-1.5">
          <Sparkles className="w-4 h-4 text-amber-400 animate-pulse" />
          <span className="text-xs font-bold uppercase tracking-wider text-indigo-200">
            Kabar Rumah Hari Ini (Daily Digest)
          </span>
        </div>
        <span className="text-[10px] px-2 py-0.5 rounded-full bg-indigo-800/80 text-indigo-200 font-mono flex items-center gap-1">
          <Calendar className="w-3 h-3" />
          {currentStory.date}
        </span>
      </div>

      {/* Hero Curated Photo */}
      <div className="relative h-44 w-full rounded-xl overflow-hidden shadow-inner bg-slate-800">
        <SafeImage
          src={currentStory.afterPhotoUrl}
          alt={currentStory.title}
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-transparent to-transparent" />
        <div className="absolute bottom-2.5 left-3 right-3">
          <span className="inline-block px-2 py-0.5 rounded bg-emerald-500 text-white font-bold text-[10px] shadow-sm mb-1">
            {currentStory.progressHighlight}
          </span>
          <h3 className="font-bold text-white text-sm drop-shadow-sm leading-tight">
            {currentStory.title}
          </h3>
        </div>
      </div>

      {/* Plain Language Narration (Bahasa Awam Tanpa Jargon Rumit) */}
      <div className="p-3 rounded-xl bg-white/5 border border-white/10 text-xs text-indigo-100 leading-relaxed">
        <p className="italic">"{currentStory.narration}"</p>
      </div>

      <div className="flex items-center justify-between text-[11px] text-indigo-300/80 pt-0.5">
        <span>Dikurasi oleh Tim Pengawas Proyek</span>
        <span className="text-amber-300 font-semibold text-[10px]">
          ✨ 100% Sesuai Rencana
        </span>
      </div>
    </div>
  );
}
