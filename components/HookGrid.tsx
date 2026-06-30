'use client';

import type { HookItem } from '@/lib/types';
import HookCard from './HookCard';
import { RefreshCw } from 'lucide-react';

interface Props {
  hooks: HookItem[] | null;
  isLoading: boolean;
  favorites: string[];
  onCopy: (text: string) => void;
  onToggleFavorite: (hookId: string) => void;
  onRefresh: () => void;
}

function SkeletonCard() {
  return (
    <div className="glass-card p-5 flex flex-col gap-3 animate-pulse">
      <div className="flex justify-between">
        <div className="h-5 w-20 bg-white/[0.06] rounded-full" />
        <div className="h-5 w-12 bg-white/[0.06] rounded" />
      </div>
      <div className="space-y-2">
        <div className="h-4 bg-white/[0.06] rounded w-full" />
        <div className="h-4 bg-white/[0.06] rounded w-3/4" />
      </div>
      <div className="h-4 bg-white/[0.06] rounded w-2/3" />
      <div className="flex gap-2 pt-1">
        <div className="h-8 w-16 bg-white/[0.06] rounded-lg" />
        <div className="h-8 w-16 bg-white/[0.06] rounded-lg" />
      </div>
    </div>
  );
}

export default function HookGrid({ hooks, isLoading, favorites, onCopy, onToggleFavorite, onRefresh }: Props) {
  // Loading state
  if (isLoading) {
    return (
      <div className="space-y-4">
        <div className="text-center">
          <p className="text-sm text-gray-500 animate-pulse">
            正在分析主题，匹配最佳风格，生成 10 种爆款 hook...
          </p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {Array.from({ length: 3 }).map((_, i) => (
            <SkeletonCard key={i} />
          ))}
        </div>
      </div>
    );
  }

  // Empty
  if (!hooks || hooks.length === 0) return null;

  // Results
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {hooks.map((hook) => (
          <HookCard
            key={hook.id}
            hook={hook}
            isFavorite={favorites.includes(hook.id)}
            onCopy={() => {
              navigator.clipboard.writeText(hook.text).catch(() => {});
              onCopy(hook.text);
            }}
            onToggleFavorite={() => onToggleFavorite(hook.id)}
          />
        ))}
      </div>

      <div className="flex justify-center">
        <button
          onClick={onRefresh}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium
                     glass-card text-gray-400 hover:text-gray-200 hover:border-white/15
                     transition-all duration-200"
        >
          <RefreshCw className="w-4 h-4" />
          换一批
        </button>
      </div>
    </div>
  );
}
