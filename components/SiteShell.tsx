import Link from "next/link";
import type { ReactNode } from "react";

export function SiteShell({ children }: { children: ReactNode }) {
  return (
    <>
      <header className="site-header">
        <Link className="brand" href="/">
          Story of Your Life
        </Link>
        <nav aria-label="Main navigation">
          <Link href="/posts">Posts</Link>
          <Link href="/admin">Admin</Link>
        </nav>
      </header>
      <main>{children}</main>
      <footer className="site-footer">
        <p>Private family archive for nagenodtwo.com.</p>
      </footer>
    </>
  );
}
