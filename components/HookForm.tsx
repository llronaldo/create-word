'use client';

import { useState, useCallback } from 'react';
import type { Platform, ContentType } from '@/lib/types';
import PlatformSelector from './PlatformSelector';
import ContentTypeSelector from './ContentTypeSelector';
import { MAX_TOPIC_LENGTH } from '@/lib/constants';
import { Sparkles } from 'lucide-react';

interface Props {
  onSubmit: (topic: string, platform: Platform, contentType: ContentType) => void;
  isLoading: boolean;
}

export default function HookForm({ onSubmit, isLoading }: Props) {
  const [topic, setTopic] = useState('');
  const [platform, setPlatform] = useState<Platform>('xiaohongshu');
  const [contentType, setContentType] = useState<ContentType>('video');

  const handleSubmit = useCallback(
    (e: React.FormEvent) => {
      e.preventDefault();
      const trimmed = topic.trim();
      if (!trimmed || trimmed.length > MAX_TOPIC_LENGTH || isLoading) return;
      onSubmit(trimmed, platform, contentType);
    },
    [topic, platform, contentType, isLoading, onSubmit]
  );

  const canSubmit = topic.trim().length > 0 && topic.trim().length <= MAX_TOPIC_LENGTH && !isLoading;

  return (
    <form onSubmit={handleSubmit} className="glass-card p-6 space-y-5">
      {/* Topic Input */}
      <div className="space-y-2">
        <label className="text-xs font-medium text-gray-500 uppercase tracking-wider">
          输入主题
        </label>
        <input
          type="text"
          value={topic}
          onChange={(e) => setTopic(e.target.value)}
          placeholder="例如：减肥怎么坚持、学英语的方法、AI 工具推荐..."
          maxLength={MAX_TOPIC_LENGTH}
          className="glass-input w-full px-4 py-3 text-sm text-gray-100 placeholder:text-gray-600"
        />
        <div className="flex justify-end">
          <span className={`text-xs ${topic.length > MAX_TOPIC_LENGTH ? 'text-red-400' : 'text-gray-600'}`}>
            {topic.length}/{MAX_TOPIC_LENGTH}
          </span>
        </div>
      </div>

      {/* Platform Selector */}
      <PlatformSelector value={platform} onChange={setPlatform} />

      {/* Content Type Selector */}
      <ContentTypeSelector value={contentType} onChange={setContentType} />

      {/* Submit Button */}
      <button
        type="submit"
        disabled={!canSubmit}
        className={`
          w-full flex items-center justify-center gap-2 py-3 px-6 rounded-xl text-sm font-semibold
          transition-all duration-300
          ${canSubmit
            ? 'bg-gradient-to-r from-accent to-cyan-500 text-white hover:from-accent-glow hover:to-cyan-400 accent-glow'
            : 'bg-white/[0.04] text-gray-600 cursor-not-allowed'
          }
        `}
      >
        <Sparkles className={`w-4 h-4 ${isLoading ? 'animate-pulse' : ''}`} />
        {isLoading ? '生成中...' : '⚡ 生成 10 个 Hook'}
      </button>
    </form>
  );
}
