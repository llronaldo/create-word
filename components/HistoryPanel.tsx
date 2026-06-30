'use client';

import { useState, useEffect, useMemo } from 'react';
import type { HistoryEntry } from '@/lib/types';
import { loadHistory, getFavorites } from '@/lib/storage';
import { PLATFORM_LABELS, CONTENT_TYPE_LABELS } from '@/lib/constants';
import HookCard from './HookCard';
import EmptyState from './EmptyState';
import { Clock } from 'lucide-react';

interface Props {
  onCopy: (text: string) => void;
  onToggleFavorite: (historyId: string, hookId: string) => void;
  refreshKey: number;
}

type Filter = 'all' | 'favorites';

export default function HistoryPanel({ onCopy, onToggleFavorite, refreshKey }: Props) {
  const [filter, setFilter] = useState<Filter>('all');
  const [history, setHistory] = useState<HistoryEntry[]>([]);

  useEffect(() => {
    if (filter === 'all') {
      setHistory(loadHistory());
    } else {
      setHistory(getFavorites());
    }
  }, [filter, refreshKey]);

  const grouped = useMemo(() => {
    return history.map((entry) => ({
      ...entry,
      displayHooks:
        filter === 'favorites'
          ? entry.hooks.filter((h) => entry.favorites.includes(h.id))
          : entry.hooks,
    }));
  }, [history, filter]);

  if (grouped.length === 0) {
    return (
      <div className="mt-8">
        <div className="flex items-center gap-3 mb-4">
          <Clock className="w-4 h-4 text-gray-500" />
          <h2 className="text-sm font-medium text-gray-400 uppercase tracking-wider">历史记录</h2>
        </div>
        <EmptyState
          message={
            filter === 'all'
              ? '还没有生成记录，试试生成你的第一批 hook 吧'
              : '还没有收藏任何 hook，点击卡片上的 ⭐ 收藏你喜欢的'
          }
        />
      </div>
    );
  }

  return (
    <div className="mt-8 space-y-4">
      {/* Header + Filter */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Clock className="w-4 h-4 text-gray-500" />
          <h2 className="text-sm font-medium text-gray-400 uppercase tracking-wider">历史记录</h2>
        </div>
        <div className="flex gap-1 glass-card p-1 rounded-lg">
          <button
            onClick={() => setFilter('all')}
            className={`px-3 py-1 rounded-md text-xs font-medium transition-all ${
              filter === 'all'
                ? 'bg-white/[0.08] text-gray-200'
                : 'text-gray-500 hover:text-gray-300'
            }`}
          >
            全部
          </button>
          <button
            onClick={() => setFilter('favorites')}
            className={`px-3 py-1 rounded-md text-xs font-medium transition-all ${
              filter === 'favorites'
                ? 'bg-white/[0.08] text-gray-200'
                : 'text-gray-500 hover:text-gray-300'
            }`}
          >
            已收藏
          </button>
        </div>
      </div>

      {/* History Entries */}
      {grouped.map((entry) => (
        <div key={entry.id} className="space-y-3">
          <div className="flex items-center gap-2 text-xs text-gray-600">
            <span className="font-medium text-gray-500">{entry.topic}</span>
            <span>·</span>
            <span>{PLATFORM_LABELS[entry.platform]}</span>
            <span>·</span>
            <span>{CONTENT_TYPE_LABELS[entry.contentType]}</span>
            <span>·</span>
            <span>{new Date(entry.createdAt).toLocaleDateString('zh-CN')}</span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {entry.displayHooks.map((hook) => (
              <HookCard
                key={hook.id}
                hook={hook}
                isFavorite={entry.favorites.includes(hook.id)}
                onCopy={() => {
                  navigator.clipboard.writeText(hook.text).catch(() => {});
                  onCopy(hook.text);
                }}
                onToggleFavorite={() => onToggleFavorite(entry.id, hook.id)}
              />
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
