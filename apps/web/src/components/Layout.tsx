import type { ReactNode } from 'react';
import { Link } from 'react-router';

interface LayoutProps {
  children: ReactNode;
}

export function Layout({ children }: LayoutProps) {
  return (
    <>
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <header className="site-header">
        <Link className="site-name" to="/" aria-label="Overclocked home">
          OVERCLOCKED
        </Link>
        <nav className="site-nav" aria-label="Main navigation">
          <ul>
            <li>
              <a href="/#tour">Tour</a>
            </li>
            <li>
              <a href="/#band">Band</a>
            </li>
            <li>
              <a href="/#albums">Albums</a>
            </li>
          </ul>
        </nav>
      </header>
      {children}
      <footer>
        <span>Overclocked</span>
        <nav aria-label="Legal">
          <a href="/privacy">Privacy</a>
          {' · '}
          <a href="/terms">Terms</a>
        </nav>
      </footer>
    </>
  );
}
