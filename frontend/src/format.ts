/** Date and time wording, in the SIT style: "Thu 18 Feb", "2:00 pm", "in 2 h 18 min". */
import { NOW } from './api';

const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export const d = (iso: string) => new Date(iso.length === 10 ? `${iso}T00:00` : iso);

export function time(iso: string) {
  const t = d(iso);
  const h = t.getHours();
  const m = t.getMinutes();
  return `${h % 12 || 12}${m ? ':' + String(m).padStart(2, '0') : ''} ${h < 12 ? 'am' : 'pm'}`;
}

export function day(iso: string) {
  const t = d(iso);
  return `${DAYS[t.getDay()]} ${t.getDate()} ${MONTHS[t.getMonth()]}`;
}

export const dayNum = (iso: string) => String(d(iso).getDate()).padStart(2, '0');
export const month = (iso: string) => MONTHS[d(iso).getMonth()];
export const weekday = (iso: string) => DAYS[d(iso).getDay()];

export function sameDay(a: string | Date, b: string | Date) {
  const x = typeof a === 'string' ? d(a) : a;
  const y = typeof b === 'string' ? d(b) : b;
  return x.getFullYear() === y.getFullYear() && x.getMonth() === y.getMonth() && x.getDate() === y.getDate();
}

/** Whole days from today (0 = today), counted by calendar date. */
export function daysFrom(iso: string, now = NOW) {
  const a = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const t = d(iso);
  const b = new Date(t.getFullYear(), t.getMonth(), t.getDate());
  return Math.round((b.getTime() - a.getTime()) / 86400000);
}

export function relDay(iso: string) {
  const n = daysFrom(iso);
  if (n === 0) return 'today';
  if (n === 1) return 'tomorrow';
  if (n === -1) return 'yesterday';
  return n > 0 ? `in ${n} days` : `${-n} days ago`;
}

/** "in 2 h 18 min" from now. */
export function untilNow(iso: string, now = NOW) {
  const mins = Math.round((d(iso).getTime() - now.getTime()) / 60000);
  if (mins <= 0) return 'now';
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  return `in ${h ? `${h} h ` : ''}${m} min`.replace(' 0 min', '');
}

export const sgd = (n: number) => `S$${n.toFixed(2)}`;
