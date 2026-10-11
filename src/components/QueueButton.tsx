"use client";

import { useEffect, useRef, useState } from "react";
import { queueRemove, useQueue } from "@/lib/queue";
import { IconArrowDown } from "./icons";

export function QueueButton() {
  const items = useQueue();
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const active = items.filter((i) => i.status === "preparing" || i.status === "downloading");
  const measurable = active.filter((i) => typeof i.progress === "number");
  const overall =
    measurable.length > 0
      ? measurable.reduce((sum, i) => sum + (i.progress ?? 0), 0) / measurable.length
      : active.length > 0
        ? 0.25
        : 0;
  const C = 2 * Math.PI * 25;

  return (
    <div className="queue-root container" ref={rootRef}>
      <button
        type="button"
        className="queue-button"
        aria-label="processing queue"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
      >
        <svg className="queue-ring" viewBox="0 0 56 56" aria-hidden="true">
          <circle className="track" cx="28" cy="28" r="25" />
          {active.length > 0 ? (
            <circle
              className="bar"
              cx="28"
              cy="28"
              r="25"
              strokeDasharray={C}
              strokeDashoffset={C * (1 - overall)}
            />
          ) : null}
        </svg>
        <IconArrowDown />
      </button>
      {open ? (
        <div className="popover queue-panel" role="dialog" aria-label="Processing queue">
          {items.length === 0 ? (
            <div className="queue-empty">
              <img src="/mascot/think.svg" alt="" width={56} height={56} />
              <span>queue is empty. paste a link to start a download.</span>
            </div>
          ) : (
            <ul className="queue-list">
              {items.map((item) => (
                <li className="queue-item" key={item.id}>
                  <span className="q-name" title={item.filename}>
                    {item.filename}
                  </span>
                  <span className="q-status">
                    <span>{item.status === "failed" ? (item.error ?? "failed") : item.status}</span>
                    <span className="q-actions">
                      {item.status === "failed" && item.retry ? (
                        <button type="button" onClick={item.retry}>
                          retry
                        </button>
                      ) : null}
                      <button type="button" onClick={() => queueRemove(item.id)}>
                        remove
                      </button>
                    </span>
                  </span>
                  {item.status === "preparing" || item.status === "downloading" ? (
                    <div
                      className="progress-bar"
                      data-indeterminate={typeof item.progress !== "number"}
                      role="progressbar"
                      aria-valuemin={0}
                      aria-valuemax={100}
                      aria-valuenow={
                        typeof item.progress === "number"
                          ? Math.round(item.progress * 100)
                          : undefined
                      }
                    >
                      <span style={{ width: `${(item.progress ?? 0.4) * 100}%` }} />
                    </div>
                  ) : null}
                </li>
              ))}
            </ul>
          )}
        </div>
      ) : null}
    </div>
  );
}
