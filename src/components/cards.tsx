import Link from "next/link";
import type { Tool } from "@/lib/types";
import type { Guide } from "@/lib/guides";
import { IconDownload, IconMusic, IconPlaylist } from "./icons";

export function ToolIcon({ icon, size = 40 }: { icon: string; size?: number }) {
  if (icon === "savepop") {
    return <IconDownload className="tool-icon" width={size} height={size} style={{ color: "var(--color-eager-green)" }} />;
  }
  if (icon === "playlist") {
    return <IconPlaylist className="tool-icon" width={size} height={size} style={{ color: "var(--color-eager-green)" }} />;
  }
  if (icon === "music") {
    return <IconMusic className="tool-icon" width={size} height={size} style={{ color: "var(--color-eager-green)" }} />;
  }
  return (
    <img
      className="tool-icon"
      src={`/icons/services/${icon}.svg`}
      alt=""
      width={size}
      height={size}
      loading="lazy"
    />
  );
}

export function ToolCard({
  tool,
  line,
  formats,
}: {
  tool: Tool;
  /** Override the one-line description (category pages show the full meta description). */
  line?: string;
  formats?: string;
}) {
  return (
    <Link href={`/tools/${tool.slug}`} className="tool-card">
      <ToolIcon icon={tool.icon} />
      <h3>{tool.cardName}</h3>
      <p className="tool-line">{line ?? tool.cardLine}</p>
      <p className="tool-formats">{formats ?? tool.cardFormats}</p>
    </Link>
  );
}

export function GuideCard({ guide, num }: { guide: Guide; num?: number }) {
  return (
    <Link href={`/guides/${guide.slug}`} className="guide-card">
      {num ? <span className="guide-num">{String(num).padStart(2, "0")} · {guide.cardLabel}</span> : <span className="guide-num">{guide.cardLabel}</span>}
      <h3>{guide.h1}</h3>
      <p>{guide.description}</p>
      <span className="read-time">{guide.readingTime}</span>
    </Link>
  );
}
