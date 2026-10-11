"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  IconBook,
  IconDownload,
  IconInfo,
  IconRepeat,
  IconSettings,
  IconTools,
} from "./icons";

const tabs = [
  { href: "/", label: "Download", icon: IconDownload, match: (p: string) => p === "/" },
  { href: "/tools", label: "Tools", icon: IconTools, match: (p: string) => p.startsWith("/tools") },
  { href: "/guides", label: "Guides", icon: IconBook, match: (p: string) => p.startsWith("/guides") },
  {
    href: "/remux",
    label: "remux",
    icon: IconRepeat,
    match: (p: string) => p.startsWith("/remux"),
    beta: true,
  },
];

const secondary = [
  {
    href: "/settings/appearance",
    label: "settings",
    icon: IconSettings,
    match: (p: string) => p.startsWith("/settings"),
  },
  {
    href: "/about/general",
    label: "about",
    icon: IconInfo,
    match: (p: string) => p.startsWith("/about"),
  },
];

export function NavTabs() {
  const pathname = usePathname() ?? "/";
  return (
    <nav className="main-nav" aria-label="Main navigation">
      {tabs.map((t) => (
        <Link
          key={t.href}
          href={t.href}
          className="nav-tab"
          aria-current={t.match(pathname) ? "page" : undefined}
        >
          <t.icon />
          <span className="nav-label">{t.label}</span>
          {t.beta ? <span className="beta-badge">β</span> : null}
        </Link>
      ))}
      <span className="nav-spacer" />
      {secondary.map((t) => (
        <Link
          key={t.href}
          href={t.href}
          className="nav-tab"
          data-secondary="true"
          aria-current={t.match(pathname) ? "page" : undefined}
        >
          <t.icon />
          <span className="nav-label">{t.label}</span>
        </Link>
      ))}
    </nav>
  );
}
