import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import Link from 'next/link';
import './globals.css';

export const metadata: Metadata = {
  title: 'LenGentic',
  description: 'Agent Observability & Decision Intelligence Platform',
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>
        <nav className="topnav" aria-label="Main">
          <Link href="/" className="brand">
            LenGentic
          </Link>
          <Link href="/">Dashboard</Link>
          <Link href="/runs">Runs</Link>
          <Link href="/recommendations">Recommendations</Link>
        </nav>
        <main>{children}</main>
      </body>
    </html>
  );
}
