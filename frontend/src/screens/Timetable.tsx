/**
 * Timetable and exams: this week's classes by day, the exam schedule, and venue changes called out first.
 * Data: IN4SIT timetable and exam feeds (mocked in api.ts).
 */
import { useState } from 'react';
import { Alert, Badge, Card, CardBody, CardHead, DateTile, PageHeader, Row, RowList, SegmentedControl, Stack } from '@sit-canvas/react';
import { api, TODAY, TRIMESTER } from '../api';
import { day, dayNum, month, relDay, sameDay, time } from '../format';
import { ClassRow } from './parts';

type View = 'week' | 'exams';

export function Timetable() {
  const [view, setView] = useState<View>('week');
  const classes = api.timetable();
  const exams = api.exams();
  const days = [...new Set(classes.map((c) => c.start.slice(0, 10)))];
  const moved = classes.filter((c) => c.previousVenue && c.start.slice(0, 10) >= TODAY);
  const movedExams = exams.filter((x) => x.previousVenue);

  return (
    <Stack>
      <PageHeader eyebrow={`${TRIMESTER.name} · Week ${TRIMESTER.week}`} title="Timetable and exams" lead="Your classes this week and your exam schedule, from IN4SIT." />

      {moved.map((c) => (
        <Alert key={c.id} tone="warning" title={`${c.moduleTitle} ${c.kind.toLowerCase()} has moved`}>
          {day(c.start)} at {time(c.start)}: now in {c.venue} (was {c.previousVenue}).
        </Alert>
      ))}
      {movedExams.map((x) => (
        <Alert key={x.id} tone="warning" title={`${x.moduleTitle} exam venue changed`}>
          {day(x.start)} at {time(x.start)}: now in {x.venue} (was {x.previousVenue}).
        </Alert>
      ))}

      <SegmentedControl<View>
        label="Show"
        value={view}
        onChange={setView}
        options={[{ value: 'week', label: 'This week' }, { value: 'exams', label: `Exams (${exams.length})` }]}
      />

      {view === 'week' ? (
        days.map((dd) => (
          <Card key={dd} as="section">
            <CardHead title={day(dd)} actions={sameDay(dd, TODAY) ? <Badge tone="primary" icon="calendar">Today</Badge> : undefined} />
            <CardBody>
              <RowList>
                {classes.filter((c) => c.start.startsWith(dd)).map((c) => <ClassRow key={c.id} c={c} />)}
              </RowList>
            </CardBody>
          </Card>
        ))
      ) : (
        <Card as="section">
          <CardHead title="Exam schedule" />
          <CardBody>
            <RowList>
              {exams.map((x) => (
                <Row
                  key={x.id}
                  leading={<DateTile day={dayNum(x.start)} month={month(x.start)} />}
                  title={`${x.moduleTitle} (${x.moduleCode})`}
                  meta={`${day(x.start)}, ${time(x.start)} · ${x.durationMins / 60} hours · ${x.venue}${x.seat ? ` · seat ${x.seat}` : ''}`}
                  action={x.previousVenue ? <Badge tone="warning" icon="pin">New venue</Badge> : <Badge icon="clock">{relDay(x.start)}</Badge>}
                />
              ))}
            </RowList>
          </CardBody>
        </Card>
      )}
    </Stack>
  );
}
