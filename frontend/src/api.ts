/**
 * The app's data, from the SITizen API (Spring Boot + Neon Postgres).
 *
 * loadAll() fetches everything once at start-up. After that, the api.* functions return it synchronously, with the
 * same names and shapes as the old mock, so the screens did not change. What the student changes (bookings,
 * renewals, plans, saved events, ticks, appointments, IWSP choices) goes through `remote` and the store.
 */
import type {
  AidApplication, AidScheme, Appointment, Booking, CampusEvent, ClassSession, Deadline, DiceProgress, Exam, Facility,
  IwspStatus, LibraryAccount, Loan, Meta, ModuleOffering, ModulePlan, NextStep, OnboardingTask, PlaceBusyness,
  Programme, RegistrationWindow, Requirement, ServiceRequest, Student, SupportCase, SupportOption,
} from './types';

/* ---------- demo clock: set from GET /api/meta by loadAll() ---------- */
export let TODAY = '2027-02-18';
export let NOW = new Date(`${TODAY}T11:42:00`);
export let TRIMESTER = { name: 'Trimester 2, AY2026/27', week: 6, weeks: 13 };

/* ---------- HTTP ---------- */
const BASE = (import.meta.env?.VITE_API_BASE as string | undefined) ?? '/api';

export class ApiError extends Error {
  constructor(public status: number, message: string) {
    super(message);
  }
}

async function request<T>(method: string, path: string, body?: unknown): Promise<T> {
  let res: Response;
  try {
    res = await fetch(`${BASE}${path}`, {
      method,
      headers: body === undefined ? undefined : { 'Content-Type': 'application/json' },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  } catch {
    throw new ApiError(0, 'Could not reach the SITizen server. Check that the API is running.');
  }
  if (!res.ok) {
    let message = `The server answered ${res.status}.`;
    try {
      const problem = (await res.json()) as { detail?: string };
      if (problem.detail) message = problem.detail;
    } catch {
      /* not JSON: keep the generic message */
    }
    throw new ApiError(res.status, message);
  }
  const text = await res.text();
  return (text ? JSON.parse(text) : undefined) as T;
}

const get = <T>(path: string) => request<T>('GET', path);

/* ---------- everything the screens read ---------- */
export interface Snapshot {
  meta: Meta;
  student: Student;
  timetable: ClassSession[];
  exams: Exam[];
  deadlines: Deadline[];
  requirements: Requirement[];
  dice: DiceProgress;
  registration: RegistrationWindow;
  offerings: ModuleOffering[];
  modulePlan: ModulePlan;
  library: LibraryAccount;
  facilities: Facility[];
  bookings: Booking[];
  requests: ServiceRequest[];
  supportOptions: SupportOption[];
  cases: SupportCase[];
  appointments: Appointment[];
  aidSchemes: AidScheme[];
  aidApplication: AidApplication;
  onboarding: OnboardingTask[];
  onboardingTicks: string[];
  events: CampusEvent[];
  savedEvents: string[];
  iwsp: IwspStatus;
  busyness: PlaceBusyness[];
  programmes: Programme[];
  nextStep: NextStep;
}

/** Which endpoint fills each part of the snapshot. */
export const ENDPOINTS: Record<keyof Snapshot, string> = {
  meta: '/meta',
  student: '/me',
  timetable: '/timetable',
  exams: '/exams',
  deadlines: '/deadlines',
  requirements: '/requirements',
  dice: '/dice',
  registration: '/registration',
  offerings: '/offerings',
  modulePlan: '/module-plan',
  library: '/library',
  facilities: '/facilities',
  bookings: '/bookings',
  requests: '/requests',
  supportOptions: '/support/options',
  cases: '/support/cases',
  appointments: '/appointments',
  aidSchemes: '/aid/schemes',
  aidApplication: '/aid/application',
  onboarding: '/onboarding',
  onboardingTicks: '/onboarding/ticks',
  events: '/events',
  savedEvents: '/saved-events',
  iwsp: '/iwsp',
  busyness: '/busyness',
  programmes: '/programmes',
  nextStep: '/next-step',
};

let data: Snapshot | null = null;

/** Puts a snapshot in place (loadAll uses it; tests call it with recorded API responses). */
export function hydrate(s: Snapshot) {
  data = s;
  TODAY = s.meta.today;
  NOW = new Date(s.meta.now);
  TRIMESTER = s.meta.trimester;
}

/** Fetches every endpoint in parallel. The app renders once this resolves. */
export async function loadAll(): Promise<void> {
  const keys = Object.keys(ENDPOINTS) as Array<keyof Snapshot>;
  const values = await Promise.all(keys.map((k) => get<unknown>(ENDPOINTS[k])));
  hydrate(Object.fromEntries(keys.map((k, i) => [k, values[i]])) as unknown as Snapshot);
}

const d = (): Snapshot => {
  if (!data) throw new Error('The app data has not loaded yet: call loadAll() first.');
  return data;
};

/* ---------- reads: same names as the old mock, so the screens are unchanged ---------- */
export const api = {
  student: () => d().student,
  timetable: () => d().timetable,
  exams: () => d().exams,
  deadlines: () => d().deadlines,
  requirements: () => d().requirements,
  dice: () => d().dice,
  registration: () => d().registration,
  offerings: () => d().offerings,
  library: () => d().library,
  facilities: () => d().facilities,
  initialBookings: () => d().bookings,
  requests: () => d().requests,
  supportOptions: () => d().supportOptions,
  cases: () => d().cases,
  aidSchemes: () => d().aidSchemes,
  aidApplication: () => d().aidApplication,
  onboarding: () => d().onboarding,
  events: () => d().events,
  iwsp: () => d().iwsp,
  busyness: () => d().busyness,
  programmes: () => d().programmes,
  // Added with the API: the student's saved state, read once by the store.
  modulePlan: () => d().modulePlan,
  onboardingTicks: () => d().onboardingTicks,
  savedEvents: () => d().savedEvents,
  appointments: () => d().appointments,
  nextStep: () => d().nextStep,
};

/* ---------- writes: each returns what the server saved ---------- */
export const remote = {
  book: (b: { id: string; facilityId: string; slotId: string }) => request<Booking>('POST', '/bookings', b),
  cancelBooking: (id: string) => request<void>('DELETE', `/bookings/${encodeURIComponent(id)}`),
  renew: (loanId: string) => request<Loan>('POST', `/library/loans/${encodeURIComponent(loanId)}/renew`),
  savePlan: (p: ModulePlan) => request<ModulePlan>('PUT', '/module-plan', p),
  saveEvent: (id: string) => request<void>('PUT', `/saved-events/${encodeURIComponent(id)}`),
  unsaveEvent: (id: string) => request<void>('DELETE', `/saved-events/${encodeURIComponent(id)}`),
  tick: (taskId: string) => request<void>('PUT', `/onboarding/${encodeURIComponent(taskId)}/tick`),
  untick: (taskId: string) => request<void>('DELETE', `/onboarding/${encodeURIComponent(taskId)}/tick`),
  appoint: (a: Appointment) => request<Appointment>('POST', '/appointments', a),
  choosePreference: (preference: string) => request<IwspStatus>('POST', '/iwsp/preferences', { preference }),
  remind: (r: { id: string; kind: string; remindAt: string }) => request<void>('POST', '/reminders', r),
  nextStep: () => get<NextStep>('/next-step'),
};

/** A new id for something the app creates, so it can show it before the server answers. */
export function newId(prefix: string) {
  const c = globalThis.crypto as Crypto | undefined;
  return `${prefix}-${c?.randomUUID ? c.randomUUID() : `${Date.now()}-${Math.round(Math.random() * 1e9)}`}`;
}
