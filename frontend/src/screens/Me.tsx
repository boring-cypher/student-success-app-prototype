/** Me: profile, appearance, and every part of the app in one list (the "More" tab on a phone). */
import { Card, CardBody, CardHead, DescriptionList, LinkButton, PageHeader, Row, RowList, SegmentedControl, Stack, Tile, type IconName } from '@sit-canvas/react';
import { api } from '../api';

export type Appearance = 'light' | 'dark' | 'auto';

const ALL: Array<[string, string, IconName, string]> = [
  ['deadlines', 'Deadlines', 'clock', 'Everything due on xSiTe, by week'],
  ['modules', 'Module planner', 'board', 'Plan, check clashes, get backups ready'],
  ['services', 'Library and bookings', 'book', 'Loans, rooms, facilities and requests'],
  ['support', 'Get help', 'help', 'Tutoring, advisors, counsellors, money worries'],
  ['aid', 'Financial aid', 'key', 'Find aid and track your application'],
  ['onboarding', 'First-trimester checklist', 'clipboard', 'The must-dos for new students'],
  ['career', 'IWSP and career', 'trend', 'Preferences, interviews, coaching'],
  ['events', 'Events and clubs', 'users', 'Things to join this fortnight'],
  ['campus', 'Campus now', 'pin', 'How busy places are'],
  ['programmes', 'Explore programmes', 'cap', 'For friends thinking of applying'],
];

export function Me({ appearance, onAppearance }: { appearance: Appearance; onAppearance: (a: Appearance) => void }) {
  const st = api.student();
  return (
    <Stack>
      <PageHeader title={st.name} lead={`${st.programme}, Year ${st.year}`} />
      <Card as="section">
        <CardHead title="Everything in SITizen" />
        <CardBody>
          <RowList>
            {ALL.map(([id, label, icon, meta]) => (
              <Row key={id} leading={<Tile icon={icon} />} title={label} meta={meta} action={<LinkButton href={`#/${id}`} variant="tertiary" size="sm" aria-label={`Open ${label}`}>Open</LinkButton>} />
            ))}
          </RowList>
        </CardBody>
      </Card>
      <Card as="section">
        <CardHead title="Settings" />
        <CardBody>
          <SegmentedControl<Appearance>
            label="Appearance"
            value={appearance}
            onChange={onAppearance}
            options={[{ value: 'light', label: 'Light' }, { value: 'dark', label: 'Dark' }, { value: 'auto', label: 'Match device' }]}
          />
        </CardBody>
      </Card>
      <Card as="section">
        <CardHead title="Profile" />
        <CardBody>
          <DescriptionList
            items={[
              { term: 'Student ID', detail: st.id },
              { term: 'Programme', detail: st.programme },
              { term: 'Intake', detail: st.intake },
              { term: 'SIT email', detail: st.email },
            ]}
          />
        </CardBody>
      </Card>
    </Stack>
  );
}
