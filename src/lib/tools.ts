import type { Tool, ToolEditorial, ToolFaq, ToolFeature, ToolStep } from "./types";

/* -------------------------------------------------------------------------- */
/* Flagship tools (full bespoke copy, spec §7.4)                              */
/* -------------------------------------------------------------------------- */

const flagships: Tool[] = [
  {
    slug: "video-downloader",
    name: "Video Downloader",
    cardName: "Video Downloader",
    cardLine: "One link, one clear download",
    cardFormats: "MP4 video · Audio only · Muted video",
    category: "video",
    icon: "savepop",
    title: "Free Online Video Downloader for 21 Sites | SavePop",
    description:
      "Download public videos from YouTube, Facebook, Instagram, TikTok, X and more. Choose video, audio-only or muted output with no account or ads.",
    eyebrow: "One link, one clear download",
    h1: "Download videos without the detour",
    intro:
      "Paste a public media link, choose the result you need, and let SavePop prepare a clean file for your device. One focused tool supports 21 popular platforms.",
    chips: ["YouTube", "Facebook", "Instagram", "TikTok", "X", "Reddit"],
    formatsBadge: "MP4 video · Audio only · Muted video",
    workbenchLead:
      "Paste a public video or post link. Choose the result below, then press Download.",
    placeholder: "Paste a video URL",
    presetMode: "auto",
    steps: [
      { title: "Copy a public link", text: "Open the post or video and copy its share URL." },
      { title: "Choose the output", text: "Keep the video, extract audio or create a muted clip." },
      { title: "Save the file", text: "Start the download and choose where your browser should save it." },
    ],
    features: [
      { title: "Format-aware", text: "SavePop inspects the source and returns the useful formats that are actually available." },
      { title: "Private by design", text: "No account, advertising profile or permanent media library is created for your download." },
      { title: "Device friendly", text: "Use the same downloader from a phone, tablet or desktop browser." },
    ],
    editorials: [
      {
        h2: "A downloader built around the source",
        paragraphs: [
          "Different platforms expose media in different ways. SavePop checks the public source first, then offers a compatible result instead of pretending every link has the same quality or format options.",
        ],
      },
      {
        h2: "Know what you are allowed to save",
        paragraphs: [
          "Use SavePop for public media you own, created, or have permission to download. The tool does not unlock private posts or bypass digital rights management.",
        ],
      },
    ],
    faqs: [
      {
        q: "Which websites does this video downloader support?",
        a: "The active SavePop instance supports YouTube, Facebook, Instagram, TikTok, X, Reddit, Twitch, Vimeo, SoundCloud and many other public-media sources. Availability can change when a platform changes its delivery system.",
      },
      {
        q: "Can I download only the audio?",
        a: "Yes. Select Audio before downloading. SavePop can prepare common audio formats when the source and selected instance support them.",
      },
      {
        q: "Does SavePop keep a permanent copy of my download?",
        a: "No. SavePop processes and streams the requested media but is not designed as a permanent media-storage service.",
      },
    ],
  },
  {
    slug: "youtube-video-downloader",
    name: "YouTube Video Downloader",
    cardName: "YouTube Downloader",
    cardLine: "YouTube video tool",
    cardFormats: "MP4 · WebM",
    category: "video",
    icon: "youtube",
    title: "YouTube Video Downloader – MP4 & Audio | SavePop",
    description:
      "Download public YouTube videos as MP4 or audio. Choose quality, audio language and subtitles from one simple browser-based tool.",
    eyebrow: "YouTube video tool",
    h1: "YouTube video downloader",
    intro:
      "Save a public YouTube video in the format that fits your device. SavePop supports selectable video quality, audio-only output, alternate audio tracks when available, and subtitle options.",
    chips: ["YouTube", "YouTube Shorts", "youtu.be links"],
    formatsBadge: "MP4 · WebM · MP3",
    workbenchLead:
      "Paste a public YouTube video URL. Choose the result below, then press Download.",
    placeholder: "Paste a YouTube URL",
    presetMode: "auto",
    steps: [
      { title: "Copy the video URL", text: "Use the YouTube share menu or copy the address from your browser." },
      { title: "Paste and configure", text: "Paste the URL, then choose video, audio or mute and adjust quality in Settings if needed." },
      { title: "Download", text: "SavePop prepares the streams and sends the finished file to your browser." },
    ],
    features: [
      { title: "Quality controls", text: "Choose a target quality instead of downloading an unnecessarily large file." },
      { title: "Audio tracks", text: "Keep the original track or select an available dubbed track." },
      { title: "Subtitle choices", text: "Embed supported subtitles or save them as a separate file." },
    ],
    editorials: [
      {
        h2: "Video quality and file size",
        paragraphs: [
          "Higher resolutions usually produce larger files. If a selected format uses separate video and audio streams, SavePop can combine them before saving the final file.",
        ],
        bullets: [
          "Use 1080p or 720p for everyday playback.",
          "Choose a lower resolution for limited storage or slower connections.",
          "Use audio-only when you do not need the picture.",
        ],
      },
      {
        h2: "Public videos only",
        paragraphs: [
          "The downloader is intended for publicly accessible videos. Private, paid, members-only, age-gated or DRM-protected media may not be available.",
        ],
      },
    ],
    faqs: [
      {
        q: "Can I download YouTube videos in 1080p?",
        a: "When that quality is available for the video, select 1080p in video settings. Some high-resolution videos require separate audio and video streams, which SavePop combines for the final file.",
      },
      {
        q: "Can I download YouTube subtitles?",
        a: "Yes, when captions are available. You can choose an available language and either embed subtitles or save a separate subtitle file.",
      },
      {
        q: "Why does a YouTube download fail?",
        a: "The video may be private, restricted, removed, protected, or temporarily affected by a YouTube delivery change. Confirm the URL opens publicly and try again later.",
      },
    ],
  },
  {
    slug: "youtube-playlist-downloader",
    name: "YouTube Playlist Downloader",
    cardName: "Playlist Downloader",
    cardLine: "Selective playlist downloads",
    cardFormats: "MP4 ZIP · MP3 ZIP",
    category: "video",
    icon: "playlist",
    title: "YouTube Playlist Downloader to MP4 or MP3 ZIP | SavePop",
    description:
      "Analyze a public YouTube playlist, select only the videos you need, choose MP4 or MP3 and download the completed files in one ZIP archive.",
    eyebrow: "Selective playlist downloads",
    h1: "Download a YouTube playlist your way",
    intro:
      "Paste a playlist URL to load its public videos. Select individual entries, filter the list, choose video or MP3 output, configure subtitles, and receive the completed items in a ZIP archive.",
    chips: ["YouTube playlists"],
    formatsBadge: "MP4 ZIP · MP3 ZIP · Embedded subtitles",
    workbenchLead:
      "Paste a YouTube playlist URL. SavePop loads its public videos so you can select what to download.",
    placeholder: "Paste a YouTube playlist URL",
    presetMode: "auto",
    playlist: true,
    steps: [
      { title: "Paste the playlist URL", text: "Use a YouTube URL that contains a playlist ID in the list parameter." },
      { title: "Select and configure", text: "Choose videos, MP4 or MP3 quality, audio track and optional subtitles." },
      { title: "Download the ZIP", text: "SavePop processes selected videos in order and packages successful files together." },
    ],
    features: [
      { title: "Choose individual videos", text: "Download the entries you need instead of being forced to process the entire playlist." },
      { title: "Visible progress", text: "Each selected video shows its waiting, preparing, downloading and completed state." },
      { title: "One ZIP archive", text: "Completed files are packaged into one archive with ordered, readable filenames." },
    ],
    editorials: [
      {
        h2: "Selective downloads save time",
        paragraphs: [
          "Large playlists often contain videos you already have or do not need. Search within the playlist and select only the entries you want before processing begins.",
        ],
      },
      {
        h2: "How playlist ZIP files work",
        paragraphs: [
          "Selected items are processed one at a time in your browser session. Successfully downloaded files are then placed in an uncompressed ZIP archive so the media is not re-encoded again.",
        ],
        bullets: [
          "Keep the page open while processing.",
          "Large playlists require enough device memory for the ZIP.",
          "Failed items are reported instead of silently creating empty files.",
        ],
      },
    ],
    faqs: [
      {
        q: "Can I download only part of a YouTube playlist?",
        a: "Yes. After the playlist loads, unselect everything or filter by title, then choose only the videos you need.",
      },
      {
        q: "Can I convert a playlist to MP3?",
        a: "Yes. Select an MP3 bitrate from the default format menu. Each chosen video is converted to an audio file and added to the ZIP.",
      },
      {
        q: "Can I include subtitles in a playlist download?",
        a: "For video output, choose no subtitles, embedded subtitles or separate SRT files. Subtitle availability depends on each playlist video.",
      },
    ],
  },
  {
    slug: "youtube-to-mp3",
    name: "YouTube to MP3",
    cardName: "YouTube to MP3",
    cardLine: "Audio-only YouTube downloads",
    cardFormats: "MP3 · OGG",
    category: "audio",
    icon: "music",
    title: "YouTube to MP3 Converter – Extract Audio Online | SavePop",
    description:
      "Convert the audio from a public YouTube video to MP3 online. Choose an audio bitrate and save a compact file without downloading the video track.",
    eyebrow: "Audio-only YouTube downloads",
    h1: "Convert YouTube videos to MP3",
    intro:
      "When you only need the sound, SavePop can extract the audio track from a public YouTube video and prepare an MP3 file for podcasts, lectures, music you own, or offline reference.",
    chips: ["YouTube", "YouTube Shorts"],
    formatsBadge: "MP3 · OGG · Opus",
    workbenchLead:
      "Paste a public YouTube URL. Audio mode is preselected on this page, so the download returns a sound file.",
    placeholder: "Paste a YouTube URL",
    presetMode: "audio",
    steps: [
      { title: "Copy the YouTube URL", text: "Choose a public video and copy its link." },
      { title: "Select Audio", text: "The Audio mode is selected on this page. Adjust format or bitrate in audio settings." },
      { title: "Save the MP3", text: "Start the download and save the prepared audio file." },
    ],
    features: [
      { title: "Audio-only transfer", text: "Skip the visual track when you only need sound." },
      { title: "Bitrate control", text: "Choose a practical balance between audio quality and file size." },
      { title: "Metadata options", text: "Keep useful source metadata when it is available and enabled." },
    ],
    editorials: [
      {
        h2: "Choosing an audio bitrate",
        paragraphs: [
          "A higher bitrate can retain more detail but creates a larger file. The source audio quality sets the upper limit; converting to a higher bitrate cannot restore detail that is not in the original stream.",
        ],
        bullets: [
          "128 kbps is compact for speech.",
          "192 kbps is a balanced everyday option.",
          "256 or 320 kbps creates larger files and is best reserved for strong source audio.",
        ],
      },
      {
        h2: "Use audio responsibly",
        paragraphs: [
          "Only download or convert material you own or are permitted to save. SavePop does not grant rights to copyrighted audio.",
        ],
      },
    ],
    faqs: [
      {
        q: "Does a higher bitrate improve the audio quality?",
        a: "No. The output cannot contain more detail than the source audio. A higher bitrate mainly avoids adding more compression loss.",
      },
      {
        q: "Can I convert a whole playlist to MP3?",
        a: "Yes. Use the YouTube Playlist Downloader, select an MP3 format, and choose the playlist entries you want in the ZIP.",
      },
      {
        q: "Is MP3 the only available audio format?",
        a: "No. SavePop also supports formats such as OGG, Opus and WAV depending on your settings and browser capabilities.",
      },
    ],
  },
  {
    slug: "facebook-video-downloader",
    name: "Facebook Video Downloader",
    cardName: "Facebook Downloader",
    cardLine: "Facebook videos and reels",
    cardFormats: "MP4 video · Audio only",
    category: "video",
    icon: "facebook",
    title: "Facebook Video Downloader for Public Videos & Reels | SavePop",
    description:
      "Download public Facebook videos and Reels from your browser. Paste the Facebook link and save the available video or audio without creating an account.",
    eyebrow: "Facebook videos and reels",
    h1: "Download public Facebook videos",
    intro:
      "SavePop handles public Facebook video and Reel links in one place. Copy the full share URL, paste it below, and choose video, audio-only or muted output.",
    chips: ["Facebook videos", "Facebook Reels", "fb.watch links"],
    formatsBadge: "MP4 video · Audio only · Muted video",
    workbenchLead:
      "Paste a public Facebook video or Reel URL. Choose the result below, then press Download.",
    placeholder: "Paste a Facebook URL",
    presetMode: "auto",
    steps: [
      { title: "Open the public video", text: "Use Facebook's Share action and copy the public link." },
      { title: "Paste the complete URL", text: "Keep the full facebook.com or fb.watch address so the media can be identified." },
      { title: "Choose and download", text: "Select Auto, Audio or Mute and save the returned file." },
    ],
    features: [
      { title: "Reel and video links", text: "Use public facebook.com and fb.watch sharing URLs." },
      { title: "No Facebook login here", text: "SavePop does not ask for your Facebook password or create an account." },
      { title: "Clear output choices", text: "Download the normal video, extract audio, or remove the audio track." },
    ],
    editorials: [
      {
        h2: "Why some Facebook links do not work",
        paragraphs: [
          "Facebook pages can look public while the media itself still requires a login, belongs to a private group, has audience restrictions, or has been removed. SavePop can process only links its server can access as public media.",
        ],
        bullets: [
          "Confirm the video opens in a private browser window.",
          "Copy the video or Reel share link, not a profile page.",
          "Try the canonical facebook.com link when a shortened link has expired.",
        ],
      },
      {
        h2: "Video, audio or muted output",
        paragraphs: [
          "Auto keeps the normal media. Audio extracts the soundtrack when possible. Mute keeps the picture but removes audio, which is useful for editing or silent presentations.",
        ],
      },
      {
        h2: "Which Facebook links work",
        paragraphs: [
          "Facebook shares the same video under several address styles. SavePop accepts the public forms below; each one must point to a single video or Reel rather than a feed, profile or search page.",
        ],
        bullets: [
          "facebook.com/watch/?v= video links",
          "facebook.com/reel/ links for public Reels",
          "facebook.com/{page}/videos/ links from public Pages",
          "fb.watch short links copied from the Share menu",
          "m.facebook.com links copied on a phone",
        ],
      },
      {
        h2: "Saving Facebook videos on a phone",
        paragraphs: [
          "In the Facebook app, tap Share on the video or Reel, then Copy link. Open SavePop in your mobile browser, paste the link and download. On iPhone the file goes to the Files app (Downloads folder); from there you can choose Save Video to add it to Photos. On Android it lands in your Downloads folder and appears in the gallery.",
        ],
      },
      {
        h2: "Quality and file size",
        paragraphs: [
          "Facebook usually publishes a standard-definition and a high-definition version of each video. SavePop offers the versions Facebook makes available for that post, so the best result can never be sharper than the original upload. Reels are vertical and typically small; longer Page videos in HD can run to hundreds of megabytes.",
        ],
      },
    ],
    faqs: [
      {
        q: "Can I download Facebook Reels?",
        a: "Yes, when the Reel is publicly accessible and Facebook exposes a downloadable media stream for it.",
      },
      {
        q: "Why can SavePop not find media at my Facebook link?",
        a: "The URL may point to a private or restricted post, an expired share page, or a page without downloadable video. Test whether the exact link opens while signed out.",
      },
      {
        q: "Can SavePop download private Facebook videos?",
        a: "No. SavePop is designed for public media and does not bypass Facebook privacy controls.",
      },
      {
        q: "Can I download Facebook videos in HD?",
        a: "Yes, when the video was uploaded in HD and Facebook offers an HD stream for the public post. SavePop shows the qualities that are available; it cannot add detail that the original upload does not have.",
      },
      {
        q: "How do I download a Facebook video on iPhone?",
        a: "Copy the video's link from Share > Copy link, paste it into SavePop in Safari and press Download. Safari saves the file to Files > Downloads, where you can open it and choose Save Video to move it into Photos.",
      },
      {
        q: "Can I download a video from a private Facebook group?",
        a: "No. Group videos visible only to members require a Facebook login, and SavePop only processes media that anyone can open without signing in.",
      },
      {
        q: "Can I save only the audio from a Facebook video?",
        a: "Yes. Select Audio before downloading and SavePop extracts the soundtrack as an audio file instead of saving the full video.",
      },
      {
        q: "Do fb.watch links work?",
        a: "Yes. Paste the fb.watch link as copied from the Share menu. If an old short link has expired, open the video and copy a fresh link.",
      },
      {
        q: "Can I download Facebook live videos?",
        a: "Finished live broadcasts that are saved as public videos can usually be downloaded like any other video. A stream that is still live cannot be saved until it ends.",
      },
    ],
    updated: "2026-12-13",
  },
  {
    slug: "instagram-video-downloader",
    name: "Instagram Video Downloader",
    cardName: "Instagram Downloader",
    cardLine: "Instagram posts and reels",
    cardFormats: "MP4 video · Audio only",
    category: "video",
    icon: "instagram",
    title: "Instagram Video & Reels Downloader Online | SavePop",
    description:
      "Download public Instagram videos and Reels online. Paste a post link to save the available video, audio or muted clip from your browser.",
    eyebrow: "Instagram posts and reels",
    h1: "Download Instagram videos and Reels",
    intro:
      "Copy a public Instagram post or Reel link and paste it into SavePop. The downloader identifies the available public media and prepares the output you choose.",
    chips: ["Instagram posts", "Instagram Reels"],
    formatsBadge: "MP4 video · Audio only · Muted video",
    workbenchLead:
      "Paste a public Instagram post or Reel URL. Choose the result below, then press Download.",
    placeholder: "Paste an Instagram URL",
    presetMode: "auto",
    steps: [
      { title: "Copy the Instagram link", text: "Open the public post or Reel, choose Share, then copy its link." },
      { title: "Paste it into SavePop", text: "Use the full post URL and choose the output mode." },
      { title: "Save the media", text: "Download the prepared file to your phone or computer." },
    ],
    features: [
      { title: "Reels supported", text: "Use the normal share link from a publicly accessible Reel." },
      { title: "Simple output modes", text: "Keep the full clip, extract audio or create a silent video." },
      { title: "Works in your browser", text: "There is no separate downloader extension to install." },
    ],
    editorials: [
      {
        h2: "Public Instagram media only",
        paragraphs: [
          "Private accounts, Close Friends content, direct messages and login-only media are not supported. A post must be accessible publicly for SavePop to retrieve it.",
        ],
      },
      {
        h2: "Troubleshooting an Instagram link",
        paragraphs: [
          "If the post opens publicly but no media is found, copy a fresh link from the post itself. Platform changes can also temporarily affect availability, so retry later if the source is valid.",
        ],
      },
    ],
    faqs: [
      {
        q: "Can I download an Instagram Reel without logging in?",
        a: "A public Reel can often be downloaded without signing into SavePop. Instagram may still restrict some content based on its own access rules.",
      },
      {
        q: "Can SavePop download private Instagram posts?",
        a: "No. SavePop does not bypass account privacy settings or request your Instagram credentials.",
      },
      {
        q: "Can I save only the audio from a Reel?",
        a: "Choose Audio before downloading. Audio extraction is available when the source includes a usable audio stream.",
      },
    ],
  },
  {
    slug: "tiktok-video-downloader",
    name: "TikTok Video Downloader",
    cardName: "TikTok Downloader",
    cardLine: "Public TikTok videos",
    cardFormats: "MP4 video · Audio only",
    category: "video",
    icon: "tiktok",
    title: "TikTok Video Downloader – Save Public Clips | SavePop",
    description:
      "Download public TikTok videos from a share link. Save the available video, extract its audio or create a muted copy in your browser.",
    eyebrow: "Public TikTok videos",
    h1: "Download public TikTok videos",
    intro:
      "Paste a public TikTok share link to save the available clip. Choose the normal video, an audio-only file, or a muted version for editing.",
    chips: ["TikTok", "vm.tiktok.com links"],
    formatsBadge: "MP4 video · Audio only · Muted video",
    workbenchLead:
      "Paste a public TikTok share URL. Choose the result below, then press Download.",
    placeholder: "Paste a TikTok URL",
    presetMode: "auto",
    steps: [
      { title: "Copy the share link", text: "Open a public TikTok, tap Share and choose Copy link." },
      { title: "Paste and choose", text: "Paste the URL and select Auto, Audio or Mute." },
      { title: "Download", text: "Save the result your browser receives." },
    ],
    features: [
      { title: "Share-link ready", text: "Long and shortened public TikTok URLs are supported when accessible." },
      { title: "Flexible output", text: "Save the full clip, sound only, or a muted video." },
      { title: "No app installation", text: "The workflow runs through the browser on mobile and desktop." },
    ],
    editorials: [
      {
        h2: "What a TikTok download includes",
        paragraphs: [
          "The exact result depends on the streams TikTok makes available for that public post. SavePop reports the usable output instead of promising a quality the source does not provide.",
        ],
      },
      {
        h2: "When a TikTok link fails",
        paragraphs: [
          "Deleted, private, friends-only, region-restricted or age-restricted clips may not be retrievable. Try opening the link while signed out to confirm it is public.",
        ],
      },
    ],
    faqs: [
      {
        q: "Can I save only the TikTok audio?",
        a: "Yes. Select Audio to extract the available soundtrack into your configured audio format.",
      },
      {
        q: "Can SavePop download private TikTok videos?",
        a: "No. Only publicly accessible media is supported.",
      },
      {
        q: "Does SavePop add a watermark?",
        a: "SavePop does not add its own watermark. Any branding already contained in the source stream can remain in the downloaded file.",
      },
    ],
  },
  {
    slug: "twitter-video-downloader",
    name: "X Video Downloader",
    cardName: "X Video Downloader",
    cardLine: "Videos from public posts",
    cardFormats: "MP4 video · Audio only · Muted video",
    category: "video",
    icon: "x",
    title: "X (Twitter) Video Downloader Online | SavePop",
    description:
      "Download videos from public X and Twitter posts. Paste a post URL and save the available video or audio directly from your browser.",
    eyebrow: "Videos from public posts",
    h1: "Download videos from X and Twitter",
    intro:
      "Use a public x.com or twitter.com post URL to save its available video. SavePop supports normal video, audio-only and muted output without requiring an account on SavePop.",
    chips: ["X", "Twitter"],
    formatsBadge: "MP4 video · Audio only · Muted video",
    workbenchLead:
      "Paste a public X or Twitter post URL. Choose the result below, then press Download.",
    placeholder: "Paste an X post URL",
    presetMode: "auto",
    steps: [
      { title: "Copy the post URL", text: "Open the public post that contains the video and copy its link." },
      { title: "Paste the full link", text: "Use the post URL, not a profile or search page." },
      { title: "Save the result", text: "Choose video, audio or mute and download the available media." },
    ],
    features: [
      { title: "Both domains", text: "Use public x.com and legacy twitter.com post links." },
      { title: "Focused workflow", text: "Paste the post URL, choose the output and download." },
      { title: "No SavePop account", text: "The downloader does not require a profile or download history." },
    ],
    editorials: [
      {
        h2: "Use the post URL",
        paragraphs: [
          "A profile, hashtag or search URL does not identify one piece of media. Copy the direct public post address so SavePop can find the attached video.",
        ],
      },
      {
        h2: "Availability depends on the post",
        paragraphs: [
          "Protected accounts, deleted posts, private communities and restricted media are not supported. Output quality is limited to the streams published by the source.",
        ],
      },
      {
        h2: "How to copy an X post link",
        paragraphs: [
          "On the web, open the post and copy the address from the browser bar; it looks like x.com/username/status/1234567890. In the X app, tap the Share icon under the post and choose Copy link. Links copied from twitter.com still work, and any tracking text after a question mark can stay.",
        ],
      },
      {
        h2: "Saving X videos on iPhone and Android",
        paragraphs: [
          "Paste the copied link into SavePop in Safari or Chrome on your phone and press Download. On iPhone the video is saved to Files > Downloads, where Save Video moves it into Photos. On Android it goes to the Downloads folder and shows up in your gallery app.",
        ],
      },
      {
        h2: "Quality and GIFs",
        paragraphs: [
          "X stores most videos in several resolutions, commonly up to 720p or 1080p depending on the upload. SavePop offers the versions the post exposes. Animated GIFs on X are stored as short silent MP4 clips, so they download as MP4 files; the Twitter GIF downloader explains this in more detail.",
        ],
      },
    ],
    faqs: [
      {
        q: "Does SavePop work with both x.com and twitter.com links?",
        a: "SavePop recognizes both domains for publicly accessible posts.",
      },
      {
        q: "Can I download from protected X accounts?",
        a: "No. SavePop does not bypass protected-account or login restrictions.",
      },
      {
        q: "Can I extract only the audio from an X video?",
        a: "Select Audio before downloading to extract the available sound track.",
      },
      {
        q: "How do I download an X video on iPhone?",
        a: "In the X app tap Share > Copy link, open SavePop in Safari, paste the link and press Download. The file is saved to Files > Downloads; open it and choose Save Video to add it to Photos.",
      },
      {
        q: "What quality do X video downloads have?",
        a: "SavePop offers the resolutions X publishes for that post, often up to 720p or 1080p. The download cannot be sharper than the video the poster uploaded.",
      },
      {
        q: "Can I download a GIF from X?",
        a: "Yes. X stores GIFs as short MP4 clips, so SavePop saves them as MP4 files that play everywhere. Use the Twitter GIF downloader page for GIF-specific tips.",
      },
      {
        q: "What if the post has more than one video?",
        a: "Open the clip you want inside the post; X adds /video/2, /video/3 and so on to the address. Copy that address and paste it into SavePop to target that specific clip.",
      },
      {
        q: "Why does an X video download fail?",
        a: "The post may be deleted, from a protected account, marked as sensitive so it requires a login, or temporarily unavailable. Check that the post opens while signed out, copy a fresh link and try again.",
      },
      {
        q: "Does SavePop need my X account?",
        a: "No. SavePop never asks for your X login and works only with posts that are publicly visible.",
      },
    ],
    updated: "2026-12-13",
  },
];

/* -------------------------------------------------------------------------- */
/* Standard tool pages (16 platforms, spec §7.5 shared template + table data) */
/* -------------------------------------------------------------------------- */

interface StandardPlatform {
  slug: string;
  name: string;
  /** Platform label used inside template sentences ({Platform} / {Tool}). */
  platform: string;
  /** Lowercase word used in the step-2 sentence. */
  lowercase: string;
  cardName: string;
  category: "video" | "audio";
  icon: string;
  title: string;
  description: string;
  eyebrow: string;
  h1: string;
  intro: string;
  chips: string[];
  formatsBadge: string;
  outputPhrase: string;
  workbenchSubject: string;
  placeholder: string;
  step1Title: string;
  step1Tip: string;
  supportedLine: string;
  limitationsLine: string;
  videoOnly?: boolean;
  presetMode?: "audio";
  /** Platform-specific sections appended after the two template sections. */
  extraEditorials?: ToolEditorial[];
  /** Platform-specific FAQs appended after the three template FAQs. */
  extraFaqs?: ToolFaq[];
  /** ISO date of the last meaningful content change (sitemap lastmod). */
  updated?: string;
}

const standardPlatforms: StandardPlatform[] = [
  {
    slug: "reddit-video-downloader",
    name: "Reddit Video Downloader",
    platform: "Reddit",
    lowercase: "reddit",
    cardName: "Reddit",
    category: "video",
    icon: "reddit",
    title: "Reddit Video Downloader – Save Public Posts | SavePop",
    description:
      "Download video from public Reddit posts and reddit.com video links. Save the available video or audio from your browser without an account.",
    eyebrow: "Reddit posts and hosted video",
    h1: "Download videos from Reddit",
    intro:
      "Paste the direct URL of a public Reddit post or hosted video. SavePop finds the media attached to that post and presents the available download choices.",
    chips: ["Reddit posts", "Reddit-hosted video", "reddit.com/video links"],
    formatsBadge: "MP4 video · Audio only · Muted video",
    outputPhrase: "MP4 video, audio-only or muted video",
    workbenchSubject: "public Reddit post",
    placeholder: "Paste a Reddit URL",
    step1Title: "Copy the Reddit link",
    step1Tip: "Open the post itself and copy its Share link rather than a subreddit or search page.",
    supportedLine: "SavePop supports public Reddit post URLs and direct Reddit-hosted video links.",
    limitationsLine:
      "Deleted posts, private communities, mature-content gates and externally embedded media may not be retrievable.",
    extraEditorials: [
      {
        h2: "Why Reddit videos lose their sound",
        paragraphs: [
          "Reddit stores the picture and the soundtrack of a hosted video as two separate files. Saving the video stream on its own, as many quick methods do, produces a silent clip. SavePop fetches both parts and combines them into one MP4, so the download plays with sound.",
          "If a clip still has no audio after downloading, the original upload was probably silent. Check the post on Reddit with the sound turned on.",
        ],
      },
      {
        h2: "Links that work",
        paragraphs: [
          "Use the address of the post itself. All of these forms point to one video:",
        ],
        bullets: [
          "reddit.com/r/{subreddit}/comments/{id}/… post links",
          "Short links from the app's Share > Copy link (reddit.com/r/…/s/…)",
          "old.reddit.com and new reddit.com addresses",
          "v.redd.it links that point directly at Reddit-hosted video",
        ],
      },
      {
        h2: "Crossposts and external videos",
        paragraphs: [
          "A crosspost usually points to the original post's video, which SavePop can read as long as that original is public. Posts that only link to YouTube, Streamable or another site are not Reddit-hosted video; open the linked page and use the matching SavePop tool instead.",
        ],
      },
    ],
    extraFaqs: [
      {
        q: "Will my Reddit download have sound?",
        a: "Yes, when the original post has audio. SavePop combines Reddit's separate video and audio streams into one MP4 so the file plays with sound.",
      },
      {
        q: "Can I download a Reddit video on iPhone?",
        a: "Tap Share > Copy link in the Reddit app, open SavePop in Safari, paste the link and press Download. Find the file in Files > Downloads and choose Save Video to add it to Photos.",
      },
      {
        q: "Can I download Reddit GIFs?",
        a: "Reddit-hosted GIF posts are stored as video, so SavePop saves them as MP4 files. Image-only posts are not supported.",
      },
      {
        q: "Do v.redd.it links work?",
        a: "Yes. Paste the v.redd.it address or the full post link; both identify the same Reddit-hosted video.",
      },
      {
        q: "Can I save only the audio from a Reddit video?",
        a: "Yes. Select Audio before downloading to extract the soundtrack as an audio file.",
      },
    ],
    updated: "2026-12-13",
  },
  {
    slug: "twitch-clip-downloader",
    name: "Twitch Clip Downloader",
    platform: "Twitch Clips",
    lowercase: "twitch clip",
    cardName: "Twitch Clips",
    category: "video",
    icon: "twitch",
    title: "Twitch Clip Downloader – Save Clips Online | SavePop",
    description:
      "Download public Twitch clips online. Paste a clip URL and save the available video or audio without installing an extension.",
    eyebrow: "Public Twitch clips",
    h1: "Download public Twitch clips",
    intro:
      "Save a public Twitch clip from its direct clip page. This tool is designed for clips rather than complete live streams or subscriber-only broadcasts.",
    chips: ["twitch.tv clips", "clips.twitch.tv"],
    formatsBadge: "MP4 video · Audio only · Muted video",
    outputPhrase: "MP4 video, audio-only or muted video",
    workbenchSubject: "public Twitch clip",
    placeholder: "Paste a Twitch clip URL",
    step1Title: "Copy the Twitch Clips link",
    step1Tip: "Use the clip Share menu and copy the clip URL, not the channel or live-stream address.",
    supportedLine: "Direct public Twitch clip links from twitch.tv and clips.twitch.tv are supported.",
    limitationsLine:
      "Full streams, subscriber-only videos, deleted clips and restricted broadcasts are not supported by this clip downloader.",
  },
  {
    slug: "vimeo-video-downloader",
    name: "Vimeo Video Downloader",
    platform: "Vimeo",
    lowercase: "vimeo",
    cardName: "Vimeo",
    category: "video",
    icon: "vimeo",
    title: "Vimeo Video Downloader – Save Public Videos | SavePop",
    description:
      "Download publicly accessible Vimeo videos online. Paste a Vimeo URL and save the available video or audio in your browser.",
    eyebrow: "Public Vimeo videos",
    h1: "Download public Vimeo videos",
    intro:
      "Use the direct Vimeo video URL to retrieve formats exposed by the public player. Password-protected links work only when the URL itself contains valid public access information.",
    chips: ["Vimeo videos", "Vimeo player links", "Public shared videos"],
    formatsBadge: "MP4 video · Audio only · Muted video",
    outputPhrase: "MP4 video, audio-only or muted video",
    workbenchSubject: "public Vimeo video",
    placeholder: "Paste a Vimeo URL",
    step1Title: "Copy the Vimeo link",
    step1Tip: "Copy the URL of the individual video rather than a channel, showcase or profile page.",
    supportedLine: "SavePop recognizes standard Vimeo pages, player links and publicly shared video URLs.",
    limitationsLine: "Private, domain-restricted, rental, DRM-protected or removed videos cannot be downloaded.",
  },
  {
    slug: "pinterest-video-downloader",
    name: "Pinterest Video Downloader",
    platform: "Pinterest",
    lowercase: "pinterest",
    cardName: "Pinterest",
    category: "video",
    icon: "pinterest",
    title: "Pinterest Video Downloader – Save Video Pins | SavePop",
    description:
      "Download public Pinterest video Pins online. Paste the Pin link to save its available video directly from your browser.",
    eyebrow: "Public video Pins",
    h1: "Download video Pins from Pinterest",
    intro:
      "Paste a direct link to a public video Pin. SavePop identifies the media on the Pin page and offers the available download result.",
    chips: ["Pinterest video Pins", "pinterest.com links", "pin.it links"],
    formatsBadge: "MP4 video · Audio only · Muted video",
    outputPhrase: "MP4 video, audio-only or muted video",
    workbenchSubject: "public Pinterest Pin",
    placeholder: "Paste a Pinterest URL",
    step1Title: "Copy the Pinterest link",
    step1Tip: "Open the individual Pin, choose Share, and copy that Pin's link instead of a board URL.",
    supportedLine: "Public video Pin pages and current Pinterest short links are supported.",
    limitationsLine:
      "Private boards, image-only Pins, deleted posts and links that require an account may not provide downloadable video.",
    extraEditorials: [
      {
        h2: "How to copy a Pinterest video link",
        paragraphs: [
          "Open the video Pin itself, not the board or search results it appears in. On the website, copy the address from the browser bar; it looks like pinterest.com/pin/1234567890. In the Pinterest app, tap the Share icon and choose Copy link, which gives a short pin.it address. Both forms work in SavePop.",
        ],
      },
      {
        h2: "Saving Pinterest videos on a phone",
        paragraphs: [
          "Paste the copied link into SavePop in your mobile browser and press Download. On iPhone the MP4 is saved to Files > Downloads, and Save Video moves it into Photos. On Android it appears in the Downloads folder and your gallery.",
        ],
      },
      {
        h2: "Video Pins, Idea Pins and image Pins",
        paragraphs: [
          "Pinterest mixes several Pin types. SavePop can save the video from a public video Pin and from video pages of multi-page Idea Pins when Pinterest exposes them as video. Image-only Pins and Pins that link out to another website have no Pinterest-hosted video to download.",
        ],
        bullets: [
          "Video Pin: downloads as MP4.",
          "Idea Pin with video: downloads the video Pinterest provides for that Pin.",
          "Image Pin or external link: nothing to download here; open the linked site instead.",
        ],
      },
      {
        h2: "Quality",
        paragraphs: [
          "Pinterest usually publishes video Pins in a few resolutions, often up to 720p or 1080p for recent uploads. SavePop offers the versions that the Pin exposes, so the result matches the original upload rather than exceeding it.",
        ],
      },
    ],
    extraFaqs: [
      {
        q: "Do pin.it short links work?",
        a: "Yes. Paste the pin.it link as copied from the Pinterest app. SavePop follows it to the full Pin page and finds the video.",
      },
      {
        q: "How do I download a Pinterest video on iPhone?",
        a: "Tap Share > Copy link on the Pin, open SavePop in Safari, paste the link and press Download. The file is saved to Files > Downloads; open it and choose Save Video to add it to Photos.",
      },
      {
        q: "Can I download Pinterest Idea Pins?",
        a: "When an Idea Pin contains video that Pinterest makes publicly available, SavePop can save it. Image pages inside an Idea Pin are not video and cannot be downloaded here.",
      },
      {
        q: "Why does SavePop say there is no video on my Pin?",
        a: "The Pin may be image-only, link to video hosted on another site, belong to a private board, or have been removed. Open the Pin while signed out to confirm the video plays there.",
      },
      {
        q: "Can I save the sound from a Pinterest video?",
        a: "Yes, when the video has an audio track. Select Audio before downloading to extract it.",
      },
    ],
    updated: "2026-12-13",
  },
  {
    slug: "snapchat-video-downloader",
    name: "Snapchat Video Downloader",
    platform: "Snapchat",
    lowercase: "snapchat",
    cardName: "Snapchat",
    category: "video",
    icon: "snapchat",
    title: "Snapchat Video Downloader for Spotlight & Stories | SavePop",
    description:
      "Download publicly shared Snapchat Spotlight videos and stories. Paste the public link and save the available media online.",
    eyebrow: "Spotlight and public stories",
    h1: "Download public Snapchat videos",
    intro:
      "Use a public Snapchat Spotlight or shared Story link. SavePop processes only media that can be opened publicly from the supplied URL.",
    chips: ["Snapchat Spotlight", "Public stories", "snapchat.com share links"],
    formatsBadge: "MP4 video · Audio only · Muted video",
    outputPhrase: "MP4 video, audio-only or muted video",
    workbenchSubject: "public Snapchat",
    placeholder: "Paste a Snapchat URL",
    step1Title: "Copy the Snapchat link",
    step1Tip: "Copy the share link for the exact Spotlight item or public Story while it is still available.",
    supportedLine: "Public Spotlight, Story and supported Snapchat share links can be processed.",
    limitationsLine: "Private Snaps, direct messages, friends-only stories and expired content are not accessible.",
  },
  {
    slug: "bluesky-video-downloader",
    name: "Bluesky Video Downloader",
    platform: "Bluesky",
    lowercase: "bluesky",
    cardName: "Bluesky",
    category: "video",
    icon: "bluesky",
    title: "Bluesky Video Downloader – Save Public Videos | SavePop",
    description:
      "Download video from public Bluesky posts. Paste a bsky.app post URL and save the available video or audio online.",
    eyebrow: "Public Bluesky posts",
    h1: "Download videos from Bluesky",
    intro:
      "Paste the direct bsky.app URL of a public post containing video. SavePop resolves the post and prepares its publicly available media.",
    chips: ["Bluesky posts", "bsky.app links"],
    formatsBadge: "MP4 video · Audio only · Muted video",
    outputPhrase: "MP4 video, audio-only or muted video",
    workbenchSubject: "public Bluesky post",
    placeholder: "Paste a Bluesky URL",
    step1Title: "Copy the Bluesky link",
    step1Tip: "Copy the URL for the individual post, not a profile, feed or search page.",
    supportedLine: "Direct public Bluesky post links containing hosted video are supported.",
    limitationsLine:
      "Deleted posts, blocked content, moderation-restricted media and posts without video cannot be downloaded.",
  },
  {
    slug: "bilibili-video-downloader",
    name: "Bilibili Video Downloader",
    platform: "Bilibili",
    lowercase: "bilibili",
    cardName: "Bilibili",
    category: "video",
    icon: "bilibili",
    title: "Bilibili Video Downloader – Save Videos Online | SavePop",
    description:
      "Download public Bilibili videos online. Paste a video URL, choose an available output and save it from your browser.",
    eyebrow: "Bilibili video links",
    h1: "Download public Bilibili videos",
    intro:
      "Use a standard Bilibili video page, supported short link or Bilibili TV URL. Available quality depends on the streams exposed for that video.",
    chips: ["bilibili.com videos", "b23.tv links", "Bilibili TV"],
    formatsBadge: "MP4 video · Audio only · Muted video",
    outputPhrase: "MP4 video, audio-only or muted video",
    workbenchSubject: "public Bilibili video",
    placeholder: "Paste a Bilibili URL",
    step1Title: "Copy the Bilibili link",
    step1Tip: "Copy the individual video's share link and keep the page or part information when it appears in the URL.",
    supportedLine: "Standard Bilibili video pages, supported short links and TV video URLs are recognized.",
    limitationsLine:
      "Login-only, paid, region-restricted, private or removed videos may not expose usable media streams.",
  },
  {
    slug: "dailymotion-video-downloader",
    name: "Dailymotion Video Downloader",
    platform: "Dailymotion",
    lowercase: "dailymotion",
    cardName: "Dailymotion",
    category: "video",
    icon: "dailymotion",
    title: "Dailymotion Video Downloader Online | SavePop",
    description:
      "Download public Dailymotion videos online. Paste the video URL and choose from the formats exposed by the source.",
    eyebrow: "Public Dailymotion videos",
    h1: "Download Dailymotion videos",
    intro:
      "Paste a direct Dailymotion video URL to retrieve its available public streams. Choose video, audio-only or muted output when available.",
    chips: ["dailymotion.com videos"],
    formatsBadge: "MP4 video · Audio only · Muted video",
    outputPhrase: "MP4 video, audio-only or muted video",
    workbenchSubject: "public Dailymotion video",
    placeholder: "Paste a Dailymotion URL",
    step1Title: "Copy the Dailymotion link",
    step1Tip: "Use the individual video URL rather than a creator profile, playlist or search page.",
    supportedLine: "Direct public Dailymotion video pages are supported.",
    limitationsLine: "Private, geo-restricted, age-restricted, protected or removed videos may not be available.",
  },
  {
    slug: "loom-video-downloader",
    name: "Loom Video Downloader",
    platform: "Loom",
    lowercase: "loom",
    cardName: "Loom",
    category: "video",
    icon: "loom",
    title: "Loom Video Downloader – Save Shared Recordings | SavePop",
    description:
      "Download publicly shared Loom recordings online. Paste a share or embed URL and save the available video file.",
    eyebrow: "Shared Loom recordings",
    h1: "Download shared Loom videos",
    intro:
      "Use a Loom share or embed link that can be viewed without signing in. SavePop retrieves the available recording as a video file.",
    chips: ["Loom share links", "Loom embed links"],
    formatsBadge: "MP4 video",
    outputPhrase: "MP4 video",
    workbenchSubject: "public Loom share",
    placeholder: "Paste a Loom URL",
    step1Title: "Copy the Loom link",
    step1Tip: "Copy the recording's Share link and confirm it opens in a signed-out browser window.",
    supportedLine: "Publicly viewable Loom share and embed URLs are supported.",
    limitationsLine: "Workspace-only, password-protected, deleted and owner-restricted recordings cannot be accessed.",
    videoOnly: true,
  },
  {
    slug: "newgrounds-downloader",
    name: "Newgrounds Downloader",
    platform: "Newgrounds",
    lowercase: "newgrounds",
    cardName: "Newgrounds",
    category: "audio",
    icon: "newgrounds",
    title: "Newgrounds Video & Audio Downloader | SavePop",
    description:
      "Download public Newgrounds video or audio pages. Paste a portal or audio link and save the available media online.",
    eyebrow: "Newgrounds video and audio",
    h1: "Download media from Newgrounds",
    intro:
      "SavePop supports public Newgrounds portal videos and audio-listen pages. Paste the exact media page to retrieve its available file.",
    chips: ["Newgrounds portal videos", "Newgrounds audio pages"],
    formatsBadge: "Video · Audio file",
    outputPhrase: "video or audio file",
    workbenchSubject: "public Newgrounds media",
    placeholder: "Paste a Newgrounds URL",
    step1Title: "Copy the Newgrounds link",
    step1Tip: "Open the individual video or audio entry and copy its full Newgrounds URL.",
    supportedLine: "Public portal/view video pages and audio/listen pages are supported.",
    limitationsLine: "Removed, unpublished, age-restricted or login-only submissions may not be available.",
  },
  {
    slug: "okru-video-downloader",
    name: "OK.ru Video Downloader",
    platform: "OK.ru",
    lowercase: "ok.ru",
    cardName: "OK.ru",
    category: "video",
    icon: "odnoklassniki",
    title: "OK.ru Video Downloader – Save Videos Online | SavePop",
    description:
      "Download publicly accessible OK.ru videos. Paste a video or embed URL and save the available video file online.",
    eyebrow: "Public OK.ru videos",
    h1: "Download public OK.ru videos",
    intro:
      "Use a direct OK.ru video page or embed link. SavePop checks the public source and returns the video format made available by that page.",
    chips: ["OK.ru videos", "OK.ru embed links"],
    formatsBadge: "Video file",
    outputPhrase: "video file",
    workbenchSubject: "public OK.ru video",
    placeholder: "Paste an OK.ru URL",
    step1Title: "Copy the OK.ru link",
    step1Tip: "Copy the individual video's URL rather than a profile, group or feed page.",
    supportedLine: "Direct OK.ru video and video-embed URLs are supported.",
    limitationsLine: "Private, login-only, region-restricted, protected or removed videos cannot be retrieved.",
    videoOnly: true,
  },
  {
    slug: "rutube-video-downloader",
    name: "Rutube Video Downloader",
    platform: "Rutube",
    lowercase: "rutube",
    cardName: "Rutube",
    category: "video",
    icon: "rutube",
    title: "Rutube Video Downloader for Videos & Shorts | SavePop",
    description:
      "Download public Rutube videos and Shorts online. Paste a supported Rutube URL and save the available media.",
    eyebrow: "Rutube videos and Shorts",
    h1: "Download Rutube videos and Shorts",
    intro:
      "Paste a direct Rutube video, Short or supported embed URL. SavePop retrieves the public media streams made available by the source.",
    chips: ["Rutube videos", "Rutube Shorts", "Rutube embeds"],
    formatsBadge: "MP4 video · Audio only · Muted video",
    outputPhrase: "MP4 video, audio-only or muted video",
    workbenchSubject: "public Rutube video",
    placeholder: "Paste a Rutube URL",
    step1Title: "Copy the Rutube link",
    step1Tip: "Use the exact video or Short page; retain any access key included in a legitimately shared URL.",
    supportedLine: "Public Rutube video, Shorts, embed and supported Yappy URLs are recognized.",
    limitationsLine: "Private links without a valid shared key, geo-restricted, protected and removed videos may fail.",
  },
  {
    slug: "soundcloud-downloader",
    name: "SoundCloud Downloader",
    platform: "SoundCloud",
    lowercase: "soundcloud",
    cardName: "SoundCloud",
    category: "audio",
    icon: "soundcloud",
    title: "SoundCloud Downloader – Save Public Audio | SavePop",
    description:
      "Download publicly accessible SoundCloud tracks online. Paste a track or supported share link and save the available audio file.",
    eyebrow: "Public SoundCloud tracks",
    h1: "Download public SoundCloud tracks",
    intro:
      "Paste a public SoundCloud track URL or supported share link. SavePop retrieves the audio made available for that track without requiring a SavePop account.",
    chips: ["SoundCloud tracks", "on.soundcloud.com links", "Private share links with a valid key"],
    formatsBadge: "Audio file · Configured audio format",
    outputPhrase: "audio file in your configured audio format",
    workbenchSubject: "public SoundCloud track",
    placeholder: "Paste a SoundCloud URL",
    step1Title: "Copy the SoundCloud link",
    step1Tip: "Copy the individual track's Share link rather than an artist profile, set or feed page.",
    supportedLine:
      "Public tracks and legitimately shared private-track URLs containing a valid access key are supported.",
    limitationsLine:
      "Deleted tracks, expired private-share keys, region restrictions and source playback limits can prevent access.",
    presetMode: "audio",
  },
  {
    slug: "streamable-video-downloader",
    name: "Streamable Video Downloader",
    platform: "Streamable",
    lowercase: "streamable",
    cardName: "Streamable",
    category: "video",
    icon: "streamable",
    title: "Streamable Video Downloader – Save Clips Online | SavePop",
    description:
      "Download public Streamable clips online. Paste a clip, embed or share URL and save the available video.",
    eyebrow: "Shared Streamable clips",
    h1: "Download Streamable video clips",
    intro:
      "Use a direct Streamable clip or embed link. SavePop identifies the public video and prepares the available download result.",
    chips: ["Streamable clips", "Embed links", "Shared video URLs"],
    formatsBadge: "MP4 video · Audio only · Muted video",
    outputPhrase: "MP4 video, audio-only or muted video",
    workbenchSubject: "public Streamable clip",
    placeholder: "Paste a Streamable URL",
    step1Title: "Copy the Streamable link",
    step1Tip: "Copy the link for the individual clip while it remains available on Streamable.",
    supportedLine: "Public Streamable clip, embed and supported share URLs are recognized.",
    limitationsLine: "Expired, deleted, private or password-protected clips cannot be retrieved.",
  },
  {
    slug: "tumblr-video-downloader",
    name: "Tumblr Video Downloader",
    platform: "Tumblr",
    lowercase: "tumblr",
    cardName: "Tumblr",
    category: "video",
    icon: "tumblr",
    title: "Tumblr Video Downloader – Save Public Posts | SavePop",
    description:
      "Download video from public Tumblr posts. Paste the post URL and save the available video or audio in your browser.",
    eyebrow: "Public Tumblr media posts",
    h1: "Download videos from Tumblr",
    intro:
      "Paste the URL of a public Tumblr post that contains media. SavePop resolves the post and offers the video or audio streams available from the source.",
    chips: ["Tumblr posts", "Public Tumblr blogs"],
    formatsBadge: "MP4 video · Audio only · Muted video",
    outputPhrase: "MP4 video, audio-only or muted video",
    workbenchSubject: "public Tumblr post",
    placeholder: "Paste a Tumblr URL",
    step1Title: "Copy the Tumblr link",
    step1Tip: "Open the individual post and copy its permalink instead of the blog homepage or dashboard URL.",
    supportedLine: "Public Tumblr post and blog-view URLs containing hosted media are supported.",
    limitationsLine:
      "Private blogs, deleted posts, login-only content and externally embedded media may not be retrievable.",
  },
  {
    slug: "vk-video-downloader",
    name: "VK Video Downloader",
    platform: "VK",
    lowercase: "vk",
    cardName: "VK",
    category: "video",
    icon: "vk",
    title: "VK Video Downloader – Save Public Videos & Clips | SavePop",
    description:
      "Download public VK videos and clips online. Paste a VK or VK Video URL and save the available video file.",
    eyebrow: "Public VK videos and clips",
    h1: "Download public VK videos and clips",
    intro:
      "Use a direct VK video, clip or supported VK Video URL. SavePop retrieves the video stream exposed by the public page.",
    chips: ["VK videos", "VK clips", "vkvideo.ru links"],
    formatsBadge: "Video file",
    outputPhrase: "video file",
    workbenchSubject: "public VK video",
    placeholder: "Paste a VK URL",
    step1Title: "Copy the VK link",
    step1Tip: "Copy the exact video or clip URL, including a legitimate access key when one is part of the shared link.",
    supportedLine: "Public VK video, clip and supported vkvideo.ru URLs are recognized.",
    limitationsLine: "Private, login-only, region-restricted, protected and deleted VK media cannot be downloaded.",
    videoOnly: true,
  },
  {
    slug: "twitter-gif-downloader",
    name: "Twitter GIF Downloader",
    platform: "X",
    lowercase: "x",
    cardName: "X GIFs",
    category: "video",
    icon: "x",
    title: "Twitter GIF Downloader – Save X GIFs as MP4 | SavePop",
    description:
      "Download GIFs from public X and Twitter posts. Paste the post link and save the animated clip as an MP4 file that plays on any device.",
    eyebrow: "Animated GIFs from public posts",
    h1: "Download GIFs from X and Twitter",
    intro:
      "X stores animated GIFs as short, silent video clips. Paste the link of a public post that contains a GIF and SavePop saves the clip as an MP4 that plays on phones, computers and in editing apps.",
    chips: ["X GIFs", "Twitter GIFs", "x.com and twitter.com links"],
    formatsBadge: "MP4 clip",
    outputPhrase: "MP4 clip",
    workbenchSubject: "public X post with a GIF",
    placeholder: "Paste an X post URL",
    step1Title: "Copy the post link",
    step1Tip: "Open the post that contains the GIF and copy its link from Share > Copy link or from the browser address bar.",
    supportedLine: "Public x.com and twitter.com posts that contain an animated GIF are supported.",
    limitationsLine:
      "GIFs in protected accounts, deleted posts, direct messages and posts that require a login cannot be downloaded.",
    videoOnly: true,
    extraEditorials: [
      {
        h2: "Why X GIFs download as MP4",
        paragraphs: [
          "When someone posts a GIF, X converts it into a small MP4 video and plays it on a loop. There is no original .gif file left on X to download, so the clip X serves is the best copy available. MP4 is also far smaller than the same animation as a .gif, and it keeps smoother colours.",
        ],
      },
      {
        h2: "Using the MP4 where a GIF is expected",
        paragraphs: [
          "Most messaging apps, social networks and slide tools accept MP4 clips directly and loop short ones automatically. If a service insists on a real .gif file, run the MP4 through any video-to-GIF converter; expect the .gif to be several times larger.",
        ],
        bullets: [
          "Reposting to X or another network: upload the MP4 as is.",
          "Chat apps and presentations: MP4 usually works and looks sharper.",
          "Forums or tools that only accept .gif: convert the MP4 after downloading.",
        ],
      },
    ],
    extraFaqs: [
      {
        q: "Can I get a .gif file instead of an MP4?",
        a: "X only stores GIFs as MP4 video, so SavePop saves the MP4. If you need a .gif, convert the downloaded clip with a video-to-GIF tool.",
      },
      {
        q: "Do GIF downloads from X have sound?",
        a: "No. GIFs on X are silent loops. If the post contains a regular video with sound, use the X video downloader instead.",
      },
      {
        q: "How do I save an X GIF on iPhone?",
        a: "Tap Share > Copy link on the post, paste it into SavePop in Safari and press Download. Open the file in Files > Downloads and choose Save Video to add it to Photos, where it plays as a loop.",
      },
      {
        q: "Can I download GIFs from replies?",
        a: "Yes, if the reply is public. Open the reply on its own so the address ends in /status/ followed by its number, copy that link and paste it into SavePop.",
      },
    ],
    updated: "2026-12-13",
  },
  {
    slug: "facebook-reels-downloader",
    name: "Facebook Reels Downloader",
    platform: "Facebook",
    lowercase: "facebook reel",
    cardName: "Facebook Reels",
    category: "video",
    icon: "facebook",
    title: "Facebook Reels Downloader – Save Public Reels | SavePop",
    description:
      "Download public Facebook Reels online. Paste the Reel link, then save the vertical video, its audio or a muted copy from your browser.",
    eyebrow: "Public Facebook Reels",
    h1: "Download Facebook Reels",
    intro:
      "Paste the link of a public Facebook Reel and SavePop prepares the vertical video for your device. Keep the full Reel, extract its audio or save a muted copy.",
    chips: ["Facebook Reels", "facebook.com/reel links", "fb.watch links"],
    formatsBadge: "MP4 video · Audio only · Muted video",
    outputPhrase: "MP4 video, audio-only or muted video",
    workbenchSubject: "public Facebook Reel",
    placeholder: "Paste a Facebook Reel URL",
    step1Title: "Copy the Reel link",
    step1Tip: "In the Facebook app tap Share on the Reel and choose Copy link; on the web, copy the facebook.com/reel/ address.",
    supportedLine: "Public facebook.com/reel/ links and fb.watch short links to Reels are supported.",
    limitationsLine:
      "Reels shared only with friends, posted in private groups, limited by audience settings or removed cannot be downloaded.",
    extraEditorials: [
      {
        h2: "Reels compared with regular Facebook videos",
        paragraphs: [
          "Reels are short vertical videos made for phones, so downloads are usually 9:16 MP4 files that are quick to save. Longer horizontal videos from Pages and profiles work the same way; the Facebook video downloader covers those links in more detail.",
        ],
      },
      {
        h2: "Saving a Reel on a phone",
        paragraphs: [
          "Copy the Reel link, open SavePop in Safari or Chrome, paste it and press Download. On iPhone the file is saved to Files > Downloads, where Save Video moves it into Photos. On Android it lands in Downloads and shows up in your gallery.",
        ],
      },
      {
        h2: "Keeping just the sound",
        paragraphs: [
          "Choose Audio before downloading to save only the soundtrack, for example a voice-over you recorded. Music in Reels often belongs to its artists, so only reuse audio you have permission to use.",
        ],
      },
    ],
    extraFaqs: [
      {
        q: "How do I download a Facebook Reel on iPhone?",
        a: "Tap Share > Copy link on the Reel, paste it into SavePop in Safari and press Download. Open the file in Files > Downloads and choose Save Video to add it to Photos.",
      },
      {
        q: "Can I download Facebook Reels in HD?",
        a: "SavePop offers the qualities Facebook publishes for the Reel. Most Reels are available in HD when they were uploaded in HD.",
      },
      {
        q: "Does the download include the music?",
        a: "Yes. Auto keeps the Reel's audio, including music. Choose Mute for a silent copy or Audio for the soundtrack alone.",
      },
      {
        q: "Can I download a Reel that was shared from Instagram?",
        a: "Yes, if it is public on Facebook. You can also use the Instagram Reels downloader with the original Instagram link.",
      },
    ],
    updated: "2026-12-13",
  },
  {
    slug: "instagram-reels-downloader",
    name: "Instagram Reels Downloader",
    platform: "Instagram",
    lowercase: "instagram reel",
    cardName: "Instagram Reels",
    category: "video",
    icon: "instagram",
    title: "Instagram Reels Downloader – Save Public Reels | SavePop",
    description:
      "Download public Instagram Reels online. Paste the Reel link and save the video, its audio or a muted copy in your browser with no login.",
    eyebrow: "Public Instagram Reels",
    h1: "Download Instagram Reels",
    intro:
      "Paste the link of a Reel from a public Instagram account and SavePop prepares it for your device. Save the full Reel, extract its audio or keep a muted copy, without signing in.",
    chips: ["Instagram Reels", "instagram.com/reel links", "Public accounts"],
    formatsBadge: "MP4 video · Audio only · Muted video",
    outputPhrase: "MP4 video, audio-only or muted video",
    workbenchSubject: "public Instagram Reel",
    placeholder: "Paste an Instagram Reel URL",
    step1Title: "Copy the Reel link",
    step1Tip: "In Instagram tap the Share icon on the Reel and choose Copy link, or copy the instagram.com/reel/ address on the web.",
    supportedLine: "Public instagram.com/reel/ links, and instagram.com/p/ links that open a Reel, are supported for public accounts.",
    limitationsLine:
      "Reels from private accounts, Close Friends content, Stories, removed Reels and posts that require a login cannot be downloaded.",
    extraEditorials: [
      {
        h2: "Saving a Reel on iPhone or Android",
        paragraphs: [
          "Copy the Reel link, open SavePop in Safari or Chrome, paste it and press Download. On iPhone the MP4 is saved to Files > Downloads; open it and choose Save Video to add it to Photos. On Android it appears in your Downloads folder and gallery.",
        ],
      },
      {
        h2: "Saving the audio from a Reel",
        paragraphs: [
          "Choose Audio before downloading to keep only the soundtrack, such as your own voice-over or a tutorial's narration. Licensed music in Reels belongs to its rights holders, so reuse it only where you have permission.",
        ],
      },
      {
        h2: "Reels, posts and Stories",
        paragraphs: [
          "This page is for Reels. Regular video posts from public accounts work in the Instagram video downloader. Stories are not supported, because Instagram only shows them to signed-in users.",
        ],
      },
    ],
    extraFaqs: [
      {
        q: "How do I download an Instagram Reel on iPhone?",
        a: "Tap Share > Copy link on the Reel, open SavePop in Safari, paste the link and press Download. The file is saved to Files > Downloads; open it and choose Save Video to move it into Photos.",
      },
      {
        q: "Can I download Reels from a private account?",
        a: "No. SavePop only processes Reels that anyone can view without signing in, so private accounts and Close Friends content are not available.",
      },
      {
        q: "Can I download Instagram Stories here?",
        a: "No. Instagram shows Stories only to signed-in users, and SavePop does not log in to Instagram.",
      },
      {
        q: "Does the downloaded Reel include the music?",
        a: "Yes. Auto keeps the Reel's audio. Choose Mute for a silent copy or Audio to save the soundtrack on its own.",
      },
    ],
    updated: "2026-12-13",
  },
];

function standardTool(p: StandardPlatform): Tool {
  const steps: [ToolStep, ToolStep, ToolStep] = [
    { title: p.step1Title, text: p.step1Tip },
    {
      title: "Paste it into SavePop",
      text: `Use the complete public URL so SavePop can identify the ${p.lowercase} media.`,
    },
    {
      title: "Choose and download",
      text: p.videoOnly
        ? "Select an available video option and save the prepared file."
        : "Select an available video or audio option and save the prepared file.",
    },
  ];
  const features: [ToolFeature, ToolFeature, ToolFeature] = [
    { title: "Supported public links", text: p.supportedLine },
    {
      title: "Useful output choices",
      text: `Save the available ${p.outputPhrase} without installing a browser extension.`,
    },
    { title: "Clear limitations", text: p.limitationsLine },
  ];
  const editorials: ToolEditorial[] = [
    {
      h2: `Which ${p.platform} links work?`,
      paragraphs: [`${p.supportedLine} ${p.step1Tip}`],
    },
    {
      h2: `Why ${/^[AEIOX]/.test(p.platform) ? "an" : "a"} ${p.platform} download may fail`,
      paragraphs: [p.limitationsLine],
      bullets: [
        "Confirm the exact media opens without signing in.",
        "Copy a fresh link from the original post or media page.",
        "Retry later if the source has temporarily changed its delivery system.",
      ],
    },
  ];
  const faqs: ToolFaq[] = [
    {
      q: `Can I download public ${p.platform} media?`,
      a: `${p.supportedLine} Paste the direct public URL above to see the formats currently available.`,
    },
    {
      q: `Can I save ${p.platform} audio only?`,
      a: p.videoOnly
        ? "This source is offered as a video download. A separate audio-only result is not available for this service."
        : "Yes, when the source includes a usable audio track. Select Audio before starting the download.",
    },
    {
      q: `Can SavePop access private ${p.platform} content?`,
      a: `No. ${p.limitationsLine}`,
    },
  ];
  return {
    slug: p.slug,
    name: p.name,
    cardName: p.cardName,
    cardLine: p.eyebrow,
    cardFormats: p.formatsBadge,
    category: p.category,
    icon: p.icon,
    title: p.title,
    description: p.description,
    eyebrow: p.eyebrow,
    h1: p.h1,
    intro: p.intro,
    chips: p.chips,
    formatsBadge: p.formatsBadge,
    workbenchLead: `Paste a ${p.workbenchSubject} URL. Choose the result below, then press Download.`,
    placeholder: p.placeholder,
    presetMode: p.presetMode ?? "auto",
    videoOnly: p.videoOnly,
    steps,
    features,
    editorials: [...editorials, ...(p.extraEditorials ?? [])],
    faqs: [...faqs, ...(p.extraFaqs ?? [])],
    updated: p.updated,
  };
}

/* -------------------------------------------------------------------------- */
/* Exports                                                                    */
/* -------------------------------------------------------------------------- */

export const TOOLS: Tool[] = [...flagships, ...standardPlatforms.map(standardTool)];

export function getTool(slug: string): Tool | undefined {
  return TOOLS.find((t) => t.slug === slug);
}

/** Homepage "Popular download tools" card order (spec §7.1 B). */
export const HOME_POPULAR: string[] = [
  "youtube-video-downloader",
  "facebook-video-downloader",
  "instagram-video-downloader",
  "tiktok-video-downloader",
  "youtube-playlist-downloader",
  "youtube-to-mp3",
];

/** /tools video card order (spec §7.2 + Reels and GIF pages, 24 cards). */
export const VIDEO_INDEX_ORDER: string[] = [
  "video-downloader",
  "youtube-video-downloader",
  "youtube-playlist-downloader",
  "facebook-video-downloader",
  "facebook-reels-downloader",
  "instagram-video-downloader",
  "instagram-reels-downloader",
  "tiktok-video-downloader",
  "twitter-video-downloader",
  "twitter-gif-downloader",
  "reddit-video-downloader",
  "twitch-clip-downloader",
  "vimeo-video-downloader",
  "pinterest-video-downloader",
  "snapchat-video-downloader",
  "bluesky-video-downloader",
  "bilibili-video-downloader",
  "dailymotion-video-downloader",
  "loom-video-downloader",
  "okru-video-downloader",
  "rutube-video-downloader",
  "streamable-video-downloader",
  "tumblr-video-downloader",
  "vk-video-downloader",
];

/** /tools audio card order (spec §7.2, 5 cards). */
export const AUDIO_INDEX_ORDER: string[] = [
  "youtube-to-mp3",
  "soundcloud-downloader",
  "newgrounds-downloader",
  "youtube-playlist-downloader",
  "video-downloader",
];

export function toolsBySlugs(slugs: string[]): Tool[] {
  return slugs.map((s) => {
    const t = getTool(s);
    if (!t) throw new Error(`Unknown tool slug: ${s}`);
    return t;
  });
}
