import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Breadcrumbs, type Crumb } from "@/components/Breadcrumbs";
import { ABOUT_TABS, getAboutTab } from "@/lib/about";
import { buildMetadata } from "@/lib/meta";

export const dynamic = "force-static";
export const dynamicParams = false;

export function generateStaticParams() {
  return ABOUT_TABS.map((t) => ({ tab: t.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ tab: string }>;
}): Promise<Metadata> {
  const { tab } = await params;
  const about = getAboutTab(tab);
  if (!about) return {};
  return buildMetadata({
    title: about.title,
    description: about.description,
    path: `/about/${about.slug}`,
  });
}

/** Render **bold** markers and [label](/path) links from the content file. */
function RichText({ text }: { text: string }) {
  const parts = text.split(/(\*\*[^*]+\*\*|\[[^\]]+\]\(\/[^)]+\))/g);
  return (
    <>
      {parts.map((part, i) => {
        if (part.startsWith("**") && part.endsWith("**")) {
          return <strong key={i}>{part.slice(2, -2)}</strong>;
        }
        const link = part.match(/^\[([^\]]+)\]\((\/[^)]+)\)$/);
        if (link) {
          return (
            <Link key={i} href={link[2]}>
              {link[1]}
            </Link>
          );
        }
        return part;
      })}
    </>
  );
}

export default async function AboutPage({ params }: { params: Promise<{ tab: string }> }) {
  const { tab } = await params;
  const about = getAboutTab(tab);
  if (!about) notFound();

  const crumbs: Crumb[] = [
    { name: "Home", path: "/" },
    { name: "About", path: "/about/general" },
    { name: about.label },
  ];

  return (
    <>
      <Breadcrumbs crumbs={crumbs} selfPath={`/about/${about.slug}`} withJsonLd />
      <div className="container app-page" style={{ maxWidth: 760, paddingTop: 24 }}>
        <nav className="sub-nav" aria-label="About sections">
          {ABOUT_TABS.map((t) => (
            <Link
              key={t.slug}
              href={`/about/${t.slug}`}
              className="btn"
              aria-current={t.slug === about.slug ? "page" : undefined}
              {...(t.slug === about.slug ? { "data-active": "true" } : {})}
            >
              {t.label}
            </Link>
          ))}
        </nav>
        <h1>{about.h1}</h1>
        {about.sections.map((section) => (
          <section key={section.h3}>
            <h3>{section.h3}</h3>
            {section.paragraphs?.map((p) => (
              <p key={p.slice(0, 32)}>
                <RichText text={p} />
              </p>
            ))}
            {section.bullets ? (
              <ul>
                {section.bullets.map((b) => (
                  <li key={b}>{b}</li>
                ))}
              </ul>
            ) : null}
            {section.after?.map((p) => (
              <p key={p.slice(0, 32)}>
                <RichText text={p} />
              </p>
            ))}
          </section>
        ))}
      </div>
    </>
  );
}
