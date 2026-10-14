# Download verification

Recorded on 12–13 October 2026 (UTC). Application: http://localhost:3000.

All 24 tool routes were exercised through the live application API. The current fixture list contains 63 URL/mode cases: their latest recorded results are **63 passed** (including 1 expected rejection), **0 failed**, and **0 untested**. These results combine dated runs across the fixes; they are not a single all-green run of the final build.

**Safari downloads were confirmed for 24 of 24 tools.** All remaining browser flows were completed after Safari control was restored on 13 October. Browser results and API results are recorded separately.

The production Docker image was rebuilt and the application restarted on 13 October. Next.js build, TypeScript checks, five extractor regression tests, script syntax checks, and `git diff --check` passed. `/api/status` reports a healthy engine (`yt-dlp 2026.10.10.233141`) with ffmpeg available.

## Changes and verified behavior

- Mute now explicitly removes audio, including sources that offer only a combined audio/video file. Facebook, TikTok, Streamable, and YouTube muted output passed stream checks; Facebook was retested on the final build.
- Failed conversion or download no longer returns an original video, incomplete fragment set, or separate intermediate audio/video files as a successful result. Only outputs reported after successful yt-dlp postprocessing are registered. The silent Facebook Reel returns `NO_AUDIO`; ordinary Facebook audio and YouTube MP3 return audio-only files.
- Yappy now reads the current `videoLinks` schema. The corrected app downloaded an H264/AAC video instead of only its soundtrack, and passed another live retest after rebuilding.
- Newgrounds audio now uses its public `audio/load` endpoint. Schema handling and plugin discovery pass regression tests. After the earlier Newgrounds Guard block cleared, both the corrected audio download and the portal video completed through Safari and passed media inspection.
- Browser-compatible HTTP transport is scoped to affected source hosts. Alternative public formats are checked after selected transfer/access failures; failed split-stream IDs are excluded from a transfer retry. The final Bilibili default-quality sample completed as a 60,558,225-byte H264/AAC file. This successful transfer does not establish that the new alternative-format retry was exercised.
- The live test script transfers each complete prepared file, validates headers/size, and inspects codecs and duration with ffprobe. Cases run sequentially and results are saved after each case.

## Tool coverage

The API column counts the latest result for each current fixture. A passed Safari row confirms the listed browser flow, not every variant or every output setting.

| Tool | Latest API fixture results | Safari evidence |
| --- | --- | --- |
| [General video](http://localhost:3000/tools/video-downloader) | 1/1 passed | Passed: public-video |
| [YouTube video](http://localhost:3000/tools/youtube-video-downloader) | 4/4 passed | Passed: Shorts |
| [YouTube playlist](http://localhost:3000/tools/youtube-playlist-downloader) | 2/2 passed | Passed: MP4 ZIP (two selected entries), MP3 ZIP (one selected entry) |
| [YouTube MP3](http://localhost:3000/tools/youtube-to-mp3) | 2/2 passed | Passed: MP3 |
| [Facebook](http://localhost:3000/tools/facebook-video-downloader) | 7/7 passed | Passed: video, Reel, Mute |
| [Instagram](http://localhost:3000/tools/instagram-video-downloader) | 3/3 passed | Passed: Reel |
| [TikTok](http://localhost:3000/tools/tiktok-video-downloader) | 3/3 passed | Passed: video |
| [X / Twitter](http://localhost:3000/tools/twitter-video-downloader) | 2/2 passed | Passed: post |
| [Reddit](http://localhost:3000/tools/reddit-video-downloader) | 2/2 passed | Passed: post |
| [Twitch](http://localhost:3000/tools/twitch-clip-downloader) | 2/2 passed | Passed: clip |
| [Vimeo](http://localhost:3000/tools/vimeo-video-downloader) | 2/2 passed | Passed: video (360p preference) |
| [Pinterest](http://localhost:3000/tools/pinterest-video-downloader) | 3/3 passed | Passed: video Pin |
| [Snapchat](http://localhost:3000/tools/snapchat-video-downloader) | 3/3 passed | Passed: Spotlight |
| [Bluesky](http://localhost:3000/tools/bluesky-video-downloader) | 1/1 passed | Passed: post |
| [Bilibili](http://localhost:3000/tools/bilibili-video-downloader) | 4/4 passed | Passed: video (1080p preference) |
| [Dailymotion](http://localhost:3000/tools/dailymotion-video-downloader) | 1/1 passed | Passed: video |
| [Loom](http://localhost:3000/tools/loom-video-downloader) | 2/2 passed | Passed: share link |
| [Newgrounds](http://localhost:3000/tools/newgrounds-downloader) | 2/2 passed | Passed: audio/listen, portal/view video |
| [OK.ru](http://localhost:3000/tools/okru-video-downloader) | 2/2 passed | Passed: video |
| [Rutube / Yappy](http://localhost:3000/tools/rutube-video-downloader) | 4/4 passed | Passed: Rutube video |
| [SoundCloud](http://localhost:3000/tools/soundcloud-downloader) | 3/3 passed | Passed: track |
| [Streamable](http://localhost:3000/tools/streamable-video-downloader) | 3/3 passed | Passed: clip |
| [Tumblr](http://localhost:3000/tools/tumblr-video-downloader) | 2/2 passed | Passed: post |
| [VK](http://localhost:3000/tools/vk-video-downloader) | 3/3 passed | Passed: video |

## Source availability and coverage limits

- **Newgrounds:** both public audio and portal URLs returned HTTP 403/NG Guard during earlier checks. The final Safari and API checks downloaded both files successfully after source access recovered. No personal session or cookies were used. The earlier failures remain recorded in the local reports.
- **Bilibili:** source access was intermittent. Standard and TV URLs downloaded at 360p on 12 October, then failed with DNS/timeouts on 13 October. Earlier 1080p transfers repeatedly truncated; the final default-quality sample completed successfully in 272 seconds. The table records the most recent standard/TV/short-link retests. One successful transfer does not establish consistent source availability.
- **Safari:** All tool browser checks passed. Playlist API checks analyze the list and download two selected entries; browser ZIP checks are recorded separately below.
- **Snapchat:** Spotlight and a saved public Story/Highlight were downloaded. Expiring 24-hour Story links were not separately verified.
- Public links can expire or change restrictions. Replaced samples included an expired TikTok share, a stale Snapchat Spotlight, unavailable/DRM Vimeo videos, an unrelated Bilibili short link, and a region-restricted SoundCloud share. The current input URLs are listed below; replacing a stale sample is not an extractor fix.
- Live cases generally request 360p/H264 and MP3 at 128 kbps where applicable. `default-quality` requests 1080p. Source availability can change the delivered resolution. Other resolutions, codecs, subtitle options, private/account-only media, and every possible URL spelling are not certified by these checks.

## URL-by-URL evidence

Times are UTC; older rows without individual timestamps use the run start plus recorded case durations. An expected `NO_AUDIO` rejection counts as a correct behavior check, not a downloaded file. Raw local reports are in ignored `tmp/platform-*.json` files.

| Tool / variant | Input URL | Latest check (UTC) | Result / file evidence |
| --- | --- | --- | --- |
| Bilibili / primary | [URL](https://www.bilibili.com/video/BV1G94y1v7VX) | 2026-10-13 17:21:01 | PASS — h264+aac, 178.84s, 10,252,965 bytes |
| Bilibili / tv | [URL](https://www.bilibili.tv/en/video/2045730385) | 2026-10-13 17:21:36 | PASS — h264+aac, 108.23s, 6,077,524 bytes |
| Bilibili / short-link | [URL](https://b23.tv/BV1G94y1v7VX) | 2026-10-13 17:21:49 | PASS — h264+aac, 178.84s, 10,252,966 bytes |
| Bilibili / default-quality | [URL](https://www.bilibili.com/video/BV1G94y1v7VX) | 2026-10-13 17:15:37 | PASS — h264+aac, 178.84s, 60,558,225 bytes |
| Bluesky / primary | [URL](https://bsky.app/profile/bsky.app/post/3lg5g64vptc23) | 2026-10-13 17:06:00 | PASS — h264, 14.33s, 2,103,562 bytes |
| Dailymotion / primary | [URL](https://www.dailymotion.com/video/x9wrb0g) | 2026-10-12 20:14:04 | PASS — h264+aac, 161.84s, 8,754,095 bytes |
| Facebook / primary | [URL](https://www.facebook.com/facebook/videos/10153231379946729/) | 2026-10-12 20:14:12 | PASS — h264+aac, 74.31s, 5,388,428 bytes |
| Facebook / reel | [URL](https://www.facebook.com/reel/1195289147628387) | 2026-10-12 20:14:16 | PASS — h264, 9.57s, 623,568 bytes |
| Facebook / watch | [URL](https://www.facebook.com/watch/?v=10153231379946729) | 2026-10-12 20:14:19 | PASS — h264+aac, 74.31s, 5,388,420 bytes |
| Facebook / short-link | [URL](https://fb.watch/7lhKTEuki9/) | 2026-10-12 20:31:42 | PASS — vp9+aac, 60.16s, 891,549 bytes |
| Facebook / mute | [URL](https://www.facebook.com/facebook/videos/10153231379946729/) | 2026-10-13 17:13:30 | PASS — h264, 74.31s, 4,168,288 bytes |
| Facebook / audio | [URL](https://www.facebook.com/facebook/videos/10153231379946729/) | 2026-10-13 17:14:24 | PASS — mp3, 74.30s, 1,190,252 bytes |
| Facebook / silent-reel-audio | [URL](https://www.facebook.com/reel/1195289147628387) | 2026-10-13 17:14:49 | PASS — expected NO_AUDIO; no download |
| Instagram / primary | [URL](https://www.instagram.com/reel/DWm0UOZgVVf/) | 2026-10-12 20:14:33 | PASS — h264+aac, 66.66s, 5,479,804 bytes |
| Instagram / post | [URL](https://www.instagram.com/p/BQ0eAlwhDrw/) | 2026-10-12 20:14:39 | PASS — h264, 4.00s, 42,283 bytes |
| Instagram / reel-alternate | [URL](https://www.instagram.com/reel/Chunk8-jurw/) | 2026-10-12 20:14:47 | PASS — h264, 4.97s, 919,239 bytes |
| Loom / primary | [URL](https://www.loom.com/share/43d05f362f734614a2e81b4694a3a523) | 2026-10-12 20:14:52 | PASS — h264+aac, 27.04s, 9,276,741 bytes |
| Loom / embed | [URL](https://www.loom.com/embed/43d05f362f734614a2e81b4694a3a523) | 2026-10-12 20:15:04 | PASS — h264+aac, 27.04s, 9,276,741 bytes |
| Newgrounds / primary | [URL](https://www.newgrounds.com/audio/listen/549479) | 2026-10-13 18:52:14 | PASS — mp3, 142.39s, 4,557,786 bytes |
| Newgrounds / portal-video | [URL](https://www.newgrounds.com/portal/view/689400) | 2026-10-13 18:52:21 | PASS — h264+aac, 934.98s, 495,918,755 bytes |
| OK.ru / primary | [URL](https://ok.ru/video/1977834146394) | 2026-10-12 20:16:13 | PASS — h264+aac, 235.43s, 18,915,396 bytes |
| OK.ru / embed | [URL](https://ok.ru/videoembed/1484130554189) | 2026-10-12 20:16:24 | PASS — h264+mp3, 56.32s, 1,651,090 bytes |
| Pinterest / primary | [URL](https://www.pinterest.com/pin/344173596552840227/) | 2026-10-12 20:16:31 | PASS — h264+aac, 170.02s, 12,300,490 bytes |
| Pinterest / video-pin | [URL](https://www.pinterest.com/pin/1084663891475263837/) | 2026-10-12 20:16:41 | PASS — h264+aac, 15.04s, 1,310,495 bytes |
| Pinterest / short-link | [URL](https://pin.it/5RNR5E4PX) | 2026-10-12 20:31:49 | PASS — h264+aac, 34.60s, 3,280,582 bytes |
| Reddit / primary | [URL](https://www.reddit.com/r/videos/comments/6rrwyj/that_small_heart_attack/) | 2026-10-12 20:16:47 | PASS — h264+aac, 11.84s, 2,328,297 bytes |
| Reddit / hosted-video | [URL](https://v.redd.it/zv89llsvexdz) | 2026-10-13 17:12:52 | PASS — h264+aac, 11.84s, 2,328,297 bytes |
| Rutube / Yappy / primary | [URL](https://rutube.ru/video/befe3c59a7f7ed9f99fb98eb27b69f12/) | 2026-10-13 17:06:55 | PASS — h264+aac, 189.87s, 4,377,661 bytes |
| Rutube / Yappy / embed | [URL](https://rutube.ru/play/embed/befe3c59a7f7ed9f99fb98eb27b69f12) | 2026-10-13 16:52:59 | PASS — h264+aac, 189.87s, 4,377,665 bytes |
| Rutube / Yappy / shorts | [URL](https://rutube.ru/shorts/befe3c59a7f7ed9f99fb98eb27b69f12/) | 2026-10-13 16:53:47 | PASS — h264+aac, 189.87s, 4,377,665 bytes |
| Rutube / Yappy / yappy | [URL](https://yappy.media/video/47fea6d8586f48d1a0cf96a7342aabd2) | 2026-10-13 17:08:34 | PASS — h264+aac, 59.67s, 17,768,748 bytes |
| Snapchat / primary | [URL](https://www.snapchat.com/@urochester/spotlight/W7_EDlXWTBiXAEEniNoMPwAAYZ3dib3V4ZGRwAZtFRxp-AZtFRxpHAAAAAQ) | 2026-10-12 20:17:40 | PASS — h264+aac, 17.33s, 1,389,834 bytes |
| Snapchat / spotlight | [URL](https://www.snapchat.com/spotlight/W7_EDlXWTBiXAEEniNoMPwAAYZ3dib3V4ZGRwAZtFRxp-AZtFRxpHAAAAAQ) | 2026-10-12 20:17:46 | PASS — h264+aac, 17.33s, 1,389,817 bytes |
| Snapchat / saved-story | [URL](https://www.snapchat.com/@nasa/highlight/7479819b-d2de-44ff-a394-8db45a27c8d6) | 2026-10-13 17:12:07 | PASS — h264+aac, 47.61s, 3,594,732 bytes |
| SoundCloud / primary | [URL](https://soundcloud.com/forss/flickermood) | 2026-10-12 20:17:53 | PASS — mp3, 213.90s, 3,424,392 bytes |
| SoundCloud / shared-test-track | [URL](https://soundcloud.com/jaimemf/youtube-dl-test-video-a-y-baw/s-8Pjrp) | 2026-10-12 20:18:01 | PASS — mp3, 9.87s, 159,363 bytes |
| SoundCloud / short-link | [URL](https://on.soundcloud.com/sD8TUJtdFZodthYxA4) | 2026-10-13 17:20:41 | PASS — mp3, 61.07s, 978,576 bytes |
| Streamable / primary | [URL](https://streamable.com/moo) | 2026-10-12 20:18:05 | PASS — h264+aac, 12.01s, 3,045,063 bytes |
| Streamable / embed | [URL](https://streamable.com/e/moo) | 2026-10-12 20:18:09 | PASS — h264+aac, 12.01s, 3,045,065 bytes |
| Streamable / mute | [URL](https://streamable.com/moo) | 2026-10-12 20:18:12 | PASS — h264, 12.01s, 2,843,793 bytes |
| TikTok / primary | [URL](https://www.tiktok.com/@scout2015/video/6718335390845095173) | 2026-10-12 20:18:15 | PASS — h264+aac, 10.50s, 2,953,268 bytes |
| TikTok / short-link | [URL](https://vm.tiktok.com/ZGdC6pj5J/) | 2026-10-12 20:32:00 | PASS — hevc+mp3, 173.53s, 6,300,770 bytes |
| TikTok / mute | [URL](https://www.tiktok.com/@scout2015/video/6718335390845095173) | 2026-10-12 20:18:22 | PASS — h264, 10.47s, 2,859,776 bytes |
| Tumblr / primary | [URL](https://www.tumblr.com/catasters/773242233446154240) | 2026-10-12 20:18:27 | PASS — h264+aac, 11.43s, 2,508,935 bytes |
| Tumblr / blog-post | [URL](https://catasters.tumblr.com/post/773242233446154240) | 2026-10-12 20:18:33 | PASS — h264+aac, 11.43s, 2,508,936 bytes |
| Twitch / primary | [URL](https://clips.twitch.tv/FaintLightGullWholeWheat) | 2026-10-13 17:09:46 | PASS — h264+aac, 32.10s, 16,299,623 bytes |
| Twitch / channel-clip | [URL](https://www.twitch.tv/xqc/clip/CulturedAmazingKuduDatSheffy-TiZ_-ixAGYR3y2Uy) | 2026-10-12 20:18:41 | PASS — h264+aac, 60.07s, 6,015,745 bytes |
| X / Twitter / primary | [URL](https://x.com/SpaceX/status/1732824684683784516) | 2026-10-12 20:18:44 | PASS — h264+aac, 114.37s, 4,806,174 bytes |
| X / Twitter / twitter-domain | [URL](https://twitter.com/SpaceX/status/1732824684683784516) | 2026-10-12 20:18:48 | PASS — h264+aac, 114.37s, 4,806,180 bytes |
| General video / public-video | [URL](https://www.youtube.com/watch?v=jNQXAC9IVRw) | 2026-10-12 20:18:51 | PASS — h264+aac+bin_data, 19.00s, 633,632 bytes |
| Vimeo / primary | [URL](https://vimeo.com/1084537) | 2026-10-12 20:18:55 | PASS — h264+aac, 596.52s, 66,979,616 bytes |
| Vimeo / player | [URL](https://player.vimeo.com/video/1084537) | 2026-10-12 20:19:12 | PASS — h264+aac, 596.52s, 66,979,616 bytes |
| VK / primary | [URL](https://vk.com/video205387401_165548505) | 2026-10-12 20:19:19 | PASS — h264+aac, 9.73s, 974,334 bytes |
| VK / vkvideo-domain | [URL](https://vkvideo.ru/video205387401_165548505) | 2026-10-12 20:19:28 | PASS — h264+aac, 9.73s, 974,338 bytes |
| VK / clip | [URL](https://vk.com/clip30014565_456240946) | 2026-10-12 20:19:43 | PASS — h264+aac, 22.93s, 2,873,670 bytes |
| YouTube playlist / primary | [URL](https://www.youtube.com/playlist?list=PL59FEE129ADFF2B12) | 2026-10-12 20:19:53 | PASS — 2 selected entries downloaded |
| YouTube playlist / watch-with-list | [URL](https://www.youtube.com/watch?v=jNQXAC9IVRw&list=PL59FEE129ADFF2B12) | 2026-10-12 20:20:03 | PASS — 2 selected entries downloaded |
| YouTube MP3 / primary | [URL](https://www.youtube.com/watch?v=jNQXAC9IVRw) | 2026-10-13 17:15:17 | PASS — mp3, 19.01s, 306,039 bytes |
| YouTube MP3 / shorts | [URL](https://www.youtube.com/shorts/BGQWPY4IigY) | 2026-10-12 20:20:17 | PASS — mp3, 14.34s, 230,934 bytes |
| YouTube video / primary | [URL](https://www.youtube.com/watch?v=jNQXAC9IVRw) | 2026-10-12 20:20:21 | PASS — h264+aac+bin_data, 19.00s, 633,632 bytes |
| YouTube video / shorts | [URL](https://www.youtube.com/shorts/BGQWPY4IigY) | 2026-10-12 20:20:26 | PASS — vp9+opus, 14.36s, 531,349 bytes |
| YouTube video / short-link | [URL](https://youtu.be/jNQXAC9IVRw) | 2026-10-12 20:32:10 | PASS — h264+aac+bin_data, 19.00s, 633,632 bytes |
| YouTube video / mute | [URL](https://www.youtube.com/watch?v=jNQXAC9IVRw) | 2026-10-12 20:20:34 | PASS — h264, 18.93s, 432,370 bytes |

## Resumed Safari evidence

The following flows were submitted through Safari using the installed computer-use controller. Successful files were visible in Safari Downloads and were then inspected on disk. Playlist ZIPs passed CRC checks and contained the selected playable media. The video-quality preference was restored to 1080p after the Vimeo test. No AppleScript or WebDriver UI control was used for these download tests.

| Tool / flow | Input URL | Observed (UTC) | Browser result |
| --- | --- | --- | --- |
| General video / public-video | [URL](https://www.youtube.com/watch?v=jNQXAC9IVRw) | 2026-10-13 17:55:09 | PASS — Me at the zoo.mp4; 633,632 bytes |
| YouTube playlist / MP4 ZIP (two selected entries) | [URL](https://www.youtube.com/playlist?list=PL59FEE129ADFF2B12) | 2026-10-13 17:59:14 | PASS — Test Playlist.zip; 38,333,324 bytes |
| YouTube playlist / MP3 ZIP (one selected entry) | [URL](https://www.youtube.com/playlist?list=PL59FEE129ADFF2B12) | 2026-10-13 18:00:58 | PASS — Test Playlist-2.zip; 1,250,147 bytes |
| Vimeo / video (360p preference) | [URL](https://vimeo.com/1084537) | 2026-10-13 18:10:19 | PASS — Big Buck Bunny.mp4; 66,979,616 bytes |
| Bilibili / video (1080p preference) | [URL](https://www.bilibili.com/video/BV1G94y1v7VX) | 2026-10-13 18:46:52 | PASS — BV北京23秋冬大秀，明星比秀场精彩？.mp4; 60,558,225 bytes |
| Newgrounds / audio/listen | [URL](https://www.newgrounds.com/audio/listen/549479) | 2026-10-13 18:49:56 | PASS — B7 - BusMode.mp3; 4,557,786 bytes |
| Newgrounds / portal/view video | [URL](https://www.newgrounds.com/portal/view/689400) | 2026-10-13 18:52:14 | PASS — ZTV News Episode 8.mp4; 495,918,755 bytes |

## Reproduce

```sh
docker compose up -d --build
docker compose exec -T savepop /opt/ytdlp/bin/python < scripts/test-extractors.py
node scripts/test-platforms.mjs http://localhost:3000
node scripts/test-platforms.mjs --only=facebook-video-downloader --case=mute,audio,silent-reel-audio
node scripts/test-platforms.mjs --case=short-link --report=tmp/short-links.json
```

Requires ffprobe on the host. Use `--samples=fixtures.json` for fresh public share URLs. All fixture inputs are in [`scripts/platform-samples.mjs`](../scripts/platform-samples.mjs). The API test harness is [`scripts/test-platforms.mjs`](../scripts/test-platforms.mjs).
