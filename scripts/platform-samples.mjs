// Public examples from yt-dlp tests, the original smoke suite, and public share pages.
// Variants are explicit so one successful URL cannot hide a failing link type.
const primary = [
  { slug: "youtube-video-downloader", mode: "auto", url: "https://www.youtube.com/watch?v=jNQXAC9IVRw" },
  { slug: "youtube-to-mp3", mode: "audio", url: "https://www.youtube.com/watch?v=jNQXAC9IVRw", mp3: true },
  { slug: "youtube-playlist-downloader", playlist: true, url: "https://www.youtube.com/playlist?list=PL59FEE129ADFF2B12" },
  { slug: "facebook-video-downloader", mode: "auto", url: "https://www.facebook.com/facebook/videos/10153231379946729/" },
  { slug: "instagram-video-downloader", mode: "auto", url: "https://www.instagram.com/reel/DWm0UOZgVVf/" },
  { slug: "tiktok-video-downloader", mode: "auto", url: "https://www.tiktok.com/@scout2015/video/6718335390845095173" },
  { slug: "twitter-video-downloader", mode: "auto", url: "https://x.com/SpaceX/status/1732824684683784516" },
  { slug: "reddit-video-downloader", mode: "auto", url: "https://www.reddit.com/r/videos/comments/6rrwyj/that_small_heart_attack/" },
  { slug: "twitch-clip-downloader", mode: "auto", url: "https://clips.twitch.tv/FaintLightGullWholeWheat" },
  { slug: "vimeo-video-downloader", mode: "auto", url: "https://vimeo.com/1084537" },
  { slug: "pinterest-video-downloader", mode: "auto", url: "https://www.pinterest.com/pin/344173596552840227/" },
  { slug: "snapchat-video-downloader", mode: "auto", url: "https://www.snapchat.com/@urochester/spotlight/W7_EDlXWTBiXAEEniNoMPwAAYZ3dib3V4ZGRwAZtFRxp-AZtFRxpHAAAAAQ" },
  { slug: "bluesky-video-downloader", mode: "auto", url: "https://bsky.app/profile/bsky.app/post/3lg5g64vptc23" },
  { slug: "bilibili-video-downloader", mode: "auto", url: "https://www.bilibili.com/video/BV1G94y1v7VX" },
  { slug: "dailymotion-video-downloader", mode: "auto", url: "https://www.dailymotion.com/video/x9wrb0g" },
  { slug: "loom-video-downloader", mode: "auto", url: "https://www.loom.com/share/43d05f362f734614a2e81b4694a3a523" },
  { slug: "newgrounds-downloader", mode: "auto", url: "https://www.newgrounds.com/audio/listen/549479" },
  { slug: "okru-video-downloader", mode: "auto", url: "https://ok.ru/video/1977834146394" },
  { slug: "rutube-video-downloader", mode: "auto", url: "https://rutube.ru/video/befe3c59a7f7ed9f99fb98eb27b69f12/" },
  { slug: "soundcloud-downloader", mode: "audio", url: "https://soundcloud.com/forss/flickermood" },
  { slug: "streamable-video-downloader", mode: "auto", url: "https://streamable.com/moo" },
  { slug: "tumblr-video-downloader", mode: "auto", url: "https://www.tumblr.com/catasters/773242233446154240" },
  { slug: "vk-video-downloader", mode: "auto", url: "https://vk.com/video205387401_165548505" },
];

export const SAMPLES = primary.map(s => ({ ...s, variant: "primary", expect: s.mode === "audio" || s.slug === "newgrounds-downloader" ? "audio" : "video" }));
const add = (slug, variant, url, extra = {}) => SAMPLES.push({ slug, variant, url, mode: "auto", expect: "video", ...extra });
add("video-downloader", "public-video", "https://www.youtube.com/watch?v=jNQXAC9IVRw");
add("youtube-video-downloader", "shorts", "https://www.youtube.com/shorts/BGQWPY4IigY");
add("youtube-video-downloader", "short-link", "https://youtu.be/jNQXAC9IVRw");
add("youtube-video-downloader", "mute", "https://www.youtube.com/watch?v=jNQXAC9IVRw", { mode: "mute", expect: "mute" });
add("youtube-to-mp3", "shorts", "https://www.youtube.com/shorts/BGQWPY4IigY", { mode: "audio", expect: "audio", mp3: true });
add("youtube-playlist-downloader", "watch-with-list", "https://www.youtube.com/watch?v=jNQXAC9IVRw&list=PL59FEE129ADFF2B12", { playlist: true });
add("facebook-video-downloader", "reel", "https://www.facebook.com/reel/1195289147628387");
add("facebook-video-downloader", "watch", "https://www.facebook.com/watch/?v=10153231379946729");
add("facebook-video-downloader", "short-link", "https://fb.watch/7lhKTEuki9/");
add("facebook-video-downloader", "mute", "https://www.facebook.com/facebook/videos/10153231379946729/", { mode: "mute", expect: "mute" });
add("facebook-video-downloader", "audio", "https://www.facebook.com/facebook/videos/10153231379946729/", { mode: "audio", expect: "audio" });
add("facebook-video-downloader", "silent-reel-audio", "https://www.facebook.com/reel/1195289147628387", { mode: "audio", expectedError: "NO_AUDIO" });
add("instagram-video-downloader", "post", "https://www.instagram.com/p/BQ0eAlwhDrw/");
add("instagram-video-downloader", "reel-alternate", "https://www.instagram.com/reel/Chunk8-jurw/");
add("tiktok-video-downloader", "short-link", "https://vm.tiktok.com/ZGdC6pj5J/");
add("tiktok-video-downloader", "mute", "https://www.tiktok.com/@scout2015/video/6718335390845095173", { mode: "mute", expect: "mute" });
add("twitter-video-downloader", "twitter-domain", "https://twitter.com/SpaceX/status/1732824684683784516");
add("reddit-video-downloader", "hosted-video", "https://v.redd.it/zv89llsvexdz");
add("twitch-clip-downloader", "channel-clip", "https://www.twitch.tv/xqc/clip/CulturedAmazingKuduDatSheffy-TiZ_-ixAGYR3y2Uy");
add("vimeo-video-downloader", "player", "https://player.vimeo.com/video/1084537");
add("pinterest-video-downloader", "video-pin", "https://www.pinterest.com/pin/1084663891475263837/");
add("pinterest-video-downloader", "short-link", "https://pin.it/5RNR5E4PX");
add("snapchat-video-downloader", "spotlight", "https://www.snapchat.com/spotlight/W7_EDlXWTBiXAEEniNoMPwAAYZ3dib3V4ZGRwAZtFRxp-AZtFRxpHAAAAAQ");
add("snapchat-video-downloader", "saved-story", "https://www.snapchat.com/@nasa/highlight/7479819b-d2de-44ff-a394-8db45a27c8d6");
add("bilibili-video-downloader", "tv", "https://www.bilibili.tv/en/video/2045730385");
add("bilibili-video-downloader", "short-link", "https://b23.tv/BV1G94y1v7VX");
add("bilibili-video-downloader", "default-quality", "https://www.bilibili.com/video/BV1G94y1v7VX", { options: { videoQuality: "1080" } });
add("loom-video-downloader", "embed", "https://www.loom.com/embed/43d05f362f734614a2e81b4694a3a523");
add("newgrounds-downloader", "portal-video", "https://www.newgrounds.com/portal/view/689400");
add("okru-video-downloader", "embed", "https://ok.ru/videoembed/1484130554189");
add("rutube-video-downloader", "embed", "https://rutube.ru/play/embed/befe3c59a7f7ed9f99fb98eb27b69f12");
add("rutube-video-downloader", "shorts", "https://rutube.ru/shorts/befe3c59a7f7ed9f99fb98eb27b69f12/");
add("rutube-video-downloader", "yappy", "https://yappy.media/video/47fea6d8586f48d1a0cf96a7342aabd2");
add("soundcloud-downloader", "shared-test-track", "https://soundcloud.com/jaimemf/youtube-dl-test-video-a-y-baw/s-8Pjrp", { mode: "audio", expect: "audio" });
add("soundcloud-downloader", "short-link", "https://on.soundcloud.com/sD8TUJtdFZodthYxA4", { mode: "audio", expect: "audio" });
add("streamable-video-downloader", "embed", "https://streamable.com/e/moo");
add("streamable-video-downloader", "mute", "https://streamable.com/moo", { mode: "mute", expect: "mute" });
add("tumblr-video-downloader", "blog-post", "https://catasters.tumblr.com/post/773242233446154240");
add("vk-video-downloader", "vkvideo-domain", "https://vkvideo.ru/video205387401_165548505");
add("vk-video-downloader", "clip", "https://vk.com/clip30014565_456240946");
SAMPLES.sort((a, b) => a.slug.localeCompare(b.slug));
