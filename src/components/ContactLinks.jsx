import { Link } from 'react-router';
import { portfolioData } from '../data/portfolioData';

/** LinkedIn, GitHub and email, in that order, then the privacy page. Used by the bottom bar and the phone home page. */
export default function ContactLinks({ className }) {
  const { personal } = portfolioData;

  return (
    <div className={className}>
      <a href={personal.linkedin} target="_blank" rel="noopener noreferrer">
        LinkedIn
      </a>
      <a href={personal.github} target="_blank" rel="noopener noreferrer">
        GitHub
      </a>
      <a href={`mailto:${personal.email}`}>Email</a>
      <Link to="/privacy">Privacy</Link>
    </div>
  );
}
