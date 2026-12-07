/**
 * First-trimester checklist: the must-dos that hold back results if missed, then the optional ones.
 */
import { Alert, Badge, Card, CardBody, CardHead, Checkbox, PageHeader, Progress, Row, RowList, Stack } from '@sit-canvas/react';
import { api } from '../api';
import { day, relDay } from '../format';
import { useStore } from '../store';
import type { OnboardingTask } from '../types';

function TaskList({ tasks }: { tasks: OnboardingTask[] }) {
  const { done, toggleDone } = useStore();
  return (
    <RowList>
      {tasks.map((t) =>
        t.done ? (
          <Row key={t.id} title={t.title} meta={t.detail} action={<Badge tone="success" icon="check-circle">Done</Badge>} />
        ) : (
          <Row
            key={t.id}
            title={<Checkbox label={t.title} checked={done.includes(t.id)} onChange={() => toggleDone(t.id)} />}
            meta={`${t.detail}${t.due ? `. Due ${day(t.due)} (${relDay(t.due)})` : ''}`}
            action={done.includes(t.id) ? <Badge tone="success" icon="check">Ticked</Badge> : t.due ? <Badge tone="warning" icon="clock">Due {relDay(t.due)}</Badge> : undefined}
          />
        ),
      )}
    </RowList>
  );
}

export function Onboarding() {
  const tasks = api.onboarding();
  const { done } = useStore();
  const req = tasks.filter((t) => t.required);
  const opt = tasks.filter((t) => !t.required);
  const reqDone = req.filter((t) => t.done || done.includes(t.id)).length;

  return (
    <Stack>
      <PageHeader title="First-trimester checklist" lead="What every new SITizen needs to finish, in one list. You do not need to know which office runs each one." />
      <Progress value={reqDone} max={req.length} label={`Must-dos: ${reqDone} of ${req.length} done`} />
      <Alert tone="info" title="Three micro-modules must be done in your first trimester">
        SIT Student Honour Code, Respect and Consent, and Campus Health and Safety. If they are not done, your results are held back at the end of the trimester.
      </Alert>
      <Card as="section">
        <CardHead title="Must-dos" />
        <CardBody><TaskList tasks={req} /></CardBody>
      </Card>
      <Card as="section">
        <CardHead title="Recommended" />
        <CardBody><TaskList tasks={opt} /></CardBody>
      </Card>
    </Stack>
  );
}
