/**
 * Deadlines: everything due from xSiTe, grouped by week, with a workload view so crunch weeks show early.
 */
import { Badge, BarChart, Card, CardBody, CardHead, LinkButton, PageHeader, Row, RowList, Stack, Tile } from '@sit-canvas/react';
import { api, TODAY } from '../api';
import { d, day, daysFrom, relDay, time } from '../format';
import type { Deadline } from '../types';

/** Monday of the week that contains the date. */
function monday(iso: string) {
  const t = d(iso.slice(0, 10));
  t.setDate(t.getDate() - ((t.getDay() + 6) % 7));
  return `${t.getFullYear()}-${String(t.getMonth() + 1).padStart(2, '0')}-${String(t.getDate()).padStart(2, '0')}`;
}

function DeadlineRow({ x }: { x: Deadline }) {
  const n = daysFrom(x.due);
  return (
    <Row
      leading={<Tile icon={x.submitted ? 'check' : 'file'} />}
      title={x.title}
      meta={`${x.moduleCode} · ${day(x.due)}, ${time(x.due)}${x.weightPct ? ` · ${x.weightPct}% of the module` : ''}`}
      action={
        x.submitted ? <Badge tone="success" icon="check-circle">Submitted</Badge>
          : <Badge tone={n <= 1 ? 'warning' : 'neutral'} icon="clock">Due {relDay(x.due)}</Badge>
      }
    />
  );
}

export function Deadlines() {
  const all = api.deadlines().slice().sort((a, b) => a.due.localeCompare(b.due));
  const open = all.filter((x) => !x.submitted && daysFrom(x.due) >= 0);
  const done = all.filter((x) => x.submitted);
  const thisWeek = monday(TODAY);
  const weeks = [...new Set(open.map((x) => monday(x.due)))];
  const label = (w: string) => (w === thisWeek ? 'This week' : daysFrom(w) <= 7 ? 'Next week' : `Week of ${day(w)}`);
  const load = weeks.map((w) => ({ label: label(w), value: open.filter((x) => monday(x.due) === w).reduce((s, x) => s + (x.weightPct ?? 0), 0) }));
  const heaviest = load.reduce((a, b) => (b.value > a.value ? b : a), load[0]);

  return (
    <Stack>
      <PageHeader
        title="Deadlines"
        lead="Stay ahead. Everything due on xSiTe, in one place."
        actions={<LinkButton href="#xsite" variant="secondary" iconRight="arrow-right">Open xSiTe</LinkButton>}
      />

      <Card as="section">
        <CardHead title="Workload by week" />
        <CardBody>
          <Stack>
            <p>{heaviest.label} carries the most marks: {heaviest.value}% across your modules. Plan ahead for it.</p>
            <BarChart
              items={load}
              max={40}
              unit="%"
              ariaLabel={`Share of module marks due each week: ${load.map((l) => `${l.label} ${l.value}%`).join(', ')}.`}
            />
          </Stack>
        </CardBody>
      </Card>

      {weeks.map((w) => (
        <Card key={w} as="section">
          <CardHead title={label(w)} />
          <CardBody>
            <RowList>{open.filter((x) => monday(x.due) === w).map((x) => <DeadlineRow key={x.id} x={x} />)}</RowList>
          </CardBody>
        </Card>
      ))}

      <Card as="section">
        <CardHead title="Submitted" />
        <CardBody>
          <RowList>{done.map((x) => <DeadlineRow key={x.id} x={x} />)}</RowList>
        </CardBody>
      </Card>
    </Stack>
  );
}
