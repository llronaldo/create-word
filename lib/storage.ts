import type { HistoryEntry } from './types';
import { STORAGE_KEY, MAX_HISTORY_ENTRIES } from './constants';

export function loadHistory(): HistoryEntry[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    // Validate shape: filter out malformed entries
    return (parsed as HistoryEntry[]).filter(
      (entry) =>
        entry &&
        typeof entry === 'object' &&
        Array.isArray(entry.hooks) &&
        Array.isArray(entry.favorites)
    );
  } catch {
    return [];
  }
}

function saveHistory(entries: HistoryEntry[]): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
  } catch {
    // Storage full or privacy mode — silently fail, app still works
  }
}

export function saveEntry(entry: HistoryEntry): void {
  const history = loadHistory();
  history.unshift(entry);
  if (history.length > MAX_HISTORY_ENTRIES) {
    history.length = MAX_HISTORY_ENTRIES;
  }
  saveHistory(history);
}

export function toggleFavorite(historyId: string, hookId: string): HistoryEntry[] {
  const history = loadHistory();
  const entry = history.find((e) => e.id === historyId);
  if (!entry) return history;

  const idx = entry.favorites.indexOf(hookId);
  if (idx >= 0) {
    entry.favorites.splice(idx, 1);
  } else {
    entry.favorites.push(hookId);
  }

  saveHistory(history);
  return history;
}

export function getFavorites(): HistoryEntry[] {
  const history = loadHistory();
  return history
    .map((entry) => ({
      ...entry,
      hooks: entry.hooks.filter((h) => entry.favorites.includes(h.id)),
    }))
    .filter((entry) => entry.hooks.length > 0);
}

export function generateId(): string {
  return crypto.randomUUID();
}
