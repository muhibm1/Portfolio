import { portfolioData } from '../data/portfolioData';

/** The /about page behind "More about me". A placeholder until the owner writes it. */
export default function AboutPage() {
  const { aboutPage } = portfolioData.home;

  return (
    <main className="st-page st-about-page">
      <h1>{aboutPage.heading}</h1>
      <p>{aboutPage.text}</p>
    </main>
  );
}
