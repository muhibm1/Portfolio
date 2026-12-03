import { Link } from 'react-router';
import ContactFooter from '../components/ContactFooter';

/** The page for any address the site does not serve, including an unknown case-study slug. */
export default function NotFoundPage() {
  return (
    <>
      <main>
        <div className="st-band">
          <div className="st-wrap">
            <h1>Page not found</h1>
            <p className="st-band-lead">There is no page at this address.</p>
            <div className="st-band-actions">
              <Link to="/" className="st-btn st-btn-light">
                Back to home
              </Link>
              <Link to="/work" className="st-btn st-btn-ghost">
                Browse all work
              </Link>
            </div>
          </div>
        </div>
      </main>
      <ContactFooter />
    </>
  );
}
