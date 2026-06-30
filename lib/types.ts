export type Platform = 'xiaohongshu' | 'douyin' | 'bilibili' | 'youtube' | 'x';

export type ContentType = 'video' | 'image_text' | 'product_ad' | 'tutorial' | 'opinion';

export type StyleTag =
  | '好奇缺口'
  | '痛点共鸣'
  | '反常识反转'
  | '数字冲击'
  | '故事钩子'
  | '直球提问'
  | '结论前置'
  | '冲突对比'
  | '速成承诺'
  | '圈层暗语';

export interface HookItem {
  id: string;
  text: string;
  style: StyleTag;
  score: number;
  reason: string;
  platform: Platform;
  contentType: ContentType;
}

export interface HistoryEntry {
  id: string;
  topic: string;
  platform: Platform;
  contentType: ContentType;
  hooks: HookItem[];
  createdAt: number;
  favorites: string[];
}

export interface GenerateRequest {
  topic: string;
  platform: Platform;
  contentType: ContentType;
}

export interface GenerateSuccess {
  hooks: HookItem[];
  generatedAt: number;
}

export interface GenerateError {
  error: string;
  code: 'MISSING_KEY' | 'API_ERROR' | 'INVALID_RESPONSE' | 'RATE_LIMIT';
}
