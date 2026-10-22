# YouTube downloads on a VPS

Playlist analysis only lists videos. It can succeed even when YouTube refuses
individual video extraction from the processing server. A healthy `/api/status`
confirms that yt-dlp and FFmpeg are installed; it does not test access to YouTube.

## Confirmed deployment failure

On 18 October 2026 (Asia/Colombo), the supplied playlist
`https://www.youtube.com/watch?v=WIGN6QfUd68&list=PLIQkscP1qZBM` returned 37 entries
on both the local instance and `https://savepop.online`. Preparing the first video
succeeded locally, but the VPS returned `PRIVATE` in about 1.6 seconds. A second
public YouTube video also returned `PRIVATE` from the VPS.

Running yt-dlp directly on the VPS revealed the actual error:

```text
ERROR: [youtube] WIGN6QfUd68: Sign in to confirm you’re not a bot.
```

This is a YouTube anti-bot challenge affecting requests from the VPS. The previous
error mapper matched “sign in” and mislabeled it as private media. The updated
mapper returns `BOT_CHECK`, and the playlist displays the reason beside each
failed item. This diagnostic fix does not remove YouTube's server-side challenge.

The VPS operator also tested `--force-ipv4` and received the same bot challenge.
Forcing IPv4 is therefore not a solution for this deployment.

## Check the processing server

Run these commands from the deployed Compose project:

```sh
docker compose exec -T savepop yt-dlp --version
docker compose exec -T savepop yt-dlp --js-runtimes node --no-playlist --skip-download 'https://www.youtube.com/watch?v=WIGN6QfUd68'
docker compose logs --tail=100 savepop
```

The updated app logs the processing stage and classified failure code. It does
not log full source URLs, command arguments, cookies, or signed media URLs.

The instance operator must resolve source access before downloads can succeed.
Use a working processing network, either by moving the worker or configuring an
outbound proxy. YouTube may challenge a new proxy too; verify the actual download
before choosing a provider or enabling it for the site.

Do not give this public API your personal YouTube account cookies. A shared
authenticated extractor could expose account-only media to visitors. SavePop
does not add account cookie support.

The [official yt-dlp guide](https://github.com/yt-dlp/yt-dlp/wiki/PO-Token-Guide)
also recommends the mobile web client with a PO-token provider for playback
compatibility. However, the [featured provider's documentation](https://github.com/Brainicism/bgutil-ytdlp-pot-provider#verification)
explicitly says tokens do not remove IP-based login restrictions. Installing a
token provider alone is not a confirmed fix for this VPS challenge.

Changing playlist selection, video quality, or reverse-proxy timeouts will not
resolve this particular challenge. Keep yt-dlp current for extractor compatibility,
but an update alone is not a guaranteed fix for a challenged server.

## Set up an outbound proxy

Keep the website on the existing VPS. `YOUTUBE_PROXY_URL` routes YouTube metadata
and media requests through the configured proxy; other platforms retain their
current routing. The application uses the same proxy for both stages and does
not retry directly if the proxy fails. It is configured by the operator, never
by a visitor's API request.

1. Obtain a trial endpoint from a provider that permits YouTube video traffic.
   Prefer HTTP CONNECT and a stable or sticky exit IP for the entire download.
   Changing the IP between metadata and media requests can invalidate media URLs.
   Compare bandwidth prices for long playlists: the first supplied video was
   about 147 MB at the locally available quality. No provider is guaranteed to
   work without testing it from the VPS.
2. Copy the updated project files to the VPS, including
   `docker-compose.youtube-proxy.yml` and `.env.youtube-proxy.example`.
3. Create the private configuration file:

   ```sh
   cp .env.youtube-proxy.example .env.youtube-proxy
   chmod 600 .env.youtube-proxy
   nano .env.youtube-proxy
   ```

   Replace the example URL with the provider's endpoint and credentials:

   ```dotenv
   YOUTUBE_PROXY_URL=http://USERNAME:PASSWORD@PROXY_HOST:PORT
   ```

   URL-encode special characters in the username and password, such as `@` as
   `%40`. Use the provider's sticky-session credentials if applicable. The private
   file is ignored by Git and excluded from Docker's build context. Keep it on
   the server; it must not be added to browser code, logs, or a public repository.

4. Test a complete short public download in a temporary container. This works
   with the existing SavePop image and does not replace the running service:

   ```sh
   docker compose -f docker-compose.yml -f docker-compose.youtube-proxy.yml run --rm --no-deps savepop sh -c \
     'yt-dlp --ignore-config --proxy "$YOUTUBE_PROXY_URL" --js-runtimes node --no-playlist --no-warnings --no-progress --socket-timeout 20 --retries 1 -f "bv*[height<=360]+ba/b[height<=360]" --merge-output-format mp4 --remux-video mp4 -o "/tmp/proxy-check.%(ext)s" "https://www.youtube.com/watch?v=jNQXAC9IVRw" && ffprobe -v error -show_entries format=duration,size -of json /tmp/proxy-check.mp4'
   ```

   Success means yt-dlp finishes the download and FFprobe reports a nonzero
   duration and size. Metadata alone is not enough. If this still reports a bot
   challenge, the endpoint has not solved the problem; ask the provider for a
   working endpoint or use another processing network. Do not enable the proxy
   for the site based only on a successful connection test.

5. After the test succeeds, deploy the updated app with the optional override:

   ```sh
   docker compose -f docker-compose.yml -f docker-compose.youtube-proxy.yml up -d --build savepop
   ```

   Reopen the supplied playlist and download one selected video first. Keep both
   Compose files in subsequent update commands while using this configuration.

HTTP(S), `socks5`, and `socks5h` proxy URLs are supported. HTTP CONNECT has the
broadest downloader compatibility. SOCKS may not work with external FFmpeg
download paths. Proxy credentials in environment variables and process arguments
are accessible to administrators of the server; the app does not return or log
them. Avoid verbose/debug commands when sharing diagnostic output.

To remove the optional proxy configuration:

```sh
docker compose -f docker-compose.yml up -d --force-recreate savepop
```

This restores the original direct connection, including any YouTube challenge
that still affects it. None of the proxy setup steps have been performed on the
VPS as part of the local code changes.

## Other deployment errors

- `GATEWAY`: a proxy returned an HTTP 502/503/504/522/524 response without an API
  error. Check the application service and proxy/CDN timeouts. This differs from
  the fast HTTP 422 rejection confirmed above.
- `ENGINE_UNAVAILABLE`: a required executable is missing from the image/runtime.
- `STORAGE_FULL`: temporary storage or its quota is exhausted. The default
  Compose setup stores prepared files in a RAM-backed `/tmp` with a 6 GB limit.
- `PROXY_CONFIG`: the configured outbound proxy URL is invalid.
- `PROXY_UNAVAILABLE`: the outbound proxy rejected authentication or failed to
  establish a connection. Check its endpoint, credentials, and subscription.
- `FETCH` or `NOT_FOUND`: a prepared file could not be transferred or expired.
  Multiple application replicas require the preparation and file request to reach
  the same process because download tokens and staged files are instance-local.

Run the offline error regressions with `node scripts/test-download-errors.mjs`.
