/**
 * Get help: options rather than one answer, each with a named person and one action. Sensitive help is private
 * by default. Open cases show who owns them and what happens next, so help is followed through.
 */
import { useState } from 'react';
import { ActivityLog, Badge, Button, Card, CardBody, CardHead, CardGrid, Dialog, PageHeader, Radio, Fieldset, Row, RowList, Stack, Tile, useToast } from '@sit-canvas/react';
import { api, TODAY } from '../api';
import { day, time } from '../format';
import { useStore } from '../store';
import type { Appointment } from '../types';

/** Which kind of appointment each help option makes. */
const KIND: Record<string, Appointment['kind']> = { o2: 'advisor', o4: 'counsellor', o5: 'financial-aid' };

/** "4:30 pm" to "16:30". */
function to24h(label: string) {
  const [hm, ap] = label.split(' ');
  const [h, m] = hm.split(':').map(Number);
  return `${String((h % 12) + (ap === 'pm' ? 12 : 0)).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

export function Support() {
  const opts = api.supportOptions();
  const cases = api.cases();
  const { heldSeat, holdSeat, appoint } = useStore();
  const toast = useToast();
  const [booking, setBooking] = useState<string | null>(null);
  const [slot, setSlot] = useState('4:00 pm');
  const current = opts.find((o) => o.id === booking);

  const act = (id: string) => {
    if (id === 'o1') { holdSeat(); toast.show({ title: 'Seat held', description: 'Peer tutoring clinic, Mon 22 Feb, 3:00 pm. Added to your timetable.', tone: 'success' }); return; }
    if (id === 'o3') { toast.show({ title: 'Opening the refresher in xSiTe' }); return; }
    setBooking(id);
  };

  return (
    <Stack>
      <PageHeader title="Get help" lead="Your journey, your pace. Pick what suits you: each option names the person who will help." />

      <section aria-labelledby="opts-h">
        <Stack>
          <h2 className="sit-h2" id="opts-h">Ways to get help this week</h2>
          <CardGrid>
            {opts.map((o) => (
              <Card key={o.id} as="article">
                <CardBody>
                  <Stack>
                    <Tile icon={o.icon} />
                    <h3 className="sit-h3">{o.title}</h3>
                    <p>{o.detail}</p>
                    <RowList plain>
                      <Row title={o.person} meta={o.next} />
                    </RowList>
                    {o.private && <div><Badge tone="accent" icon="key">Private to you</Badge></div>}
                    {o.id === 'o1' && heldSeat ? (
                      <div><Badge tone="success" icon="check-circle">Seat held</Badge></div>
                    ) : (
                      <Button variant={o.private ? 'primary' : 'secondary'} onClick={() => act(o.id)}>{o.action}</Button>
                    )}
                  </Stack>
                </CardBody>
              </Card>
            ))}
          </CardGrid>
        </Stack>
      </section>

      <Card as="section">
        <CardHead title="Your open cases" />
        <CardBody>
          <Stack>
            {cases.map((k) => (
              <Stack key={k.id}>
                <RowList plain>
                  <Row
                    leading={<Tile icon="user" />}
                    title={k.topic}
                    meta={`Owned by ${k.owner.name}, ${k.owner.role}`}
                    action={<Badge tone={k.status === 'Waiting for you' ? 'warning' : 'info'} icon={k.status === 'Waiting for you' ? 'alert' : 'clock'}>{k.status}</Badge>}
                  />
                </RowList>
                <ActivityLog items={k.updates.map((u) => ({ time: `${day(u.at)}, ${time(u.at)}`, dateTime: u.at, children: u.text }))} />
                <div>
                  <Button variant="primary" iconLeft="file">Upload your income statement</Button>
                </div>
              </Stack>
            ))}
          </Stack>
        </CardBody>
      </Card>

      <Dialog
        open={Boolean(current)}
        onClose={() => setBooking(null)}
        title={current ? `${current.action}: ${current.title.toLowerCase()}` : ''}
        description={current?.private ? 'Only you and the counsellor see this booking. It does not appear on your shared timetable.' : current?.person}
        size="sm"
        actions={
          <>
            <Button variant="secondary" onClick={() => setBooking(null)}>Not now</Button>
            <Button variant="primary" onClick={() => { appoint({ kind: KIND[current!.id] ?? 'advisor', optionId: current!.id, withWhom: current!.person, start: `${TODAY}T${to24h(slot)}`, private: Boolean(current!.private) }); setBooking(null); toast.show({ title: 'Booked', description: `${current!.person}, today at ${slot}.`, tone: 'success' }); }}>Confirm {slot}</Button>
          </>
        }
      >
        <Fieldset legend="Choose a time">
          {['4:00 pm', '4:30 pm', '5:00 pm'].map((t) => (
            <Radio key={t} name="slot" label={`Today, ${t}`} checked={slot === t} onChange={() => setSlot(t)} />
          ))}
        </Fieldset>
      </Dialog>
    </Stack>
  );
}
