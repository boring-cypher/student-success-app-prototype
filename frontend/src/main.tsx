import { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { Banner, Button, Spinner, Stack, ThemeProvider } from '@sit-canvas/react';
import '@sit-canvas/styles/tokens.css';
import '@sit-canvas/styles/themes.css';
import '@sit-canvas/styles/components.css';
import logo from '@sit-canvas/assets/sit-logo.jpg';
import logoDark from '@sit-canvas/assets/sit-logo-dark.png';
import banner from '@sit-canvas/assets/banner/student.jpg';
import { App } from './App';
import { loadAll } from './api';

/** Loads the student's data from the API, then shows the app. Built only from SIT Canvas components. */
function Boot() {
  const [state, setState] = useState<'loading' | 'ready' | Error>('loading');
  const load = () => {
    setState('loading');
    loadAll().then(() => setState('ready'), (e: Error) => setState(e));
  };
  useEffect(load, []);

  if (state === 'ready') return <App assets={{ logo, logoDark, banner }} />;
  return (
    <ThemeProvider persona="student" mode="light">
      <Stack>
        {state === 'loading' ? (
          <Spinner label="Loading SITizen" showLabel />
        ) : (
          <Banner tone="danger" label="Could not load" action={<Button variant="secondary" size="sm" onClick={load}>Try again</Button>}>
            SITizen could not load your information. {state.message}
          </Banner>
        )}
      </Stack>
    </ThemeProvider>
  );
}

createRoot(document.getElementById('root')!).render(<Boot />);
