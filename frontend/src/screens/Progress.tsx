/**
 * Graduation progress: "Am I on track to graduate?" Every requirement with its status, what happens if it is
 * missed, and where to do it. DiCE is shown in full: unlock steps, all 13 micro-modules, the due date.
 */
import { Accordion, Alert, AutoGrid, Badge, Card, CardBody, CardHead, LinkButton, PageHeader, Progress as Bar, Row, RowList, Stack, StatCard, Tile } from '@sit-canvas/react';
import { api } from '../api';
import { day, relDay } from '../format';
import { ReqBadge } from './parts';

export function Progress() {
  const reqs = api.requirements();
  const dice = api.dice();
  const done = dice.units.filter((u) => u.status === 'done');
  const left = dice.units.filter((u) => u.status !== 'done');
  const reqDone = reqs.filter((r) => r.status === 'done').length;
  const needsAction = reqs.filter((r) => r.status === 'in-progress' || r.status === 'not-started');

  return (
    <Stack>
      <PageHeader title="Graduation progress" lead="Am I on track to graduate? Every requirement, what is done and what is left." />

      <AutoGrid>
        <StatCard label="DiCE micro-modules" value={`${done.length} of ${dice.units.length}`} lead>
          <Badge tone="info" icon="clock">Due {day(dice.due)}</Badge>
        </StatCard>
        <StatCard label="Requirements done" value={`${reqDone} of ${reqs.length}`}>
          <span className="sit-muted">{needsAction.length} in progress or to start</span>
        </StatCard>
        <StatCard label="Next due" value="DiCE">
          <span className="sit-muted">{day(dice.due)}, {relDay(dice.due)}</span>
        </StatCard>
      </AutoGrid>

      <Card as="section">
        <CardHead title="Digital Competency Essentials (DiCE)" actions={<LinkButton href="#xsite" variant="secondary" size="sm" iconRight="arrow-right">Open DiCE on xSiTe</LinkButton>} />
        <CardBody>
          <Stack>
            <Bar value={done.length} max={dice.units.length} label={`${done.length} of ${dice.units.length} micro-modules done`} />
            <Alert tone="info" title={`${left.length} micro-modules left, due ${day(dice.due)}`}>
              DiCE is a compulsory {dice.credits}-credit pass/fail module. You need every micro-module to graduate.
            </Alert>
            <RowList>
              {left.map((u) => (
                <Row key={u.id} leading={<Tile icon="laptop" />} title={`${u.code} ${u.title}`} action={<ReqBadge status={u.status} />} />
              ))}
            </RowList>
            <Accordion
              headingLevel={3}
              items={[
                {
                  id: 'unlock',
                  title: `Unlock steps (${dice.unlockSteps.filter((x) => x.done).length} of ${dice.unlockSteps.length} done)`,
                  content: (
                    <RowList plain>
                      {dice.unlockSteps.map((x) => <Row key={x.id} title={x.title} action={<ReqBadge status={x.done ? 'done' : 'not-started'} />} />)}
                    </RowList>
                  ),
                },
                {
                  id: 'done',
                  title: `Completed micro-modules (${done.length})`,
                  content: (
                    <RowList plain>
                      {done.map((u) => <Row key={u.id} title={`${u.code} ${u.title}`} action={<ReqBadge status="done" />} />)}
                    </RowList>
                  ),
                },
              ]}
            />
          </Stack>
        </CardBody>
      </Card>

      <Card as="section">
        <CardHead title="All graduation requirements" />
        <CardBody>
          <RowList>
            {reqs.map((r) => (
              <Row
                key={r.id}
                leading={<Tile icon={r.status === 'done' ? 'check' : r.status === 'locked' ? 'key' : 'clipboard'} />}
                title={r.title}
                meta={
                  <>
                    {r.detail}
                    {r.due && r.status !== 'done' ? `. Due ${day(r.due)}.` : ''}
                    {r.consequence && r.status !== 'done' ? ` ${r.consequence}` : ''}
                  </>
                }
                action={<ReqBadge status={r.status} />}
              />
            ))}
          </RowList>
        </CardBody>
      </Card>
    </Stack>
  );
}
