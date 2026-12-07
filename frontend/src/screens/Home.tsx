/**
 * Home: the one next step (chosen by the API: the open item due soonest), today (classes, bookings, saved events), what is due soon, and a few signals.
 * Rules kept: one h1; one Focus Mark on the page; status is a word plus an icon.
 */
import { useState } from 'react';
import { Badge, Button, Card, CardBody, CardHead, Column, Columns, Dialog, FocusMark, Heading, LinkButton, PageHeader, Progress, Row, RowList, Stack, Tile } from '@sit-canvas/react';
import { api, NOW, TODAY, TRIMESTER } from '../api';
import { daysFrom, day, relDay, sameDay, time } from '../format';
import { useStore } from '../store';
import { ClassRow, PassView } from './parts';

const hr = (r: string) => `#/${r}`;

export function Home() {
  const st = api.student();
  const { bookings, saved, loans, nextStep } = useStore();
  const [qr, setQr] = useState(false);
  const reg = api.registration();
  const dice = api.dice();
  const diceDone = dice.units.filter((u) => u.status === 'done').length;

  const classes = api.timetable().filter((c) => sameDay(c.start, NOW));
  const todayBookings = bookings.filter((b) => sameDay(b.start, NOW));
  const todayEvents = api.events().filter((e) => saved.includes(e.id) && sameDay(e.start, NOW));
  const today = [
    ...classes.map((c) => ({ at: c.start, node: <ClassRow key={c.id} c={c} /> })),
    ...todayBookings.map((b) => ({ at: b.start, node: <Row key={b.id} leading={<Tile icon="pin" />} title={`Booked: ${b.facilityName}`} meta={`${time(b.start)} to ${time(b.end)} · ${b.location}`} action={<Badge tone="accent" icon="check">Booked</Badge>} /> })),
    ...todayEvents.map((e) => ({ at: e.start, node: <Row key={e.id} leading={<Tile icon="users" />} title={e.title} meta={`${time(e.start)} · ${e.venue}`} action={<Badge icon="check">Saved</Badge>} /> })),
  ].sort((a, b) => a.at.localeCompare(b.at));

  const due = api.deadlines().filter((x) => !x.submitted && daysFrom(x.due) >= 0 && daysFrom(x.due) <= 7).sort((a, b) => a.due.localeCompare(b.due));
  const loanDue = loans.filter((l) => daysFrom(l.due) <= 1);
  const food = api.busyness().find((p) => p.id === 'p1')!;

  return (
    <Stack>
      <PageHeader
        eyebrow={`${day(TODAY)} · ${TRIMESTER.name}, Week ${TRIMESTER.week}`}
        title={`Good morning, ${st.preferredName}`}
        lead="Here is what matters today."
      />

      <Columns>
        <Column span={7} as="section">
          <Stack>
            <Card>
              <CardBody>
                <Stack>
                  <Heading level={2}>
                    Your <FocusMark>next step</FocusMark>
                  </Heading>
                  <div>
                    <Heading level={3}>{nextStep.title}</Heading>
                    <p className="sit-muted">{nextStep.detail}</p>
                  </div>
                  {nextStep.progress && <Progress value={nextStep.progress.value} max={nextStep.progress.max} label={nextStep.progress.label} />}
                  <div className="sit-row-flex">
                    <LinkButton href={nextStep.action.url} variant="primary" iconRight="arrow-right">{nextStep.action.label}</LinkButton>
                    <LinkButton href={hr('modules')} variant="tertiary">Module registration opens {day(reg.opens)}, {time(reg.opens)}</LinkButton>
                  </div>
                </Stack>
              </CardBody>
            </Card>

            <Card>
              <CardHead title={`Today, ${day(TODAY)}`} actions={<LinkButton href={hr('timetable')} variant="tertiary" size="sm">Timetable</LinkButton>} />
              <CardBody>
                <RowList>{today.map((t) => t.node)}</RowList>
              </CardBody>
            </Card>

            <Card>
              <CardHead title="Due in the next 7 days" actions={<LinkButton href={hr('deadlines')} variant="tertiary" size="sm">All deadlines</LinkButton>} />
              <CardBody>
                <RowList>
                  {due.map((x) => (
                    <Row
                      key={x.id}
                      leading={<Tile icon="file" />}
                      title={x.title}
                      meta={`${x.moduleCode} · due ${day(x.due)}, ${time(x.due)}${x.weightPct ? ` · ${x.weightPct}% of the module` : ''}`}
                      action={<Badge tone={daysFrom(x.due) <= 1 ? 'warning' : 'neutral'} icon="clock">{relDay(x.due)}</Badge>}
                    />
                  ))}
                </RowList>
              </CardBody>
            </Card>
          </Stack>
        </Column>

        <Column span={5} as="aside">
          <Stack>
            <PassView onShowQr={() => setQr(true)} />

            <Card>
              <CardHead title="On track to graduate" actions={<LinkButton href={hr('progress')} variant="tertiary" size="sm">Details</LinkButton>} />
              <CardBody>
                <Stack>
                  <Progress value={diceDone} max={dice.units.length} label={`DiCE: ${diceDone} of ${dice.units.length} micro-modules done, due ${day(dice.due)}`} />
                  <p className="sit-muted">Everything else for this year is on track.</p>
                </Stack>
              </CardBody>
            </Card>

            <Card>
              <CardHead title="Good to know" />
              <CardBody>
                <RowList>
                  {loanDue.map((l) => (
                    <Row key={l.id} leading={<Tile icon="book" />} title={`Library book due ${relDay(l.due)}`} meta={l.title} action={<LinkButton href={hr('services')} variant="tertiary" size="sm">Renew</LinkButton>} />
                  ))}
                  <Row leading={<Tile icon="pin" />} title={`Food court: ${food.pct >= 80 ? 'very busy' : 'quiet'} now`} meta={`The café in Campus Court is quieter`} action={<LinkButton href={hr('campus')} variant="tertiary" size="sm">Campus now</LinkButton>} />
                  <Row leading={<Tile icon="users" />} title="Industry night tonight" meta="Careers in power and energy, 6:30 pm" action={<LinkButton href={hr('events')} variant="tertiary" size="sm">Events</LinkButton>} />
                </RowList>
              </CardBody>
            </Card>
          </Stack>
        </Column>
      </Columns>

      <Dialog open={qr} onClose={() => setQr(false)} title="Your student pass" description="Show this at building entrances, the library and exams." size="sm" actions={<Button variant="primary" onClick={() => setQr(false)}>Done</Button>}>
        <PassView />
      </Dialog>
    </Stack>
  );
}
