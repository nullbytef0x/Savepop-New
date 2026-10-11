import Link from "next/link";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Page Not Found | SavePop",
  robots: { index: false, follow: false },
};

export default function NotFound() {
  return (
    <section className="error-page container">
      <img src="/mascot/question.svg" alt="" width={96} height={96} />
      <h1>page not found</h1>
      <p className="section-sub" style={{ margin: "0 auto 8px" }}>
        The link may be outdated or mistyped. Every download tool is one tap away.
      </p>
      <div className="error-actions">
        <Link href="/" className="btn btn-active">
          Go to the downloader
        </Link>
        <Link href="/tools" className="btn">
          Browse all tools
        </Link>
        <Link href="/guides" className="btn">
          Read the guides
        </Link>
      </div>
    </section>
  );
}
