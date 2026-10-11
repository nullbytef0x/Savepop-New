import type { Metadata } from "next";
import { Breadcrumbs, type Crumb } from "@/components/Breadcrumbs";
import { QueueButton } from "@/components/QueueButton";
import { RemuxTool } from "@/components/RemuxTool";
import { buildMetadata } from "@/lib/meta";

export const dynamic = "force-static";

export const metadata: Metadata = buildMetadata({
  title: "Video Remux Tool – Change Containers Locally | SavePop",
  description:
    "Remux a video or audio file locally in your browser. Change its container for better compatibility without uploading the file or re-encoding the media.",
  path: "/remux",
});

const crumbs: Crumb[] = [{ name: "Home", path: "/" }, { name: "Remux" }];

export default function RemuxPage() {
  return (
    <>
      <Breadcrumbs crumbs={crumbs} selfPath="/remux" withJsonLd />
      <QueueButton />
      <section className="hero container">
        <span className="eyebrow">Private, on-device tool</span>
        <h1>Remux video and audio locally</h1>
        <p className="intro">
          Change a compatible media container without uploading the file or re-encoding its
          streams.
        </p>
        <RemuxTool />
      </section>

      <section className="section container">
        <div className="note-grid">
          <div className="note-card">
            <h2>what does remux do?</h2>
            <p>
              remux fixes any issues with the file container, such as missing time info. it helps
              increase compatibility with old software, such as vegas pro and windows media
              player.
            </p>
          </div>
          <div className="note-card">
            <h2>how does it work?</h2>
            <p>
              remuxing takes existing codec data and copies it over to a new media container.
              it&apos;s lossless; media data doesn&apos;t get re-encoded.
            </p>
          </div>
          <div className="note-card">
            <h2>on-device processing</h2>
            <p>
              SavePop remuxes files locally. files never leave your device, so processing is
              nearly instant.
            </p>
          </div>
        </div>
      </section>
    </>
  );
}
