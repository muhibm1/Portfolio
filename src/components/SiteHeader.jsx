import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router';
import { portfolioData } from '../data/portfolioData';

// The same three links on every page. Experience lives on the home page; Contact is the footer
// of whichever page is open.
const LINKS = [
  { label: 'Case studies', to: '/work' },
  { label: 'Experience', to: '/#experience' },
  { label: 'Contact', href: '#contact' },
];

/**
 * The header on every page: name and title on the left (a link to About), the three links in the
 * centre and a GitHub link on the right. It is clear over the blue band at the top of each page and turns solid once the page
 * scrolls. Its height is published as --headh so that band can sit underneath it.
 */
export default function SiteHeader() {
  const { personal } = portfolioData;
  const headerRef = useRef(null);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const header = headerRef.current;
    const publishHeight = () => {
      document.documentElement.style.setProperty('--headh', `${header.offsetHeight}px`);
    };
    const onScroll = () => setScrolled(window.scrollY > 8);

    publishHeight();
    onScroll();
    window.addEventListener('resize', publishHeight);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('resize', publishHeight);
      window.removeEventListener('scroll', onScroll);
    };
  }, []);

  return (
    <header ref={headerRef} className="st-head" data-scrolled={scrolled}>
      <div className="st-wrap st-head-row">
        <Link to="/#about" className="st-who">
          <b>{personal.name}</b>
          <span>{personal.headerEyebrow}</span>
        </Link>

        <nav aria-label="Main" className="st-links">
          {LINKS.map((link) =>
            link.to ? (
              <Link key={link.label} to={link.to}>
                {link.label}
              </Link>
            ) : (
              <a key={link.label} href={link.href}>
                {link.label}
              </a>
            ),
          )}
        </nav>

        <a href={personal.github} className="st-gh" target="_blank" rel="noopener noreferrer">
          GitHub
        </a>
      </div>
    </header>
  );
}
