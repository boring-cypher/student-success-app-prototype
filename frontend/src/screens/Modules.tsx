/**
 * Module planner and registration helper. Registration itself stays in IN4SIT (first come, first served);
 * this screen takes the guesswork out before the window opens: prerequisites, clashes, credits, places left,
 * backups ready, and a reminder.
 */
import { Alert, Badge, Button, Card, CardBody, CardHead, CardGrid, LinkButton, PageHeader, PickCard, Row, RowList, Stack, Stepper, Table, useToast } from '@sit-canvas/react';
import { api } from '../api';
import { day, relDay, time } from '../format';
import { useStore } from '../store';
import type { ModuleOffering } from '../types';

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'] as const;
const mins = (t: string) => Number(t.slice(0, 2)) * 60 + Number(t.slice(3));
const hm = (t: string) => time(`2027-01-01T${t}`);

/** "2027-02-22T09:00" to "2027-02-22T08:45". */
function fifteenBefore(iso: string) {
  const t = new Date(new Date(iso).getTime() - 15 * 60000);
  const p = (n: number) => String(n).padStart(2, '0');
  return `${t.getFullYear()}-${p(t.getMonth() + 1)}-${p(t.getDate())}T${p(t.getHours())}:${p(t.getMinutes())}`;
}

function clashes(mods: ModuleOffering[]) {
  const out: Array<[ModuleOffering, ModuleOffering, string]> = [];
  for (let i = 0; i < mods.length; i++)
    for (let j = i + 1; j < mods.length; j++)
      for (const a of mods[i].slots)
        for (const b of mods[j].slots)
          if (a.day === b.day && mins(a.start) < mins(b.end) && mins(b.start) < mins(a.end))
            out.push([mods[i], mods[j], `${a.day} ${hm(a.start > b.start ? a.start : b.start)}`]);
  return out;
}

export function Modules() {
  const reg = api.registration();
  const all = api.offerings();
  const taking = new Set(api.timetable().map((c) => c.moduleCode));
  const { plan, setPlan, backups, setBackups, remind } = useStore();
  const toast = useToast();

  const prereqOk = (m: ModuleOffering) => m.prerequisites.every((p) => reg.completedModules.includes(p) || taking.has(p));
  const byCode = (c: string) => all.find((m) => m.code === c)!;
  const planned = plan.map(byCode);
  const credits = planned.reduce((s, m) => s + m.credits, 0);
  const clash = clashes(planned);
  const step = clash.length || !planned.length ? 0 : 1;

  const toggle = (code: string, on: boolean) => {
    setPlan(on ? [...plan, code] : plan.filter((c) => c !== code));
    if (on) setBackups(backups.filter((c) => c !== code));
  };
  const move = (code: string, to: 'plan' | 'backup') => {
    if (to === 'backup') { setPlan(plan.filter((c) => c !== code)); setBackups([...backups, code]); }
    else { setBackups(backups.filter((c) => c !== code)); setPlan([...plan, code]); }
  };

  const rows = planned
    .flatMap((m) => m.slots.map((s, i) => ({ id: `${m.code}-${i}`, day: s.day, start: s.start, when: `${hm(s.start)} to ${hm(s.end)}`, module: `${m.code} ${m.title}`, kind: s.kind })))
    .sort((a, b) => DAYS.indexOf(a.day) - DAYS.indexOf(b.day) || a.start.localeCompare(b.start));

  return (
    <Stack>
      <PageHeader
        eyebrow={reg.trimester}
        title="Module planner"
        lead="Plan before registration opens, so you are ready in the first minute and have a backup if a class fills up."
      />

      <Alert
        tone="info"
        title={`Registration opens ${day(reg.opens)} at ${time(reg.opens)} (${relDay(reg.opens)})`}
        action={<Button variant="secondary" size="sm" iconLeft="bell" onClick={() => { const at = fifteenBefore(reg.opens); remind('module-registration', at); toast.show({ title: 'Reminder set', description: `We will remind you at ${time(at)} on ${day(reg.opens)}.`, tone: 'success' }); }}>Remind me 15 minutes before</Button>}
      >
        Places are given first come, first served in IN4SIT. The window closes {day(reg.closes)} at {time(reg.closes)}. You can take up to {reg.maxCredits} credits.
      </Alert>

      <Stepper
        label="Registration steps"
        current={step}
        steps={[
          { label: 'Plan your modules', description: 'Choose and check' },
          { label: 'Get your backups ready', description: 'In case a class is full' },
          { label: 'Register in IN4SIT', description: `From ${day(reg.opens)}` },
          { label: 'Confirm your timetable', description: 'Check it here afterwards' },
        ]}
      />

      <Card as="section">
        <CardHead title={`Your plan: ${credits} of ${reg.maxCredits} credits`} />
        <CardBody>
          <Stack>
            {clash.map(([a, b, when]) => (
              <Alert key={a.code + b.code} tone="danger" title={`${a.code} and ${b.code} clash on ${when}`}>
                Swap one of them, or keep one as a backup.
              </Alert>
            ))}
            {credits > reg.maxCredits && <Alert tone="warning" title={`${credits} credits is over the limit of ${reg.maxCredits}`}>Move a module to your backups.</Alert>}
            {!clash.length && planned.length > 0 && credits <= reg.maxCredits && (
              <Alert tone="success" title="No clashes, and within your credit limit" />
            )}
            <RowList>
              {planned.map((m, i) => (
                <Row
                  key={m.code}
                  title={`${i + 1}. ${m.code} ${m.title}`}
                  meta={`${m.kind} · ${m.credits} credits · ${m.placesLeft} of ${m.places} places left`}
                  action={<Button variant="quiet" size="sm" onClick={() => move(m.code, 'backup')}>Make backup</Button>}
                />
              ))}
            </RowList>
            {rows.length > 0 && (
              <Table
                label="Draft weekly timetable"
                getRowId={(r) => r.id}
                rows={rows}
                columns={[
                  { key: 'day', header: 'Day' },
                  { key: 'when', header: 'Time' },
                  { key: 'module', header: 'Module' },
                  { key: 'kind', header: 'Class' },
                ]}
              />
            )}
          </Stack>
        </CardBody>
      </Card>

      <Card as="section">
        <CardHead title="Backups, in order" />
        <CardBody>
          <RowList>
            {backups.map((c, i) => {
              const m = byCode(c);
              return (
                <Row
                  key={c}
                  title={`${i + 1}. ${m.code} ${m.title}`}
                  meta={`${m.credits} credits · ${m.placesLeft} places left`}
                  action={<Button variant="quiet" size="sm" onClick={() => move(c, 'plan')}>Move to plan</Button>}
                />
              );
            })}
          </RowList>
        </CardBody>
      </Card>

      <section aria-labelledby="mods-h">
        <Stack>
          <h2 className="sit-h2" id="mods-h">Modules offered</h2>
          <CardGrid>
            {all.map((m) => {
              const ok = prereqOk(m);
              const few = m.placesLeft / m.places < 0.15;
              return (
                <PickCard
                  key={m.code}
                  title={`${m.code} ${m.title}`}
                  art={m.kind}
                  ariaLabel={`Add ${m.code} ${m.title} to your plan`}
                  checked={plan.includes(m.code)}
                  disabled={!ok}
                  onChange={(on) => toggle(m.code, on)}
                  meta={[
                    { icon: 'clock', text: m.slots.map((s) => `${s.day} ${hm(s.start)}`).join(', ') },
                    { icon: 'users', text: `${m.placesLeft} of ${m.places} places left` },
                    { icon: 'book', text: m.prerequisites.length ? `Needs ${m.prerequisites.join(', ')}` : 'No prerequisites' },
                  ]}
                  badge={
                    !ok ? <Badge tone="neutral" icon="key">Prerequisite not met</Badge>
                      : few ? <Badge tone="warning" icon="alert">Few places left</Badge>
                      : m.kind === 'Core' ? <Badge tone="accent">Core</Badge>
                      : undefined
                  }
                />
              );
            })}
          </CardGrid>
        </Stack>
      </section>

      <div>
        <LinkButton href="#in4sit" variant="primary" iconRight="arrow-right">Open IN4SIT module registration</LinkButton>
      </div>
    </Stack>
  );
}
