import Link from "next/link";
import { abs } from "@/lib/site";
import { JsonLd } from "./JsonLd";

export interface Crumb {
  name: string;
  /** Site-relative path; the last crumb may omit it. */
  path?: string;
}

export function breadcrumbJsonLd(crumbs: Crumb[], selfPath: string) {
  return {
    "@type": "BreadcrumbList",
    itemListElement: crumbs.map((c, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: c.name,
      item: abs(c.path ?? selfPath),
    })),
  };
}

export function Breadcrumbs({
  crumbs,
  selfPath,
  withJsonLd = false,
}: {
  crumbs: Crumb[];
  selfPath: string;
  /** Set when the page does not already embed the BreadcrumbList in a @graph. */
  withJsonLd?: boolean;
}) {
  return (
    <>
      <nav className="breadcrumbs container" aria-label="Breadcrumb">
        <ol>
          {crumbs.map((c, i) => {
            const last = i === crumbs.length - 1;
            return (
              <li key={c.name} aria-current={last ? "page" : undefined}>
                {last || !c.path ? c.name : <Link href={c.path}>{c.name}</Link>}
              </li>
            );
          })}
        </ol>
      </nav>
      {withJsonLd ? (
        <JsonLd
          data={{ "@context": "https://schema.org", ...breadcrumbJsonLd(crumbs, selfPath) }}
        />
      ) : null}
    </>
  );
}
