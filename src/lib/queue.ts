"use client";

import { useSyncExternalStore } from "react";

export type QueueStatus = "waiting" | "preparing" | "downloading" | "completed" | "failed";

export interface QueueItem {
  id: string;
  filename: string;
  status: QueueStatus;
  /** 0..1 when measurable; undefined = indeterminate. */
  progress?: number;
  error?: string;
  retry?: () => void;
}

let items: QueueItem[] = [];
const listeners = new Set<() => void>();

function emit() {
  items = [...items];
  listeners.forEach((l) => l());
}

export function queueAdd(item: Omit<QueueItem, "id">): string {
  const id = Math.random().toString(36).slice(2, 10);
  items.push({ ...item, id });
  emit();
  return id;
}

export function queueUpdate(id: string, patch: Partial<QueueItem>) {
  const it = items.find((i) => i.id === id);
  if (!it) return;
  Object.assign(it, patch);
  emit();
}

export function queueRemove(id: string) {
  items = items.filter((i) => i.id !== id);
  emit();
}

function subscribe(cb: () => void) {
  listeners.add(cb);
  return () => listeners.delete(cb);
}

const EMPTY: QueueItem[] = [];

export function useQueue(): QueueItem[] {
  return useSyncExternalStore(
    subscribe,
    () => items,
    () => EMPTY,
  );
}
