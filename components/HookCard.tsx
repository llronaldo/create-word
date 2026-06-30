'use client';

import type { HookItem } from '@/lib/types';
import { Copy, Star } from 'lucide-react';
import { useState, useCallback } from 'react';

interface Props {
  hook: HookItem;
  isFavorite: boolean;
  onCopy: () => void;
  onToggleFavorite: () => void;
}

export default function HookCard({ hook, isFavorite, onCopy, onToggleFavorite }: Props) {
  const [copied, setCopied] = useState(false);

  const handleCopy = useCallback(() => {
    onCopy();
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  }, [onCopy]);

  const scoreColor =
    hook.score >= 8 ? 'text-emerald-400' :
    hook.score >= 6 ? 'text-yellow-400' :
    'text-gray-500';

  return (
    <div className="glass-card p-5 flex flex-col gap-3 hover:border-white/10 transition-colors group">
      {/* Style Tag + Score */}
      <div className="flex items-center justify-between">
        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-accent/15 text-accent-glow border border-accent/25">
          {hook.style}
        </span>
        <span className={`text-xs font-bold tabular-nums ${scoreColor}`}>
          ⭐ {hook.score}/10
        </span>
      </div>

      {/* Hook Text */}
      <p className="text-sm leading-relaxed text-gray-200 flex-1">
        {hook.text}
      </p>

      {/* Reason */}
      <p className="text-xs text-gray-500 leading-relaxed italic border-l-2 border-white/10 pl-3">
        {hook.reason}
      </p>

      {/* Actions */}
      <div className="flex items-center gap-2 pt-1">
        <button
          onClick={handleCopy}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium
                     bg-white/[0.04] text-gray-400 hover:text-gray-200 hover:bg-white/[0.08]
                     transition-all duration-200"
        >
          <Copy className="w-3.5 h-3.5" />
          {copied ? '已复制' : '复制'}
        </button>
        <button
          onClick={onToggleFavorite}
          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium
                     transition-all duration-200
                     ${isFavorite
                       ? 'bg-yellow-500/15 text-yellow-400 border border-yellow-500/30'
                       : 'bg-white/[0.04] text-gray-400 hover:text-gray-200 hover:bg-white/[0.08]'
                     }`}
        >
          <Star className={`w-3.5 h-3.5 ${isFavorite ? 'fill-yellow-400' : ''}`} />
          {isFavorite ? '已收藏' : '收藏'}
        </button>
      </div>
    </div>
  );
}
