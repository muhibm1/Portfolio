# Visit counts

This is how the portfolio counts visitors: how many people come, what they open, what they press and
how long they stay. The site sends small anonymous notes to a database the owner controls (Supabase
project `portfolio-analytics`, free plan). There is no third-party tracker.

## What is stored

One row per page view, click, or page exit: the time, the page, the link or button pressed, seconds
on the page, how far it was scrolled, phone, tablet or computer, and the site the visitor came from
(`www.linkedin.com`, never the full address).

To count people and not just page loads, each row has a one-day code. The collector mixes the
visitor's address and browser name with a random secret made that day and keeps only a scrambled
result. The secret is deleted each night, so the code cannot be traced back or matched to another
day. The cost: someone who returns tomorrow counts as a new person tomorrow. Two people on one office
network with the same browser can count as one.

## Limits to keep

These keep the counter clear of what US privacy lawsuits and state laws are about. They are design
choices, not legal advice.

- No cookies and no visitor id kept in the browser. The only thing ever stored there is a "do not
  count me" choice.
- No session recording, no typed text, nothing from the live call, no third-party script. California
  wiretap claims mostly target tools that let another company watch a visit.
- No names, emails, cities or addresses in the database. No selling, sharing or ads.
- Visitors who send Global Privacy Control or Do Not Track are not counted.
- There is no privacy page (owner, 2026-12-26). The notice laws checked (California, Delaware, Nevada)
  cover data that can identify or contact a person, and none is kept here. If the counter ever keeps
  names, emails, addresses or a lasting visitor id, or the site gains a form, add a notice first.
- Rows are deleted after 12 months.

Supabase and GitHub, as hosts, see each visitor's address and keep it in their own short logs.

## Leaving someone out

Open the site once with `?count=off` in each browser that should not count, for example
`https://muhibm1.github.io/Portfolio/?count=off`. `?count=on` undoes it. Safari can forget the choice after a week without a visit to the site.

## Parts

- `src/visitCounter.js` sends the events. It runs only on the live address.
- `analytics/collect/index.ts` is the collector (Supabase function `collect`). It is public, so it
  checks every field, ignores bots and caps the volume per browser and per day.
- `analytics/schema.sql` is the database. No browser key can read or write it.
- Supabase pauses a free project after about a week with no use. Counts stop until it is resumed.
