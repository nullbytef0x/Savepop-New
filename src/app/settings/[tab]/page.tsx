import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SettingsPanel } from "@/components/SettingsPanels";

export const dynamic = "force-static";
export const dynamicParams = false;

const TABS = [
  ["appearance", "appearance"],
  ["accessibility", "accessibility"],
  ["video", "video"],
  ["audio", "audio"],
  ["metadata", "metadata"],
  ["local-processing", "local processing"],
  ["instances", "instances"],
  ["privacy", "privacy"],
  ["advanced", "advanced"],
] as const;

export function generateStaticParams() {
  return TABS.map(([tab]) => ({ tab }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ tab: string }>;
}): Promise<Metadata> {
  const { tab } = await params;
  const entry = TABS.find(([t]) => t === tab);
  if (!entry) return {};
  return {
    title: `Settings – ${entry[1]} | SavePop`,
    robots: { index: false, follow: false },
  };
}

export default async function SettingsPage({ params }: { params: Promise<{ tab: string }> }) {
  const { tab } = await params;
  const entry = TABS.find(([t]) => t === tab);
  if (!entry) notFound();

  return (
    <div className="container app-page" style={{ maxWidth: 820, paddingTop: 24 }}>
      <h1>settings</h1>
      <nav className="sub-nav" aria-label="Settings sections">
        {TABS.map(([slug, label]) => (
          <Link
            key={slug}
            href={`/settings/${slug}`}
            className="btn"
            aria-current={slug === tab ? "page" : undefined}
          >
            {label}
          </Link>
        ))}
      </nav>
      <SettingsPanel tab={tab} />
    </div>
  );
}
