/**
 * Shapes of the data the app reads. Each block names the SIT system it would come from in production.
 * The Spring Boot API (backend/.../api/Api.java) returns exactly these shapes.
 */

export type ISODate = string; // 2027-02-18
export type ISODateTime = string; // 2027-02-18T14:00

/** IN4SIT: student record. */
export interface Student {
  id: string;
  name: string;
  preferredName: string;
  initials: string;
  programme: string;
  year: number;
  intake: string;
  email: string;
  passValidUntil: ISODate;
}

/** IN4SIT: class timetable. A venue change keeps the old venue so the app can say what moved. */
export interface ClassSession {
  id: string;
  moduleCode: string;
  moduleTitle: string;
  kind: 'Lecture' | 'Tutorial' | 'Lab' | 'Seminar';
  start: ISODateTime;
  end: ISODateTime;
  venue: string;
  previousVenue?: string;
}

/** IN4SIT: examinations. */
export interface Exam {
  id: string;
  moduleCode: string;
  moduleTitle: string;
  start: ISODateTime;
  durationMins: number;
  venue: string;
  seat?: string;
  previousVenue?: string;
}

/** xSiTe (LMS): assessment deadlines. */
export interface Deadline {
  id: string;
  moduleCode: string;
  title: string;
  due: ISODateTime;
  weightPct?: number;
  submitted: boolean;
  url: string;
}

export type ReqStatus = 'done' | 'in-progress' | 'not-started' | 'locked';

/** IN4SIT + xSiTe: graduation requirements. */
export interface Requirement {
  id: string;
  title: string;
  detail: string;
  status: ReqStatus;
  due?: ISODate;
  /** What happens if it is missed, in plain words. */
  consequence?: string;
  where: { label: string; url: string };
}

export interface DiceUnit {
  id: string;
  code: string;
  title: string;
  status: ReqStatus;
}

export interface DiceProgress {
  unlockSteps: Array<{ id: string; title: string; done: boolean }>;
  units: DiceUnit[];
  due: ISODate;
  credits: number;
}

/** IN4SIT: module catalogue for the next trimester, with live vacancies during registration. */
export interface ModuleOffering {
  code: string;
  title: string;
  credits: number;
  kind: 'Core' | 'Elective' | 'University';
  prerequisites: string[];
  /** Weekly classes, so the planner can find clashes before registration opens. */
  slots: Array<{ day: 'Mon' | 'Tue' | 'Wed' | 'Thu' | 'Fri'; start: string; end: string; kind: ClassSession['kind'] }>;
  places: number;
  placesLeft: number;
}

export interface RegistrationWindow {
  trimester: string;
  opens: ISODateTime;
  closes: ISODateTime;
  maxCredits: number;
  completedModules: string[];
}

/** Library system. */
export interface Loan {
  id: string;
  title: string;
  author: string;
  due: ISODate;
  renewalsLeft: number;
}

export interface LibraryAccount {
  loans: Loan[];
  finesSgd: number;
  holdsReady: number;
}

/** Facility booking system. */
export interface Facility {
  id: string;
  name: string;
  kind: 'Discussion room' | 'Study room' | 'Sports' | 'Makerspace';
  location: string;
  capacity: number;
  slots: Array<{ id: string; start: ISODateTime; end: ISODateTime; free: boolean }>;
}

export interface Booking {
  id: string;
  facilityId: string;
  facilityName: string;
  location: string;
  start: ISODateTime;
  end: ISODateTime;
}

/** IN4SIT service requests. */
export interface ServiceRequest {
  id: string;
  title: string;
  submitted: ISODate;
  status: 'Submitted' | 'In review' | 'Approved' | 'Needs action';
  owner: string;
  nextStep: string;
}

/** Case management: support with a named owner. */
export interface SupportCase {
  id: string;
  topic: string;
  owner: { name: string; role: string };
  status: 'Open' | 'Waiting for you' | 'Closed';
  updates: Array<{ at: ISODateTime; text: string }>;
}

export interface SupportOption {
  id: string;
  title: string;
  detail: string;
  person: string;
  next: string;
  action: string;
  private?: boolean;
  icon: 'users' | 'user' | 'book' | 'help' | 'key' | 'chip';
}

/** Financial aid. */
export interface AidScheme {
  id: string;
  name: string;
  amount: string;
  forWhom: string;
  closes?: ISODate;
  match: Array<'income' | 'household' | 'hardship' | 'merit' | 'overseas'>;
}

export interface AidApplication {
  scheme: string;
  submitted: ISODate;
  stage: number; // index into AID_STAGES
  owner: string;
  note: string;
}

/** Onboarding checklist for the first trimester. */
export interface OnboardingTask {
  id: string;
  title: string;
  detail: string;
  done: boolean;
  due?: ISODate;
  required: boolean;
}

/** Student Life: events and clubs. */
export interface CampusEvent {
  id: string;
  title: string;
  start: ISODateTime;
  venue: string;
  organiser: string;
  tags: Array<'Career' | 'Arts' | 'Sport' | 'Community' | 'Talks'>;
}

/** Career: IWSP and coaching. */
export interface IwspStatus {
  steps: Array<{ label: string; description: string }>;
  current: number;
  preferencesDue: ISODate;
  preferences: string[];
  maxPreferences: number;
  /** Openings the student can still choose from (IWSP portal). */
  openings: string[];
}

/** Campus: live occupancy from building sensors. */
export interface PlaceBusyness {
  id: string;
  name: string;
  where: string;
  pct: number;
  updated: ISODateTime;
}

/** Admissions: programmes for prospective students. */
export interface Programme {
  id: string;
  title: string;
  cluster: string;
  mode: 'Full-time' | 'Part-time';
  closes: ISODate;
  open: boolean;
}

/* ---------- added for the API-backed prototype ---------- */

/** The demo clock: the backend fixes "now" so every screen always shows the same state. */
export interface Meta {
  today: ISODate;
  now: ISODateTime;
  trimester: { name: string; week: number; weeks: number };
}

/** The student's module plan, saved between visits. */
export interface ModulePlan {
  plan: string[];
  backups: string[];
}

/** An appointment made in the app. Private ones (counsellor) never show on a shared timetable. */
export interface Appointment {
  id: string;
  kind: 'peer-tutoring' | 'advisor' | 'counsellor' | 'financial-aid' | 'career-coach';
  optionId?: string;
  withWhom: string;
  start: ISODateTime;
  private: boolean;
}

/** "Your next step" on Home, chosen by the backend: the open item due soonest. */
export interface NextStep {
  title: string;
  detail: string;
  progress?: { value: number; max: number; label: string };
  action: { label: string; url: string };
}
