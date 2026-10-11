export interface GuideSection {
  h2: string;
  paragraphs: string[];
  bullets?: string[];
}

export interface Guide {
  slug: string;
  /** Numbered card label on /guides ("Facebook download guide", …). */
  cardLabel: string;
  /** H1 / card title. */
  h1: string;
  title: string;
  description: string;
  readingTime: string;
  sections: GuideSection[];
  /** Related tool slugs ("Put the guide into practice"). */
  relatedTools: string[];
  /** ISO date used for Article JSON-LD + sitemap lastmod. */
  dateModified: string;
}

export const GUIDES: Guide[] = [
  {
    slug: "how-to-download-facebook-videos",
    cardLabel: "Facebook download guide",
    h1: "How to download a public Facebook video",
    title: "How to Download Facebook Videos Safely | SavePop Guide",
    description:
      "Learn how to copy the correct Facebook video or Reel URL, confirm it is public, choose an output and troubleshoot links that cannot be processed.",
    readingTime: "4 minute read",
    dateModified: "2026-08-26",
    sections: [
      {
        h2: "1. Confirm the video is public",
        paragraphs: [
          "Open the video in a private browsing window where you are not signed into Facebook. If Facebook asks for access or the post is limited to a group or audience, a public downloader cannot retrieve it.",
        ],
      },
      {
        h2: "2. Copy the video or Reel link",
        paragraphs: [
          "Use the Share menu on the specific video or Reel. Avoid copying a profile, feed or group URL because it does not identify one downloadable media item.",
        ],
      },
      {
        h2: "3. Choose the output you need",
        paragraphs: [
          "Auto keeps video and sound. Audio extracts the soundtrack. Mute keeps the picture without sound. Available resolution depends on the source stream.",
        ],
      },
      {
        h2: "Troubleshooting",
        paragraphs: [
          "If a valid public link fails, copy a fresh canonical facebook.com link and retry. Platform delivery changes can cause temporary errors; private and removed posts remain unavailable.",
        ],
        bullets: [
          "Check the exact URL while signed out.",
          "Use the post or Reel share link.",
          "Remove accidental text copied before or after the URL.",
          "Retry later if Facebook has changed its delivery format.",
        ],
      },
    ],
    relatedTools: ["facebook-video-downloader", "video-downloader"],
  },
  {
    slug: "how-to-download-youtube-playlists",
    cardLabel: "YouTube playlist guide",
    h1: "How to download selected videos from a YouTube playlist",
    title: "How to Download a YouTube Playlist to ZIP | SavePop Guide",
    description:
      "Select specific videos from a public YouTube playlist, choose MP4 or MP3 output, add subtitles and package completed files in a ZIP.",
    readingTime: "5 minute read",
    dateModified: "2026-08-26",
    sections: [
      {
        h2: "1. Use a playlist URL",
        paragraphs: [
          "Copy a YouTube URL that includes the list parameter. A single watch URL without a playlist ID opens the normal video downloader instead.",
        ],
      },
      {
        h2: "2. Select individual entries",
        paragraphs: [
          "After analysis, use Select all, the title filter and each video checkbox to build the exact set you want. The selected count updates before processing begins.",
        ],
      },
      {
        h2: "3. Choose MP4, MP3 and subtitles",
        paragraphs: [
          "MP4 keeps video. MP3 creates audio-only files. For video output, subtitles can be embedded or added as separate SRT files when captions are available.",
        ],
      },
      {
        h2: "4. Keep the page open",
        paragraphs: [
          "Selected entries are processed one at a time and then packaged in the browser. Very large selections need more time, memory and storage, so smaller batches are more reliable on mobile devices.",
        ],
      },
    ],
    relatedTools: ["youtube-playlist-downloader", "youtube-video-downloader", "youtube-to-mp3"],
  },
  {
    slug: "video-download-formats-explained",
    cardLabel: "Format guide",
    h1: "Video download formats, quality and audio explained",
    title: "MP4, WebM, MP3 & Video Quality Explained | SavePop",
    description:
      "Understand MP4, WebM, MP3, video resolution, audio bitrate and why some high-quality downloads need browser-side processing.",
    readingTime: "6 minute read",
    dateModified: "2026-08-26",
    sections: [
      {
        h2: "MP4 and WebM",
        paragraphs: [
          "MP4 with H.264 is widely compatible across phones, computers, editors and TVs. WebM can offer efficient modern codecs, but support varies in older apps and devices.",
        ],
      },
      {
        h2: "Resolution is not the whole quality story",
        paragraphs: [
          "1080p describes frame dimensions, not encoding quality. Bitrate, codec and source quality also affect detail. A lower-resolution clean source can look better than a heavily compressed larger frame.",
        ],
      },
      {
        h2: "MP3 and audio bitrates",
        paragraphs: [
          "MP3 is broadly compatible. Opus is often more efficient, while WAV is much larger and does not improve already compressed source audio.",
        ],
        bullets: [
          "128 kbps: compact speech and casual listening.",
          "192 kbps: balanced quality and size.",
          "256–320 kbps: larger files for strong source audio.",
        ],
      },
      {
        h2: "Why processing can take longer",
        paragraphs: [
          "Some platforms deliver video and audio separately at higher resolutions. SavePop may need to fetch and combine both streams before your final file is ready.",
        ],
      },
    ],
    relatedTools: ["video-downloader", "youtube-video-downloader", "youtube-to-mp3"],
  },
  {
    slug: "download-online-videos-safely",
    cardLabel: "Safety guide",
    h1: "How to download online videos safely and responsibly",
    title: "How to Download Online Videos Safely | SavePop Guide",
    description:
      "A practical guide to public links, permissions, privacy, file safety and avoiding misleading video downloader sites.",
    readingTime: "5 minute read",
    dateModified: "2026-08-26",
    sections: [
      {
        h2: "Use content you can legally save",
        paragraphs: [
          "Download media you created, own, have permission to use, or that is offered under terms allowing download. A public page does not automatically grant reuse rights.",
        ],
      },
      {
        h2: "Never share a social password",
        paragraphs: [
          "A public-link downloader should not need your YouTube, Facebook, Instagram or TikTok password. Do not paste session tokens or private-account credentials into an untrusted service.",
        ],
      },
      {
        h2: "Check the downloaded file",
        paragraphs: [
          "Confirm the filename and file type before opening it. Keep your browser and operating system updated, and avoid sites that force unrelated extensions or executable installers.",
        ],
      },
      {
        h2: "Understand processing",
        paragraphs: [
          "SavePop sends the public link to its processing server and may combine streams in your browser. It does not claim that every source can be processed locally or that restricted media can be unlocked.",
        ],
      },
    ],
    relatedTools: ["video-downloader", "facebook-video-downloader", "instagram-video-downloader"],
  },
];

export function getGuide(slug: string): Guide | undefined {
  return GUIDES.find((g) => g.slug === slug);
}
