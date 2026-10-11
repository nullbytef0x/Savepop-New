import Link from "next/link";
import { LogoMark } from "./Logo";
import { NavTabs } from "./NavTabs";

export function Header() {
  return (
    <header className="site-header">
      <div className="container">
        <Link href="/" className="brand" aria-label="SavePop home">
          <LogoMark size={40} />
          <span className="brand-word">SavePop</span>
        </Link>
        <NavTabs />
      </div>
    </header>
  );
}
