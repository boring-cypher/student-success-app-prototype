/** Explore programmes: SIT's programmes and how to apply, for prospective students (PET now, CET later). */
import { Badge, Card, CardBody, LinkButton, PageHeader, Row, RowList, Stack, Tile } from '@sit-canvas/react';
import { api } from '../api';
import { day } from '../format';

export function Programmes() {
  return (
    <Stack>
      <PageHeader title="Explore programmes" lead="Degrees designed with industry. Share this with friends who are thinking of applying." />
      <Card>
        <CardBody>
          <RowList>
            {api.programmes().map((g) => (
              <Row
                key={g.id}
                leading={<Tile icon="cap" />}
                title={g.title}
                meta={`${g.cluster} · ${g.mode} · ${g.open ? `applications close ${day(g.closes)}` : 'applications closed'}`}
                action={g.open ? <LinkButton href="#apply" variant="secondary" size="sm">How to apply</LinkButton> : <Badge icon="clock">Closed</Badge>}
              />
            ))}
          </RowList>
        </CardBody>
      </Card>
    </Stack>
  );
}
