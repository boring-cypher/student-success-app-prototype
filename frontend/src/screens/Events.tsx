/** Events and clubs: optional opportunities, kept apart from required tasks. Saved events show on Home. */
import { useState } from 'react';
import { Badge, Button, Card, CardBody, Chip, Cluster, DateTile, PageHeader, Row, RowList, Stack, useToast } from '@sit-canvas/react';
import { api } from '../api';
import { day, dayNum, month, time } from '../format';
import { useStore } from '../store';
import type { CampusEvent } from '../types';

const TAGS: CampusEvent['tags'][number][] = ['Career', 'Talks', 'Arts', 'Sport', 'Community'];

export function Events() {
  const [tags, setTags] = useState<string[]>([]);
  const { saved, toggleSaved } = useStore();
  const toast = useToast();
  const list = api.events().filter((e) => !tags.length || e.tags.some((t) => tags.includes(t)));

  return (
    <Stack>
      <PageHeader title="Events and clubs" lead="Things you can join this fortnight. All optional. Save one and it shows on your Home." />
      <Cluster>
        {TAGS.map((t) => (
          <Chip key={t} pressed={tags.includes(t)} onPressedChange={(on) => setTags(on ? [...tags, t] : tags.filter((x) => x !== t))}>{t}</Chip>
        ))}
      </Cluster>
      <Card>
        <CardBody>
          <RowList>
            {list.map((e) => {
              const on = saved.includes(e.id);
              return (
                <Row
                  key={e.id}
                  leading={<DateTile day={dayNum(e.start)} month={month(e.start)} />}
                  title={e.title}
                  meta={<>{day(e.start)}, {time(e.start)} · {e.venue} · {e.organiser} {e.tags.map((t) => <Badge key={t}>{t}</Badge>)}</>}
                  action={
                    <Button variant={on ? 'quiet' : 'secondary'} size="sm" iconLeft={on ? 'check' : 'plus'} aria-pressed={on}
                      onClick={() => { toggleSaved(e.id); toast.show({ title: on ? 'Removed from your saved events' : 'Saved', description: e.title, tone: on ? 'info' : 'success' }); }}>
                      {on ? 'Saved' : 'Save'}
                    </Button>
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
