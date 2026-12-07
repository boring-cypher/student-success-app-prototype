// Server-render every screen of the Student Success App, in light and dark, from real API responses
// (test/fixtures: GET responses recorded from the Spring Boot API on the seed data). Keeps the SIT page rules from the
// original prototype: one h1, unique ids, image alt text, at most one Focus Mark of up to four words, both navs,
// no literal colours. Also checks the screens show what the API returned.
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { renderToStaticMarkup } from 'react-dom/server';
import { beforeAll, describe, expect, it } from 'vitest';
import { App, ROUTES, type Route } from '../src/App';
import { ENDPOINTS, hydrate, type Snapshot } from '../src/api';

const fixtures = join(__dirname, 'fixtures');
const file = (endpoint: string) => endpoint.slice(1).replace(/\//g, '-').replace(/^me$/, 'me');
const NAMES: Record<string, string> = { '/support/options': 'support-options', '/support/cases': 'support-cases', '/aid/schemes': 'aid-schemes', '/aid/application': 'aid-application', '/onboarding/ticks': 'onboarding-ticks' };

beforeAll(() => {
  const have = new Set(readdirSync(fixtures));
  const snap = Object.fromEntries(
    (Object.keys(ENDPOINTS) as Array<keyof Snapshot>).map((k) => {
      const name = `${NAMES[ENDPOINTS[k]] ?? file(ENDPOINTS[k])}.json`;
      if (!have.has(name)) throw new Error(`missing fixture ${name}`);
      return [k, JSON.parse(readFileSync(join(fixtures, name), 'utf8'))];
    }),
  ) as unknown as Snapshot;
  hydrate(snap);
});

const render = (route: Route) =>
  renderToStaticMarkup(<App assets={{ logo: '/logo.jpg', logoDark: '/logo-dark.png', banner: '/banner.jpg' }} initialRoute={route} />);

describe('every screen keeps the SIT page rules', () => {
  for (const route of Object.keys(ROUTES) as Route[]) {
    it(`#/${route}`, () => {
      const html = render(route);
      expect(html.length).toBeGreaterThan(2000);
      expect((html.match(/<h1[\s>]/g) ?? []).length).toBe(1);
      const ids = [...html.matchAll(/ id="([^"]+)"/g)].map((m) => m[1]);
      expect(ids.filter((x, i) => ids.indexOf(x) !== i)).toEqual([]);
      expect([...html.matchAll(/<img\b[^>]*>/g)].filter((m) => !/\salt=/.test(m[0]))).toEqual([]);
      const marks = [...html.matchAll(/<span class="sit-focus-mark">([^<]*)<\/span>/g)].map((m) => m[1]);
      expect(marks.length).toBeLessThanOrEqual(1);
      expect(marks.every((t) => t.trim().split(/\s+/).length <= 4)).toBe(true);
      expect(html).toContain('sit-shell__bottomnav');
      expect(html).toContain('sit-sidenav');
      expect(/style="[^"]*#[0-9a-f]{3,6}/i.test(html)).toBe(false);
    });
  }
});

describe('screens show the API data', () => {
  const amp = (s: string) => s.replace(/&/g, '&amp;');
  it('Home shows the next step chosen by the API', () => {
    const html = render('home');
    expect(html).toContain('Choose your third IWSP preference');
    expect(html).toContain('Closes Mon 22 Feb (in 4 days). You have chosen 2 of 3.');
    expect(html).toContain('Good morning, Sarah');
    expect(html).toContain('Thu 18 Feb · Trimester 2, AY2026/27, Week 6');
    expect(html).toContain('Booked: Discussion room DR-3C');
  });
  it('Graduation progress shows DiCE from the database', () => {
    const html = render('progress');
    expect(html).toContain('Digital Competency Essentials (DiCE)');
    expect(html).toContain('AI ethics');
  });
  it('Module planner shows the saved plan', () => {
    const html = render('modules');
    expect(html).toContain('Your plan: 18 of 24 credits');
    expect(html).toContain(amp('1. EEE2285 Internet of Things'));
  });
  it('Library shows loans and renewals left', () => {
    const html = render('services');
    expect(html).toContain('Fundamentals of Electric Circuits');
    expect(html).toContain('no renewals left');
  });
  it('IWSP lists the openings from the API', () => {
    const html = render('career');
    expect(html).toContain('Kite Energy: power quality analytics');
    expect(html).toContain('2 of 3 chosen. Closes Mon 22 Feb');
  });
});
