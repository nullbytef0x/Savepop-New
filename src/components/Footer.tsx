import Link from "next/link";
import { FOOTER_TAGLINE, NOT_AFFILIATED, PERMISSION_LINE } from "@/lib/site";
import { LogoMark } from "./Logo";

export function Footer() {
  return (
    <footer className="site-footer">
      <div className="container">
        <div className="footer-grid">
          <div className="footer-brand">
            <Link href="/" className="brand" aria-label="SavePop home">
              <LogoMark size={36} />
              <span className="brand-word">SavePop</span>
            </Link>
            <p className="footer-tagline">{FOOTER_TAGLINE}</p>
          </div>
          <nav aria-labelledby="footer-video">
            <h2 id="footer-video">Video tools</h2>
            <ul>
              <li><Link href="/tools/youtube-video-downloader">YouTube downloader</Link></li>
              <li><Link href="/tools/facebook-video-downloader">Facebook downloader</Link></li>
              <li><Link href="/tools/instagram-video-downloader">Instagram downloader</Link></li>
              <li><Link href="/tools/tiktok-video-downloader">TikTok downloader</Link></li>
            </ul>
          </nav>
          <nav aria-labelledby="footer-more">
            <h2 id="footer-more">More tools</h2>
            <ul>
              <li><Link href="/tools/youtube-playlist-downloader">Playlist downloader</Link></li>
              <li><Link href="/tools/youtube-to-mp3">YouTube to MP3</Link></li>
              <li><Link href="/tools">All download tools</Link></li>
              <li><Link href="/remux">Local remux</Link></li>
            </ul>
          </nav>
          <nav aria-labelledby="footer-help">
            <h2 id="footer-help">Help &amp; project</h2>
            <ul>
              <li><Link href="/guides">Download guides</Link></li>
              <li><Link href="/about/privacy">Privacy</Link></li>
              <li><Link href="/about/terms">Terms &amp; ethics</Link></li>
            </ul>
          </nav>
        </div>
        <div className="footer-fine">
          <span>{NOT_AFFILIATED}</span>
          <span>{PERMISSION_LINE}</span>
        </div>
      </div>
    </footer>
  );
}
