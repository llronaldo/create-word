'use client';

import type { ContentType } from '@/lib/types';
import { CONTENT_TYPE_OPTIONS } from '@/lib/constants';

interface Props {
  value: ContentType;
  onChange: (contentType: ContentType) => void;
}

export default function ContentTypeSelector({ value, onChange }: Props) {
  return (
    <div className="space-y-2">
      <label className="text-xs font-medium text-gray-500 uppercase tracking-wider">
        内容类型
      </label>
      <div className="flex flex-wrap gap-2">
        {CONTENT_TYPE_OPTIONS.map((opt) => {
          const isActive = value === opt.value;
          return (
            <button
              key={opt.value}
              type="button"
              onClick={() => onChange(opt.value)}
              className={`
                inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-sm font-medium
                transition-all duration-200
                ${isActive
                  ? 'bg-accent/20 text-accent-glow border border-accent/40 accent-glow'
                  : 'glass-card text-gray-400 hover:text-gray-200 hover:border-white/15'
                }
              `}
            >
              <span>{opt.emoji}</span>
              <span>{opt.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
