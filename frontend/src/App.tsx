/**
 * SITizen Student Success App: prototype.
 * One adaptive app: on a wide screen the side navigation is open; on a phone it becomes a drawer behind the menu
 * button and the bottom bar appears. Everything is built from SIT Canvas components and tokens.
 */
import { useEffect, useState, type ReactNode } from 'react';
import { AppHeader, AppShell, Banner, BottomNav, Dialog, Footer, SideNav, Stack, ThemeProvider, ToastProvider, type Mode, type NavSection } from '@sit-canvas/react';
import { api } from './api';
import { StoreProvider } from './store';
import { Home } from './screens/Home';
import { Timetable } from './screens/Timetable';
import { Deadlines } from './screens/Deadlines';
import { Progress } from './screens/Progress';
import { Modules } from './screens/Modules';
import { Services } from './screens/Services';
import { Support } from './screens/Support';
import { Aid } from './screens/Aid';
import { Onboarding } from './screens/Onboarding';
import { Events } from './screens/Events';
import { Career } from './screens/Career';
import { Campus } from './screens/Campus';
import { Programmes } from './screens/Programmes';
import { Me, type Appearance } from './screens/Me';
import { PassView } from './screens/parts';

export type Route =
  | 'home' | 'timetable' | 'deadlines' | 'progress' | 'modules' | 'services' | 'support' | 'aid'
  | 'onboarding' | 'events' | 'career' | 'campus' | 'programmes' | 'me';

export const ROUTES: Record<Route, { label: string; render: () => ReactNode }> = {
  home: { label: 'Home', render: () => <Home /> },
  timetable: { label: 'Timetable and exams', render: () => <Timetable /> },
  deadlines: { label: 'Deadlines', render: () => <Deadlines /> },
  progress: { label: 'Graduation progress', render: () => <Progress /> },
  modules: { label: 'Module planner', render: () => <Modules /> },
  services: { label: 'Library and bookings', render: () => <Services /> },
  support: { label: 'Get help', render: () => <Support /> },
  aid: { label: 'Financial aid', render: () => <Aid /> },
  onboarding: { label: 'First-trimester checklist', render: () => <Onboarding /> },
  events: { label: 'Events and clubs', render: () => <Events /> },
  career: { label: 'IWSP and career', render: () => <Career /> },
  campus: { label: 'Campus now', render: () => <Campus /> },
  programmes: { label: 'Explore programmes', render: () => <Programmes /> },
  me: { label: 'Me', render: () => null },
};

export const href = (r: Route) => `#/${r}`;

const NAV: NavSection[] = [
  { items: [
    { id: 'home', label: 'Home', icon: 'home', href: href('home') },
    { id: 'timetable', label: 'Timetable and exams', icon: 'calendar', href: href('timetable') },
    { id: 'deadlines', label: 'Deadlines', icon: 'clock', href: href('deadlines') },
  ] },
  { label: 'Your degree', items: [
    { id: 'progress', label: 'Graduation progress', icon: 'diploma', href: href('progress') },
    { id: 'modules', label: 'Module planner', icon: 'board', href: href('modules') },
    { id: 'onboarding', label: 'First-trimester checklist', icon: 'clipboard', href: href('onboarding') },
    { id: 'career', label: 'IWSP and career', icon: 'trend', href: href('career') },
  ] },
  { label: 'Services and help', items: [
    { id: 'services', label: 'Library and bookings', icon: 'book', href: href('services') },
    { id: 'support', label: 'Get help', icon: 'help', href: href('support') },
    { id: 'aid', label: 'Financial aid', icon: 'key', href: href('aid') },
  ] },
  { label: 'Campus life', items: [
    { id: 'events', label: 'Events and clubs', icon: 'users', href: href('events') },
    { id: 'campus', label: 'Campus now', icon: 'pin', href: href('campus') },
    { id: 'programmes', label: 'Explore programmes', icon: 'cap', href: href('programmes') },
  ] },
];

function readRoute(): Route {
  const r = (typeof location !== 'undefined' ? location.hash.replace(/^#\/?/, '') : '') as Route;
  return r in ROUTES ? r : 'home';
}

/** Image URLs are passed in (main.tsx imports them), so the app can also be rendered in tests. */
export interface AppAssets {
  logo: string;
  logoDark: string;
  banner: string;
}

export function App({ assets, initialRoute }: { assets: AppAssets; initialRoute?: Route }) {
  const [route, setRoute] = useState<Route>(initialRoute ?? readRoute());
  const [appearance, setAppearance] = useState<Appearance>('light');
  const [passOpen, setPassOpen] = useState(false);
  const student = api.student();

  useEffect(() => {
    const onHash = () => {
      setRoute(readRoute());
      document.getElementById('main')?.focus();
      window.scrollTo(0, 0);
    };
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  useEffect(() => {
    document.title = `${ROUTES[route].label} | SITizen`;
  }, [route]);

  const mode: Mode | 'auto' = appearance;
  const user = { name: student.name, initials: student.initials, role: `Year ${student.year} student`, id: student.id, email: student.email };

  return (
    <ThemeProvider persona="student" mode={mode}>
      <ToastProvider>
        <StoreProvider>
          <AppShell
            header={
              <AppHeader
                logoSrc={assets.logo}
                logoDarkSrc={assets.logoDark}
                logoHref={href('home')}
                product="SITizen"
                subtitle="Student success"
                user={user}
                notifications={{ count: 3, onClick: () => (location.hash = href('deadlines')) }}
                accountItems={[
                  { id: 'me', label: 'My profile and settings', icon: 'user', href: href('me') },
                  { id: 'help', label: 'Get help', icon: 'help', href: href('support') },
                ]}
                onSignOut={() => undefined}
                banner={{ photo: assets.banner, focus: '50% 38%' }}
              />
            }
            nav={<SideNav label="SITizen" current={route} sections={NAV} />}
            footer={<Footer links={[{ label: 'Privacy', href: '#privacy' }, { label: 'Accessibility', href: '#accessibility' }, { label: 'Help', href: href('support') }]} />}
            fit="page"
            bottomNav={
              <BottomNav
                label="Main"
                current={route}
                items={[
                  { id: 'home', label: 'Home', icon: 'home', href: href('home') },
                  { id: 'timetable', label: 'Timetable', icon: 'calendar', href: href('timetable') },
                  { id: 'progress', label: 'Progress', icon: 'diploma', href: href('progress') },
                  { id: 'me', label: 'More', icon: 'grid', href: href('me') },
                ]}
                action={{ label: 'Show my student pass', icon: 'qr', onClick: () => setPassOpen(true) }}
              />
            }
          >
            <Stack>
              <Banner tone="info" label="Prototype notice">
                Prototype with sample data. Nothing here is connected to SIT systems yet.
              </Banner>
              {route === 'me' ? <Me appearance={appearance} onAppearance={setAppearance} /> : ROUTES[route].render()}
            </Stack>
          </AppShell>
          <Dialog open={passOpen} onClose={() => setPassOpen(false)} title="Your student pass" description="Show this at building entrances, the library and exams." size="sm">
            <PassView />
          </Dialog>
        </StoreProvider>
      </ToastProvider>
    </ThemeProvider>
  );
}
