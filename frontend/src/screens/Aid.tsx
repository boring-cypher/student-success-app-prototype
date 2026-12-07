/**
 * Financial aid: a short finder that suggests schemes worth a look (it does not decide eligibility), and the
 * status of the student's own application with the named officer who owns it.
 */
import { useState } from 'react';
import { Alert, Badge, Card, CardBody, CardHead, Checkbox, Fieldset, LinkButton, PageHeader, Row, RowList, Stack, Stepper, Tile } from '@sit-canvas/react';
import { api } from '../api';
import { day, relDay } from '../format';
import type { AidScheme } from '../types';

const QUESTIONS: Array<{ id: AidScheme['match'][number]; label: string }> = [
  { id: 'income', label: 'I need help paying my tuition fees' },
  { id: 'household', label: 'My household income is low' },
  { id: 'hardship', label: 'Something changed suddenly, such as a loss of family income' },
  { id: 'merit', label: 'I want to apply for a scholarship' },
  { id: 'overseas', label: 'I am going on an overseas programme' },
];

const STAGES = [
  { label: 'Submitted', description: '20 Aug 2026' },
  { label: 'Documents checked', description: 'Done' },
  { label: 'Waiting for your documents', description: 'Income statement needed' },
  { label: 'Decision', description: 'Usually within 4 weeks of complete documents' },
];

export function Aid() {
  const [picked, setPicked] = useState<string[]>([]);
  const schemes = api.aidSchemes();
  const app = api.aidApplication();
  const matches = schemes.filter((s) => s.match.some((m) => picked.includes(m)));

  return (
    <Stack>
      <PageHeader title="Financial aid" lead="Find help that may fit your situation, and see where your application stands." />

      <Card as="section">
        <CardHead title="Your application" />
        <CardBody>
          <Stack>
            <RowList plain>
              <Row leading={<Tile icon="key" />} title={app.scheme} meta={`Owned by ${app.owner}`} action={<Badge tone="warning" icon="alert">Waiting for you</Badge>} />
            </RowList>
            <Stepper label="Application progress" current={app.stage} steps={STAGES} />
            <Alert tone="warning" title="Upload your latest household income statement" action={<LinkButton href="#/support" variant="tertiary">Go to your case</LinkButton>}>
              {app.note} Aisha will review it as soon as it arrives.
            </Alert>
          </Stack>
        </CardBody>
      </Card>

      <Card as="section">
        <CardHead title="Find aid that may fit" />
        <CardBody>
          <Stack>
            <Fieldset legend="Tick anything that applies. Your answers stay on this device.">
              {QUESTIONS.map((q) => (
                <Checkbox key={q.id} label={q.label} checked={picked.includes(q.id)} onChange={(e) => setPicked(e.target.checked ? [...picked, q.id] : picked.filter((x) => x !== q.id))} />
              ))}
            </Fieldset>
            {picked.length > 0 && (
              <section aria-live="polite" aria-labelledby="aid-h">
                <Stack>
                  <h3 className="sit-h3" id="aid-h">{matches.length} schemes worth a look</h3>
                  <RowList>
                    {matches.map((s) => (
                      <Row
                        key={s.id}
                        leading={<Tile icon="key" />}
                        title={`${s.name}: ${s.amount}`}
                        meta={`${s.forWhom}${s.closes ? `. Closes ${day(s.closes)} (${relDay(s.closes)})` : '. Open all year'}`}
                        action={<LinkButton href="#aid" variant="tertiary" size="sm">How to apply</LinkButton>}
                      />
                    ))}
                  </RowList>
                  <p className="sit-muted">This is a guide, not a decision. The Financial Aid Office confirms eligibility.</p>
                </Stack>
              </section>
            )}
          </Stack>
        </CardBody>
      </Card>
    </Stack>
  );
}
