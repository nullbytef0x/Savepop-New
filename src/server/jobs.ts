import { randomBytes } from "node:crypto";
import { mkdir, rm } from "node:fs/promises";
import path from "node:path";
import { JOBS_DIR, JOB_TTL_MS } from "./env";

export interface JobFile {
  token: string;
  dir: string;
  path: string;
  filename: string;
  size: number;
  mime: string;
  createdAt: number;
}

interface Store {
  files: Map<string, JobFile>;
  sweeper?: ReturnType<typeof setInterval>;
}

// Survive dev HMR / route-module duplication inside one server process.
const store: Store = ((globalThis as Record<string, unknown>).__savepopJobs ??= {
  files: new Map<string, JobFile>(),
}) as Store;

function ensureSweeper() {
  if (store.sweeper) return;
  store.sweeper = setInterval(() => {
    const now = Date.now();
    const expiredDirs = new Set<string>();
    for (const [token, f] of store.files) {
      if (now - f.createdAt > JOB_TTL_MS) {
        store.files.delete(token);
        expiredDirs.add(f.dir);
      }
    }
    for (const dir of expiredDirs) {
      // A dir may back several tokens (media + subtitle); only remove when
      // no live token references it.
      const stillUsed = [...store.files.values()].some((f) => f.dir === dir);
      if (!stillUsed) void rm(dir, { recursive: true, force: true });
    }
  }, 60_000);
  store.sweeper.unref?.();
}

export async function newJobDir(): Promise<string> {
  const dir = path.join(JOBS_DIR, randomBytes(8).toString("hex"));
  await mkdir(dir, { recursive: true });
  return dir;
}

export function registerFile(file: Omit<JobFile, "token" | "createdAt">): JobFile {
  ensureSweeper();
  const token = randomBytes(16).toString("hex");
  const job: JobFile = { ...file, token, createdAt: Date.now() };
  store.files.set(token, job);
  return job;
}

export function getFile(token: string): JobFile | undefined {
  if (!/^[a-f0-9]{32}$/.test(token)) return undefined;
  return store.files.get(token);
}

export async function discardDir(dir: string) {
  await rm(dir, { recursive: true, force: true });
}
