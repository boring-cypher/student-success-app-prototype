/** Campus now: how busy places are, from building sensors, so students can pick a quieter spot. */
import { Badge, Card, CardBody, CardHead, PageHeader, Progress, Stack } from '@sit-canvas/react';
import { api } from '../api';
import { time } from '../format';

const level = (pct: number) => (pct >= 80 ? { text: 'Very busy', tone: 'warning' as const } : pct >= 50 ? { text: 'Busy', tone: 'info' as const } : { text: 'Quiet', tone: 'success' as const });

export function Campus() {
  const places = api.busyness();
  return (
    <Stack>
      <PageHeader title="Campus now" lead={`How busy places are right now. Updated ${time(places[0].updated)}.`} />
      {places.map((p) => {
        const l = level(p.pct);
        return (
          <Card key={p.id} as="section">
            <CardHead title={p.name} actions={<Badge tone={l.tone} icon="users">{l.text}</Badge>} />
            <CardBody>
              <Stack>
                <p className="sit-muted">{p.where}</p>
                <Progress value={p.pct} label={`${p.name}: ${p.pct}% full, ${l.text.toLowerCase()}`} />
              </Stack>
            </CardBody>
          </Card>
        );
      })}
    </Stack>
  );
}
