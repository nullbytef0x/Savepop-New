import { GUIDES } from "@/lib/guides";
import { NOT_AFFILIATED, PERMISSION_LINE, SITE_DESCRIPTION, SITE_NAME, abs } from "@/lib/site";
import { AUDIO_INDEX_ORDER, toolsBySlugs, VIDEO_INDEX_ORDER } from "@/lib/tools";

export const dynamic = "force-static";

/**
 * /llms.txt (llmstxt.org): a plain-Markdown map of the site for AI assistants
 * and answer engines. Built from the same data as the pages and sitemap, so it
 * never drifts from what is published.
 */
export function GET() {
  const line = (title: string, path: string, note: string) =>
    `- [${title}](${abs(path)}): ${note}`;

  const videoTools = toolsBySlugs(VIDEO_INDEX_ORDER);
  const audioTools = toolsBySlugs(AUDIO_INDEX_ORDER.filter((s) => !VIDEO_INDEX_ORDER.includes(s)));

  const body = [
    `# ${SITE_NAME}`,
    "",
    `> ${SITE_DESCRIPTION} Free to use, with no ads and no account. Supports 21 sources, including YouTube, Facebook, Instagram, TikTok, X, Reddit, Pinterest, Vimeo and SoundCloud.`,
    "",
    "Key facts:",
    "",
    "- Works in any modern browser on phones, tablets and computers; no app or extension to install.",
    "- Output: MP4 or WebM video, MP3 or OGG audio, or a muted copy of the video.",
    "- Download quality matches what the source publishes; SavePop never upscales.",
    "- Only public media: no private accounts, paywalled content or DRM bypass.",
    `- ${PERMISSION_LINE}`,
    `- ${NOT_AFFILIATED}`,
    "",
    "## Video downloaders",
    "",
    ...videoTools.map((t) => line(t.name, `/tools/${t.slug}`, t.description)),
    "",
    "## Audio downloaders",
    "",
    ...audioTools.map((t) => line(t.name, `/tools/${t.slug}`, t.description)),
    "",
    "## Guides",
    "",
    ...GUIDES.map((g) => line(g.h1, `/guides/${g.slug}`, g.description)),
    "",
    "## Optional",
    "",
    line("Local remux tool", "/remux", "Change a file's container in the browser without uploading or re-encoding it."),
    line("About SavePop", "/about/general", "How downloads are processed and which formats are supported."),
    line("Privacy", "/about/privacy", "What SavePop stores and what it does not."),
    line("Terms and responsible downloading", "/about/terms", "Copyright, permissions and prohibited use."),
    "",
  ].join("\n");

  return new Response(body, {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}
