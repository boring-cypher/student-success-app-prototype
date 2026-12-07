/**
 * One-stop SIT services: library, facility booking and IN4SIT requests in one place, each with its status.
 * Each service stays in its own system; the app shows it, and completes simple actions where an interface allows.
 */
import { useState } from 'react';
import { Alert, Badge, Button, Card, CardBody, CardHead, Chip, Cluster, Dialog, LinkButton, PageHeader, Row, RowList, Stack, StatCard, AutoGrid, Tabs, Tile, useToast, type Tone } from '@sit-canvas/react';
import { api } from '../api';
import { d, day, daysFrom, relDay, sgd, time } from '../format';
import { useStore } from '../store';
import type { Facility, ServiceRequest } from '../types';

function addDays(iso: string, n: number) {
  const t = d(iso);
  t.setDate(t.getDate() + n);
  return `${t.getFullYear()}-${String(t.getMonth() + 1).padStart(2, '0')}-${String(t.getDate()).padStart(2, '0')}`;
}

function Library() {
  const lib = api.library();
  const { loans, renew } = useStore();
  const toast = useToast();
  return (
    <Stack>
      <AutoGrid>
        <StatCard label="On loan" value={loans.length} />
        <StatCard label="Holds ready to collect" value={lib.holdsReady}><span className="sit-muted">Library, Level 2 counter</span></StatCard>
        <StatCard label="Fines" value={sgd(lib.finesSgd)}><LinkButton href="#pay" variant="tertiary" size="sm">Pay fines</LinkButton></StatCard>
      </AutoGrid>
      <Card as="section">
        <CardHead title="Your loans" level={3} actions={<LinkButton href="#catalogue" variant="tertiary" size="sm">Search the catalogue</LinkButton>} />
        <CardBody>
          <RowList>
            {loans.map((l) => {
              const due = l.due;
              const left = l.renewalsLeft;
              return (
                <Row
                  key={l.id}
                  leading={<Tile icon="book" />}
                  title={l.title}
                  meta={`${l.author} · due ${day(due)} (${relDay(due)})${left <= 0 ? ' · no renewals left' : ''}`}
                  action={
                    left > 0 ? (
                      <Button variant="secondary" size="sm" onClick={() => { renew(l.id); toast.show({ title: 'Renewed for 2 weeks', description: `${l.title} is now due ${day(addDays(due, 14))}.`, tone: 'success' }); }}>
                        Renew
                      </Button>
                    ) : (
                      <Badge tone={daysFrom(due) <= 1 ? 'warning' : 'neutral'} icon="clock">Return by {day(due)}</Badge>
                    )
                  }
                />
              );
            })}
          </RowList>
        </CardBody>
      </Card>
    </Stack>
  );
}

const KINDS: Facility['kind'][] = ['Discussion room', 'Study room', 'Sports', 'Makerspace'];

function Facilities() {
  const { bookings, book, cancel } = useStore();
  const toast = useToast();
  const [kinds, setKinds] = useState<Facility['kind'][]>([]);
  const [pick, setPick] = useState<{ f: Facility; slotId: string } | null>(null);
  const list = api.facilities().filter((f) => !kinds.length || kinds.includes(f.kind));
  const taken = (slotId: string) => bookings.some((b) => api.facilities().some((f) => f.slots.some((s) => s.id === slotId && s.start === b.start && f.id === b.facilityId)));
  const chosen = pick && pick.f.slots.find((s) => s.id === pick.slotId);
  const overlap = chosen && bookings.find((b) => b.start < chosen.end && chosen.start < b.end);

  return (
    <Stack>
      <Card as="section">
        <CardHead title="Your bookings" level={3} />
        <CardBody>
          <RowList>
            {bookings.map((b) => (
              <Row key={b.id} leading={<Tile icon="pin" />} title={b.facilityName} meta={`${day(b.start)}, ${time(b.start)} to ${time(b.end)} · ${b.location}`}
                action={<Button variant="quiet" size="sm" onClick={() => { cancel(b.id); toast.show({ title: 'Booking cancelled', description: `${b.facilityName}, ${day(b.start)} ${time(b.start)}.` }); }}>Cancel</Button>} />
            ))}
          </RowList>
        </CardBody>
      </Card>

      <Cluster>
        {KINDS.map((k) => (
          <Chip key={k} pressed={kinds.includes(k)} onPressedChange={(on) => setKinds(on ? [...kinds, k] : kinds.filter((x) => x !== k))}>{k}</Chip>
        ))}
      </Cluster>

      {list.map((f) => (
        <Card key={f.id} as="section">
          <CardHead title={f.name} level={3} actions={<Badge icon="users">{`Up to ${f.capacity}`}</Badge>} />
          <CardBody>
            <Stack>
              <p className="sit-muted">{f.kind} · {f.location}</p>
              <Cluster>
                {f.slots.map((s) => {
                  const mine = taken(s.id);
                  return (
                    <Button key={s.id} variant={s.free && !mine ? 'secondary' : 'quiet'} size="sm" disabled={!s.free || mine} onClick={() => setPick({ f, slotId: s.id })}
                      aria-label={`${day(s.start)}, ${time(s.start)} to ${time(s.end)}${!s.free ? ', taken' : mine ? ', booked by you' : ', free'}`}>
                      {day(s.start)}, {time(s.start)}{!s.free ? ' (taken)' : mine ? ' (yours)' : ''}
                    </Button>
                  );
                })}
              </Cluster>
            </Stack>
          </CardBody>
        </Card>
      ))}

      <Dialog
        open={Boolean(pick)}
        onClose={() => setPick(null)}
        title={pick ? `Book ${pick.f.name}?` : ''}
        description={chosen ? `${day(chosen.start)}, ${time(chosen.start)} to ${time(chosen.end)} · ${pick!.f.location}` : undefined}
        size="sm"
        actions={
          <>
            <Button variant="secondary" onClick={() => setPick(null)}>Not now</Button>
            <Button variant="primary" disabled={Boolean(overlap)} onClick={() => { const b = book(pick!.f, pick!.slotId); setPick(null); toast.show({ title: 'Booked', description: `${b.facilityName}, ${day(b.start)} at ${time(b.start)}. It is on your Home and timetable.`, tone: 'success' }); }}>Book this slot</Button>
          </>
        }
      >
        {overlap ? (
          <Alert tone="warning" title={`You already have ${overlap.facilityName} at this time`}>Cancel that booking first if you want this one instead.</Alert>
        ) : (
          <p>Cancel up to 1 hour before if your plans change, so someone else can use it.</p>
        )}
      </Dialog>
    </Stack>
  );
}

const REQ_TONE: Record<ServiceRequest['status'], Tone> = { Submitted: 'neutral', 'In review': 'info', Approved: 'success', 'Needs action': 'warning' };

function Requests() {
  return (
    <Card as="section">
      <CardHead title="Your requests" level={3} actions={<LinkButton href="#in4sit" variant="secondary" size="sm" iconLeft="plus">New request in IN4SIT</LinkButton>} />
      <CardBody>
        <RowList>
          {api.requests().map((q) => (
            <Row key={q.id} leading={<Tile icon="file" />} title={q.title} meta={`Submitted ${day(q.submitted)} · ${q.owner} · Next: ${q.nextStep}`}
              action={<Badge tone={REQ_TONE[q.status]} icon={q.status === 'Approved' ? 'check-circle' : q.status === 'Needs action' ? 'alert' : 'clock'}>{q.status}</Badge>} />
          ))}
        </RowList>
      </CardBody>
    </Card>
  );
}

export function Services() {
  return (
    <Stack>
      <PageHeader title="Library and bookings" lead="Your library loans, room and facility bookings, and IN4SIT requests, in one place." />
      <Tabs
        label="Services"
        defaultValue="library"
        tabs={[
          { id: 'library', label: 'Library', panel: <Library /> },
          { id: 'facilities', label: 'Book a room or facility', panel: <Facilities /> },
          { id: 'requests', label: 'Requests', panel: <Requests /> },
        ]}
      />
    </Stack>
  );
}
