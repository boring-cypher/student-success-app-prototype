/** Small pieces shared by several screens. All built from SIT Canvas components. */
import { Badge, Button, DateTile, Icon, PassCard, Row, Stack, Tile, type IconName } from '@sit-canvas/react';
import { api, NOW } from '../api';
import { d, day, dayNum, month, time, untilNow } from '../format';
import type { ClassSession, ReqStatus } from '../types';

export function PassView({ onShowQr }: { onShowQr?: () => void }) {
  const st = api.student();
  return (
    <Stack>
      <PassCard
        caption="Digital student pass"
        name={st.name}
        meta={`${st.id} · Year ${st.year} · valid until ${day(st.passValidUntil)} ${d(st.passValidUntil).getFullYear()}`}
        action={onShowQr ? <Button variant="on-dark" size="sm" iconLeft="qr" onClick={onShowQr}>Show QR</Button> : undefined}
      />
      {!onShowQr && (
        <p className="sit-muted">
          <Icon name="qr" size="lg" /> In the live app, a QR code that refreshes every 30 seconds appears here.
        </p>
      )}
    </Stack>
  );
}

const REQ: Record<ReqStatus, { tone: 'success' | 'info' | 'neutral' | 'warning'; icon: IconName; text: string }> = {
  done: { tone: 'success', icon: 'check-circle', text: 'Done' },
  'in-progress': { tone: 'info', icon: 'clock', text: 'In progress' },
  'not-started': { tone: 'warning', icon: 'alert', text: 'Not started' },
  locked: { tone: 'neutral', icon: 'key', text: 'Not yet open' },
};

/** Status always shows a word and an icon, never colour alone. */
export function ReqBadge({ status }: { status: ReqStatus }) {
  const r = REQ[status];
  return <Badge tone={r.tone} icon={r.icon}>{r.text}</Badge>;
}

/** One class in a list: time, module, venue, and what changed. */
export function ClassRow({ c, showDate }: { c: ClassSession; showDate?: boolean }) {
  const now = NOW.getTime();
  const past = d(c.end).getTime() < now;
  const live = d(c.start).getTime() <= now && !past;
  const soon = !past && !live && d(c.start).getTime() - now < 4 * 3600 * 1000;
  return (
    <Row
      leading={showDate ? <DateTile day={dayNum(c.start)} month={month(c.start)} /> : <Tile icon={c.kind === 'Lab' ? 'flask' : c.kind === 'Tutorial' ? 'users' : 'book'} />}
      title={`${c.moduleTitle} (${c.kind.toLowerCase()})`}
      meta={
        <>
          {time(c.start)} to {time(c.end)} · {c.venue}
          {c.previousVenue && <> · moved from {c.previousVenue}</>}
        </>
      }
      action={
        past ? <Badge icon="check">Done</Badge>
          : live ? <Badge tone="primary" icon="clock">Now</Badge>
          : c.previousVenue ? <Badge tone="warning" icon="pin">New venue</Badge>
          : soon ? <Badge tone="info" icon="clock">{untilNow(c.start)}</Badge>
          : undefined
      }
    />
  );
}
