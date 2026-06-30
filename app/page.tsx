'use client';

import { useState, useCallback, useRef } from 'react';
import { Toaster, toast } from 'react-hot-toast';
import type { HookItem, Platform, ContentType, HistoryEntry } from '@/lib/types';
import { saveEntry, toggleFavorite, generateId } from '@/lib/storage';
import { DEBOUNCE_MS } from '@/lib/constants';
import HookForm from '@/components/HookForm';
import HookGrid from '@/components/HookGrid';
import HistoryPanel from '@/components/HistoryPanel';
import ErrorAlert from '@/components/ErrorAlert';

export default function Home() {
  const [hooks, setHooks] = useState<HookItem[] | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<{ message: string; code?: string } | null>(null);
  const [favorites, setFavorites] = useState<string[]>([]);
  const [currentHistoryId, setCurrentHistoryId] = useState<string | null>(null);
  const [historyRefreshKey, setHistoryRefreshKey] = useState(0);
  const [currentTopic, setCurrentTopic] = useState('');
  const [currentPlatform, setCurrentPlatform] = useState<Platform>('xiaohongshu');
  const [currentContentType, setCurrentContentType] = useState<ContentType>('video');
  const lastSubmitRef = useRef(0);

  // Empty deps are correct: generateHooks reads no state directly — all inputs come from
  // params, and it only calls setState setters (setIsLoading, setError, setHooks, etc.).
  // React guarantees setter identity is stable, so this never goes stale.
  const generateHooks = useCallback(
    async (topic: string, platform: Platform, contentType: ContentType, excludeTexts?: string[]) => {
      // Debounce check
      const now = Date.now();
      if (now - lastSubmitRef.current < DEBOUNCE_MS) return;
      lastSubmitRef.current = now;

      setIsLoading(true);
      setError(null);
      setHooks(null);

      try {
        const res = await fetch('/api/generate', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ topic, platform, contentType, excludeTexts }),
        });

        const data = await res.json();

        if (!res.ok) {
          setError({ message: data.error || '未知错误', code: data.code });
          return;
        }

        const generatedHooks: HookItem[] = data.hooks;
        setHooks(generatedHooks);
        setFavorites([]);

        // Save to history
        const historyId = generateId();
        setCurrentHistoryId(historyId);
        const entry: HistoryEntry = {
          id: historyId,
          topic,
          platform,
          contentType,
          hooks: generatedHooks,
          createdAt: Date.now(),
          favorites: [],
        };
        saveEntry(entry);
        setHistoryRefreshKey((k) => k + 1);
      } catch {
        setError({ message: '网络连接失败，请检查网络后重试', code: 'API_ERROR' });
      } finally {
        setIsLoading(false);
      }
    },
    []
  );

  const handleSubmit = useCallback(
    (topic: string, platform: Platform, contentType: ContentType) => {
      setCurrentTopic(topic);
      setCurrentPlatform(platform);
      setCurrentContentType(contentType);
      generateHooks(topic, platform, contentType);
    },
    [generateHooks]
  );

  const handleRefresh = useCallback(() => {
    if (hooks) {
      const existingTexts = hooks.map((h) => h.text);
      generateHooks(currentTopic, currentPlatform, currentContentType, existingTexts);
    }
  }, [hooks, currentTopic, currentPlatform, currentContentType, generateHooks]);

  const handleCopy = useCallback((text: string) => {
    navigator.clipboard.writeText(text).then(
      () => toast.success('已复制到剪贴板', { style: { background: '#1a1a1a', color: '#e5e7eb', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '12px', fontSize: '13px' } }),
      () => toast.error('复制失败')
    );
  }, []);

  const handleToggleFavorite = useCallback(
    (hookId: string) => {
      if (!currentHistoryId) return;

      // Update localStorage
      toggleFavorite(currentHistoryId, hookId);

      // Update local state
      setFavorites((prev) =>
        prev.includes(hookId) ? prev.filter((id) => id !== hookId) : [...prev, hookId]
      );
      setHistoryRefreshKey((k) => k + 1);
    },
    [currentHistoryId]
  );

  const handleHistoryToggleFavorite = useCallback(
    (historyId: string, hookId: string) => {
      toggleFavorite(historyId, hookId);
      setHistoryRefreshKey((k) => k + 1);

      // Also update current view if it matches
      if (historyId === currentHistoryId) {
        setFavorites((prev) =>
          prev.includes(hookId) ? prev.filter((id) => id !== hookId) : [...prev, hookId]
        );
      }
    },
    [currentHistoryId]
  );

  return (
    <main className="max-w-4xl mx-auto px-4 py-8 md:py-16">
      <Toaster position="top-center" />

      {/* Header */}
      <header className="text-center mb-8 md:mb-12">
        <h1 className="text-3xl md:text-4xl font-bold tracking-tight">
          <span className="gradient-text">AI Hook Lab</span>
        </h1>
        <p className="mt-3 text-sm text-gray-500 max-w-md mx-auto leading-relaxed">
          输入主题，选择平台和内容类型，AI 一次生成 10 种不同心理学机制的爆款开头
        </p>
      </header>

      {/* Form */}
      <HookForm onSubmit={handleSubmit} isLoading={isLoading} />

      {/* Error */}
      {error && (
        <div className="mt-6">
          <ErrorAlert
            message={error.message}
            code={error.code}
            onRetry={
              error.code !== 'MISSING_KEY'
                ? () => generateHooks(currentTopic, currentPlatform, currentContentType)
                : undefined
            }
          />
        </div>
      )}

      {/* Results or Loading */}
      {(hooks || isLoading) && !error && (
        <div className="mt-8">
          <HookGrid
            hooks={hooks}
            isLoading={isLoading}
            favorites={favorites}
            onCopy={handleCopy}
            onToggleFavorite={handleToggleFavorite}
            onRefresh={handleRefresh}
          />
        </div>
      )}

      {/* History */}
      <HistoryPanel
        onCopy={handleCopy}
        onToggleFavorite={handleHistoryToggleFavorite}
        refreshKey={historyRefreshKey}
      />
    </main>
  );
}
