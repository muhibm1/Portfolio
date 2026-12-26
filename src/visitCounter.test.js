import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { clickTarget, pagePath, setCounting, startCounting } from './visitCounter';

const LIVE = { host: 'muhibm1.github.io' };
let stop = () => {};
let sent;

beforeEach(() => {
  sent = [];
  navigator.sendBeacon = (url, body) => sent.push(JSON.parse(body));
  localStorage.clear();
  document.body.innerHTML = '';
  document.title = 'start';
  window.history.replaceState(null, '', '/Portfolio/');
});

afterEach(() => {
  stop();
  delete navigator.sendBeacon;
  delete navigator.globalPrivacyControl;
  vi.useRealTimers();
});

describe('visit counter', () => {
  it('sends a page view, then another when the route changes, without the query', async () => {
    stop = startCounting('/Portfolio', LIVE);
    window.history.pushState(null, '', '/Portfolio/work/agentops/?name=someone');
    document.title = 'AgentOps';
    await vi.waitFor(() => expect(sent.filter((event) => event.kind === 'view')).toHaveLength(2));

    expect(sent.map((event) => event.path)).toEqual(['/', '/work/agentops']);
    expect(JSON.stringify(sent)).not.toContain('someone');
  });

  it('sends the time on a page when the tab is hidden', () => {
    vi.useFakeTimers();
    stop = startCounting('/Portfolio', LIVE);
    vi.advanceTimersByTime(12_000);
    const visibility = vi.spyOn(document, 'visibilityState', 'get').mockReturnValue('hidden');
    document.dispatchEvent(new Event('visibilitychange'));

    expect(sent.at(-1)).toMatchObject({ kind: 'leave', path: '/', seconds: 12 });
    visibility.mockRestore();
  });

  it('sends a click on an outside link by its destination only', () => {
    document.body.innerHTML = '<a href="https://www.linkedin.com/in/muhibm1/?x=1"><b>LinkedIn</b></a>';
    stop = startCounting('/Portfolio', LIVE);
    document.querySelector('b').click();

    expect(sent.at(-1)).toMatchObject({ kind: 'click', target: 'linkedin.com/in/muhibm1' });
  });

  it('sends nothing away from the live site', () => {
    stop = startCounting('/Portfolio', { host: 'localhost' });
    expect(sent).toEqual([]);
  });

  it('sends nothing under Global Privacy Control', () => {
    navigator.globalPrivacyControl = true;
    stop = startCounting('/Portfolio', LIVE);
    expect(sent).toEqual([]);
  });

  it('?count=off keeps this browser out until it is turned back on', () => {
    window.history.replaceState(null, '', '/Portfolio/?count=off');
    stop = startCounting('/Portfolio', LIVE);
    stop();
    window.history.replaceState(null, '', '/Portfolio/');
    stop = startCounting('/Portfolio', LIVE);
    expect(sent).toEqual([]);

    stop();
    setCounting(true);
    stop = startCounting('/Portfolio', LIVE);
    expect(sent).toHaveLength(1);
    expect(localStorage).toHaveLength(0);
  });
});

describe('clickTarget', () => {
  it('names an email link without the address, a button by its label, and skips text', () => {
    document.body.innerHTML = '<a href="mailto:a@b.co">Email</a><button>Don’t stop</button><p>text</p>';
    expect(clickTarget(document.querySelector('a'))).toBe('email');
    expect(clickTarget(document.querySelector('button'))).toBe('don t stop');
    expect(clickTarget(document.querySelector('p'))).toBeNull();
  });
});

describe('pagePath', () => {
  it.each([
    ['/Portfolio/', '/'],
    ['/Portfolio', '/'],
    ['/Portfolio/work/', '/work'],
  ])('%s is %s', (pathname, expected) => expect(pagePath(pathname, '/Portfolio')).toBe(expected));
});
