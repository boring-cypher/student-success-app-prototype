/**
 * What the student changes in the app: bookings, renewals, module plan, saved events, ticks, appointments and IWSP
 * choices. Each change shows straight away and is saved to the API. If the server refuses (for example, someone
 * else just took the room), the change is undone and a toast says why.
 */
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { useToast } from '@sit-canvas/react';
import { api, newId, remote } from './api';
import type { Appointment, Booking, Facility, IwspStatus, Loan, NextStep } from './types';

export interface Store {
  bookings: Booking[];
  book: (f: Facility, slotId: string) => Booking;
  cancel: (bookingId: string) => void;
  loans: Loan[];
  renew: (loanId: string) => void;
  plan: string[]; // module codes in priority order
  setPlan: (codes: string[]) => void;
  backups: string[];
  setBackups: (codes: string[]) => void;
  saved: string[]; // event ids
  toggleSaved: (id: string) => void;
  done: string[]; // onboarding task ids ticked in the app
  toggleDone: (id: string) => void;
  heldSeat: boolean;
  holdSeat: () => void;
  appointments: Appointment[];
  appoint: (a: Omit<Appointment, 'id'>) => void;
  remind: (kind: string, remindAt: string) => void;
  iwsp: IwspStatus;
  /** Resolves true once the server has saved it. */
  choosePreference: (preference: string) => Promise<boolean>;
  nextStep: NextStep;
}

const Ctx = createContext<Store | null>(null);

const addDays = (iso: string, n: number) => {
  const t = new Date(`${iso}T00:00`);
  t.setDate(t.getDate() + n);
  return `${t.getFullYear()}-${String(t.getMonth() + 1).padStart(2, '0')}-${String(t.getDate()).padStart(2, '0')}`;
};

export function StoreProvider({ children }: { children: ReactNode }) {
  const toast = useToast();
  const [bookings, setBookings] = useState<Booking[]>(api.initialBookings());
  const [loans, setLoans] = useState<Loan[]>(api.library().loans);
  const [plan, setPlan] = useState<string[]>(api.modulePlan().plan);
  const [backups, setBackups] = useState<string[]>(api.modulePlan().backups);
  const [saved, setSaved] = useState<string[]>(api.savedEvents());
  const [done, setDone] = useState<string[]>(api.onboardingTicks());
  const [appointments, setAppointments] = useState<Appointment[]>(api.appointments());
  const [iwsp, setIwsp] = useState<IwspStatus>(api.iwsp());
  const [nextStep, setNextStep] = useState<NextStep>(api.nextStep());

  const refreshNextStep = useCallback(() => {
    remote.nextStep().then(setNextStep, () => undefined);
  }, []);

  /** Saves in the background; on failure runs undo() and tells the student what happened. */
  const persist = useCallback(
    (what: string, call: () => Promise<unknown>, undo: () => void) => {
      call().then(refreshNextStep, (e: Error) => {
        undo();
        toast.show({ title: `${what} was not saved`, description: e.message, tone: 'danger' });
      });
    },
    [toast, refreshNextStep],
  );

  // The planner changes plan and backups together, so save them together once the change settles.
  const savedPlan = useRef({ plan, backups });
  useEffect(() => {
    const last = savedPlan.current;
    if (last.plan.join() === plan.join() && last.backups.join() === backups.join()) return;
    const t = setTimeout(() => {
      remote.savePlan({ plan, backups }).then(
        (p) => { savedPlan.current = p; refreshNextStep(); },
        (e: Error) => {
          setPlan(last.plan);
          setBackups(last.backups);
          toast.show({ title: 'Your module plan was not saved', description: e.message, tone: 'danger' });
        },
      );
    }, 400);
    return () => clearTimeout(t);
  }, [plan, backups, toast, refreshNextStep]);

  const value = useMemo<Store>(() => ({
    bookings,
    book: (f, slotId) => {
      const sl = f.slots.find((x) => x.id === slotId)!;
      const b: Booking = { id: newId('b'), facilityId: f.id, facilityName: f.name, location: f.location, start: sl.start, end: sl.end };
      setBookings((xs) => [...xs, b].sort((a, c) => a.start.localeCompare(c.start)));
      persist('Your booking', () => remote.book({ id: b.id, facilityId: f.id, slotId }), () => setBookings((xs) => xs.filter((x) => x.id !== b.id)));
      return b;
    },
    cancel: (id) => {
      const gone = bookings.find((b) => b.id === id);
      setBookings((xs) => xs.filter((b) => b.id !== id));
      persist('Your cancellation', () => remote.cancelBooking(id), () => gone && setBookings((xs) => [...xs, gone].sort((a, c) => a.start.localeCompare(c.start))));
    },
    loans,
    renew: (id) => {
      const before = loans.find((l) => l.id === id);
      if (!before) return;
      setLoans((xs) => xs.map((l) => (l.id === id ? { ...l, due: addDays(l.due, 14), renewalsLeft: l.renewalsLeft - 1 } : l)));
      persist('Your renewal', () => remote.renew(id).then((saved) => setLoans((xs) => xs.map((l) => (l.id === id ? saved : l)))),
        () => setLoans((xs) => xs.map((l) => (l.id === id ? before : l))));
    },
    plan, setPlan, backups, setBackups,
    saved,
    toggleSaved: (id) => {
      const on = saved.includes(id);
      setSaved((xs) => (on ? xs.filter((x) => x !== id) : [...xs, id]));
      persist(on ? 'Removing the event' : 'Saving the event', () => (on ? remote.unsaveEvent(id) : remote.saveEvent(id)),
        () => setSaved((xs) => (on ? [...xs, id] : xs.filter((x) => x !== id))));
    },
    done,
    toggleDone: (id) => {
      const on = done.includes(id);
      setDone((xs) => (on ? xs.filter((x) => x !== id) : [...xs, id]));
      persist('Your checklist', () => (on ? remote.untick(id) : remote.tick(id)),
        () => setDone((xs) => (on ? [...xs, id] : xs.filter((x) => x !== id))));
    },
    heldSeat: appointments.some((a) => a.optionId === 'o1'),
    holdSeat: () => {
      const a: Appointment = { id: newId('ap'), kind: 'peer-tutoring', optionId: 'o1', withWhom: 'Peer tutors, Year 3 EEE', start: '2027-02-22T15:00', private: false };
      setAppointments((xs) => [...xs, a]);
      persist('Your seat', () => remote.appoint(a), () => setAppointments((xs) => xs.filter((x) => x.id !== a.id)));
    },
    appointments,
    appoint: (input) => {
      const a: Appointment = { ...input, id: newId('ap') };
      setAppointments((xs) => [...xs, a]);
      persist('Your appointment', () => remote.appoint(a), () => setAppointments((xs) => xs.filter((x) => x.id !== a.id)));
    },
    remind: (kind, remindAt) => {
      persist('Your reminder', () => remote.remind({ id: newId('rm'), kind, remindAt }), () => undefined);
    },
    iwsp,
    choosePreference: (preference) =>
      remote.choosePreference(preference).then(
        (next) => { setIwsp(next); refreshNextStep(); return true; },
        (e: Error) => { toast.show({ title: 'Your preference was not saved', description: e.message, tone: 'danger' }); return false; },
      ),
    nextStep,
  }), [bookings, loans, plan, backups, saved, done, appointments, iwsp, nextStep, persist, toast, refreshNextStep]);

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useStore() {
  const s = useContext(Ctx);
  if (!s) throw new Error('useStore must be used inside StoreProvider');
  return s;
}
