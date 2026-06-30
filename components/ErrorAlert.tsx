'use client';

import { AlertTriangle, RefreshCw } from 'lucide-react';

interface Props {
  message: string;
  code?: string;
  onRetry?: () => void;
}

export default function ErrorAlert({ message, code, onRetry }: Props) {
  const isMissingKey = code === 'MISSING_KEY';

  return (
    <div className={`
      glass-card p-5 border
      ${isMissingKey ? 'border-amber-500/30' : 'border-red-500/30'}
    `}>
      <div className="flex items-start gap-3">
        <AlertTriangle className={`w-5 h-5 mt-0.5 shrink-0 ${isMissingKey ? 'text-amber-400' : 'text-red-400'}`} />
        <div className="flex-1 space-y-3">
          <div>
            <p className={`text-sm font-medium ${isMissingKey ? 'text-amber-200' : 'text-red-200'}`}>
              {isMissingKey ? '未配置 API Key' : '生成失败'}
            </p>
            <p className="text-sm text-gray-400 mt-1 whitespace-pre-line leading-relaxed">
              {message}
            </p>
          </div>
          {isMissingKey && (
            <a
              href="https://platform.deepseek.com/api_keys"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center text-xs text-accent-glow hover:underline"
            >
              前往 DeepSeek 控制台获取 Key →
            </a>
          )}
          {onRetry && !isMissingKey && (
            <button
              onClick={onRetry}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium
                         bg-white/[0.06] text-gray-300 hover:bg-white/[0.10] transition-colors"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              重试
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
