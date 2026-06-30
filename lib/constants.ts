import type { Platform, ContentType } from './types';

export const PLATFORM_OPTIONS: { value: Platform; label: string; emoji: string }[] = [
  { value: 'xiaohongshu', label: '小红书', emoji: '📕' },
  { value: 'douyin', label: '抖音', emoji: '🎵' },
  { value: 'bilibili', label: 'B站', emoji: '📺' },
  { value: 'youtube', label: 'YouTube', emoji: '▶️' },
  { value: 'x', label: 'X', emoji: '🐦' },
];

export const CONTENT_TYPE_OPTIONS: { value: ContentType; label: string; emoji: string }[] = [
  { value: 'video', label: '视频', emoji: '🎬' },
  { value: 'image_text', label: '图文', emoji: '📸' },
  { value: 'product_ad', label: '产品广告', emoji: '💎' },
  { value: 'tutorial', label: '教程', emoji: '📚' },
  { value: 'opinion', label: '观点帖', emoji: '💬' },
];

export const PLATFORM_LABELS: Record<Platform, string> = {
  xiaohongshu: '小红书',
  douyin: '抖音',
  bilibili: 'B站',
  youtube: 'YouTube',
  x: 'X',
};

export const CONTENT_TYPE_LABELS: Record<ContentType, string> = {
  video: '视频',
  image_text: '图文',
  product_ad: '产品广告',
  tutorial: '教程',
  opinion: '观点帖',
};

export const MAX_TOPIC_LENGTH = 100;
export const MAX_HISTORY_ENTRIES = 50;
export const STORAGE_KEY = 'ai-hook-lab-history';
export const DEBOUNCE_MS = 3000;
