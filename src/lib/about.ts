export interface AboutSection {
  h3: string;
  /** Paragraphs; **bold** markers are rendered as <strong>. */
  paragraphs?: string[];
  bullets?: string[];
  /** Paragraph shown after the bullets. */
  after?: string[];
}

export interface AboutTab {
  slug: "general" | "privacy" | "terms";
  label: string;
  h1: string;
  title: string;
  description: string;
  sections: AboutSection[];
}

export const ABOUT_TABS: AboutTab[] = [
  {
    slug: "general",
    label: "general",
    h1: "about SavePop",
    title: "About SavePop – Free, Open-Source Media Downloader",
    description:
      "Learn how SavePop processes public media links, which platforms and formats it supports, and how the open-source downloader works.",
    sections: [
      {
        h3: "save public media without the clutter",
        paragraphs: [
          "SavePop is a straightforward media downloader for public links. Paste a link from a supported platform, choose the result you want, and save it to your device.",
          "It can handle video, audio, photos, clips, subtitles, and metadata when the source platform makes them available. There are no accounts, advertising pop-ups, or paid download tiers in the SavePop interface.",
        ],
      },
      {
        h3: "how a download works",
        paragraphs: [
          "When you submit a link, SavePop sends the link and your selected options to the active processing instance. That instance finds the available media streams and returns the best matching result.",
          "Some platforms provide video and audio separately. When your browser supports it, SavePop combines those streams directly on your device. Other results are streamed through the processing instance without becoming a permanent file on that server.",
          "Source availability, quality, and speed can change because each supported platform controls its own media delivery.",
        ],
      },
      {
        h3: "formats and quality",
        paragraphs: [
          "**Auto** chooses a sensible video result. **Audio** saves or converts the audio track. **Mute** creates a video without sound.",
          "Additional controls in settings let you choose quality, codecs, containers, audio formats, filenames, subtitles, and metadata. A requested option may be unavailable when the original post does not provide a compatible source.",
        ],
      },
      {
        h3: "designed around people",
        paragraphs: [
          "SavePop is designed to be quick to understand, comfortable on mobile and desktop, and respectful of your attention. The interface avoids deceptive buttons, forced registrations, behavioral advertising, and artificial download limits.",
          "Accessibility preferences and download settings stay on your device so the experience remains consistent without requiring a profile.",
        ],
      },
    ],
  },
  {
    slug: "privacy",
    label: "privacy",
    h1: "privacy",
    title: "SavePop Privacy – Downloads, Browser Data & Analytics",
    description:
      "Understand how SavePop handles public links, processing instances, browser storage, analytics and downloaded media.",
    sections: [
      {
        h3: "privacy at a glance",
        paragraphs: [
          "SavePop does not require an account or profile. The web interface does not build a download history or use your links for advertising.",
          "Downloads are handled by the processing instance shown in your settings. If you select a third-party instance, its operator controls that server and may follow a different privacy policy.",
        ],
      },
      {
        h3: "data stored in your browser",
        paragraphs: [
          "Your theme, format choices, accessibility preferences, and processing-instance settings are saved locally in your browser. They are not synchronized to a SavePop account.",
          "Temporary browser storage may be used while combining, converting, or remuxing media. SavePop removes working files after processing, and you can clear locally stored app data from [privacy settings](/settings/privacy).",
        ],
      },
      {
        h3: "data needed for a request",
        paragraphs: ["To complete a download, the active processing instance receives:"],
        bullets: [
          "the public URL you submit;",
          "format, quality, subtitle, and metadata options needed for the request;",
          "ordinary network information required for an internet connection, such as your IP address and request headers.",
        ],
        after: [
          "SavePop does not ask for your name, email address, social-media password, or payment information. Never paste private credentials into the download field.",
        ],
      },
      {
        h3: "media processing",
        paragraphs: [
          "Whenever possible, merging and conversion happen locally in your browser. This keeps working media on your device and reduces server processing.",
          "When server assistance is necessary, media is fetched and streamed for the active request. Some operations require short-lived encrypted tunnel information in server memory. Retention and logging outside the standard SavePop server depend on the instance operator you selected.",
        ],
      },
      {
        h3: "services involved",
        paragraphs: [
          "A download can involve the source platform, the selected processing instance, your internet provider, and the provider hosting this website. Those parties process network data under their own policies.",
          "SavePop is not affiliated with supported social platforms. Avoid downloading sensitive material through an instance you do not trust.",
        ],
      },
    ],
  },
  {
    slug: "terms",
    label: "terms",
    h1: "responsible use",
    title: "SavePop Terms & Responsible Downloading Guidelines",
    description:
      "Read the SavePop usage guidelines for public media, copyright, permissions, prohibited use and third-party processing instances.",
    sections: [
      {
        h3: "using SavePop responsibly",
        paragraphs: [
          "By using SavePop, you agree to use it lawfully and only for content you are permitted to save. These guidelines apply to this SavePop interface; independently operated processing instances may publish additional terms.",
        ],
      },
      {
        h3: "what SavePop is for",
        paragraphs: [
          "SavePop is intended for freely accessible public media. Appropriate uses may include saving your own uploads, licensed material, public-domain works, backups allowed by a platform, or content for which the rights holder has granted permission.",
          "Educational or commentary use does not automatically make every download lawful. Applicable copyright exceptions differ by country and context.",
        ],
      },
      {
        h3: "respect creators and platforms",
        paragraphs: [
          "Creators and platforms retain their rights in the original media. Downloading a file does not transfer ownership or permission to republish, sell, impersonate, or remove attribution.",
          "Check the source platform's terms, the creator's license, and local law before saving or redistributing content. When sharing permitted material, preserve credit and source information where appropriate.",
        ],
      },
      {
        h3: "what is not allowed",
        paragraphs: ["Do not use SavePop to:"],
        bullets: [
          "access private, paid, or DRM-protected content without authorization;",
          "infringe copyright, privacy, publicity, or other legal rights;",
          "distribute malware, abusive material, or deceptive copies;",
          "overload, scrape, or automate requests in a way that harms the service or source platforms;",
          "bypass access controls or use another person's credentials.",
        ],
      },
      {
        h3: "availability and results",
        paragraphs: [
          "SavePop is provided on a best-effort basis. Supported platforms may change without notice, and a link can fail because content was removed, restricted, rate-limited, or delivered in an unsupported format.",
          "There is no guarantee that every link, quality, codec, subtitle, or metadata field will be available. Service features may be changed or suspended to address reliability, safety, or legal concerns.",
        ],
      },
      {
        h3: "your responsibility",
        paragraphs: [
          "You are responsible for the links you submit, the files you save, and how you use or distribute them. SavePop does not review or endorse downloaded content and is provided without warranties to the extent permitted by law.",
          "Keep backups of important files and verify downloaded content before opening or sharing it.",
        ],
      },
    ],
  },
];

export function getAboutTab(slug: string): AboutTab | undefined {
  return ABOUT_TABS.find((t) => t.slug === slug);
}
