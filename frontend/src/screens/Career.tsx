/** IWSP and career: where the student is in the IWSP process, the preferences due next, and coaching. */
import { useState } from 'react';
import { Alert, Badge, Button, Card, CardBody, CardHead, LinkButton, PageHeader, Radio, Fieldset, Row, RowList, Stack, Stepper, Tile, useToast } from '@sit-canvas/react';
import { day, relDay } from '../format';
import { useStore } from '../store';

export function Career() {
  const { iwsp, choosePreference, appoint } = useStore();
  const toast = useToast();
  const [third, setThird] = useState('');
  const [saving, setSaving] = useState(false);
  const prefs = iwsp.preferences;
  const chosen = prefs.length >= iwsp.maxPreferences;
  const openings = iwsp.openings.filter((o) => !prefs.includes(o));

  return (
    <Stack>
      <PageHeader title="IWSP and career" lead="Build relevant skills and connect what you learn to work." />

      <Card as="section">
        <CardHead title="Integrated Work Study Programme (IWSP)" />
        <CardBody>
          <Stack>
            <Stepper label="IWSP progress" current={iwsp.current} steps={iwsp.steps} />
            {chosen ? (
              <Alert tone="success" title="Your 3 preferences are in">Interviews run from March to April. We will tell you as soon as an employer invites you.</Alert>
            ) : (
              <Alert tone="warning" title={`Choose your third preference by ${day(iwsp.preferencesDue)} (${relDay(iwsp.preferencesDue)})`}>
                You have chosen {iwsp.preferences.length} of {iwsp.maxPreferences}.
              </Alert>
            )}
            <RowList>
              {prefs.map((p, i) => (
                <Row key={p} leading={<Tile icon="trend" />} title={`${i + 1}. ${p}`} action={<Badge tone="success" icon="check">Chosen</Badge>} />
              ))}
            </RowList>
            {!chosen && (
              <>
                <Fieldset legend="Pick your third preference">
                  {openings.map((o) => <Radio key={o} name="iwsp3" label={o} checked={third === o} onChange={() => setThird(o)} />)}
                </Fieldset>
                <div className="sit-row-flex">
                  <Button variant="primary" disabled={!third || saving} onClick={() => { setSaving(true); choosePreference(third).then((ok) => { setSaving(false); if (ok) toast.show({ title: 'Preference saved', description: third, tone: 'success' }); }); }}>
                    Save third preference
                  </Button>
                  <LinkButton href="#iwsp" variant="tertiary">See all openings in the IWSP portal</LinkButton>
                </div>
              </>
            )}
          </Stack>
        </CardBody>
      </Card>

      <Card as="section">
        <CardHead title="Career coaching" />
        <CardBody>
          <RowList>
            <Row leading={<Tile icon="user" />} title="1:1 with a career coach" meta="Resume, interviews and IWSP choices. Next free: Tue 23 Feb, 10:00 am" action={<Button variant="secondary" size="sm" onClick={() => { appoint({ kind: 'career-coach', withWhom: 'Career coach, Career Services', start: '2027-02-23T10:00', private: false }); toast.show({ title: 'Booked', description: 'Career coaching, Tue 23 Feb at 10:00 am.', tone: 'success' }); }}>Book</Button>} />
            <Row leading={<Tile icon="users" />} title="Resume clinic with industry mentors" meta="Tue 23 Feb, 12:30 pm, E2-01-05" action={<LinkButton href="#/events" variant="tertiary" size="sm">See event</LinkButton>} />
          </RowList>
        </CardBody>
      </Card>
    </Stack>
  );
}
