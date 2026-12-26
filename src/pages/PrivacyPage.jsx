import { useSyncExternalStore } from 'react';
import { portfolioData } from '../data/portfolioData';
import { onCountingChange, setCounting, turnedOffHere } from '../visitCounter';

/** The /privacy page: what the site counts, and a switch that stops counting this browser. */
export default function PrivacyPage() {
  const { privacyPage } = portfolioData.home;
  // The prerendered markup cannot know this browser's choice, so it always starts as "on".
  const off = useSyncExternalStore(onCountingChange, turnedOffHere, () => false);

  return (
    <main className="st-page st-about-page">
      <h1>{privacyPage.heading}</h1>
      {privacyPage.paragraphs.map((paragraph) => (
        <p key={paragraph}>{paragraph}</p>
      ))}
      <div>
        <button type="button" className="st-pill" onClick={() => setCounting(off)}>
          {off ? privacyPage.turnOn : privacyPage.turnOff}
        </button>
      </div>
      <p role="status">{off ? privacyPage.offNote : ''}</p>
    </main>
  );
}
