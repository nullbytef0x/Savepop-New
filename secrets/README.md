# Operator secrets

Files in this directory are mounted read-only into the container at `/secrets`
and are **never** committed to git or baked into the Docker image.

## cookies.txt — fixing YouTube's "Sign in to confirm you're not a bot"

When YouTube challenges the server's IP, yt-dlp needs account cookies
(the fix documented in the yt-dlp wiki). Place a **Netscape-format**
`cookies.txt` here:

```
secrets/cookies.txt
```

It is picked up on the next request — no rebuild or restart required.
`GET /api/status` reports `"cookies": true` once the file is seen. Each
yt-dlp run works on a private temporary copy, so this file is never
modified and concurrent downloads cannot corrupt it.

### How to export the file

1. Use a **throwaway / secondary Google account** — never your main one.
   Automated traffic can get an account flagged; that is a risk you accept
   by installing cookies.
2. Open a **private/incognito** browser window, sign in to youtube.com,
   and open a video.
3. Export cookies for youtube.com with a trusted exporter extension (e.g.
   "Get cookies.txt LOCALLY") in Netscape format — or from another machine
   with yt-dlp: `yt-dlp --cookies-from-browser chrome --cookies cookies.txt -s <any-youtube-url>`.
4. **Close the private window without logging out**, then copy the file here.
   (Logging out or keeping the session open in a browser invalidates the
   exported session cookies faster.)
5. Refresh the file whenever YouTube downloads start failing with the
   robot-check error again.

Cookies in this jar are only sent to their matching domains, so a file that
also contains cookies for other supported sites works the same way.
