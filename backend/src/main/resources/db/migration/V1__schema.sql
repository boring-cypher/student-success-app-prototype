-- SITizen Student Success App: schema.
-- Each block names the SIT system that would own this data in production. In the prototype, Neon Postgres holds
-- sample data for all of them, plus the student's own actions in the app (bookings, plans, saved events, ticks).
-- Times are SIT local time (Asia/Singapore) and stored without a zone, as the source systems show them.

/* ---------- IN4SIT: student record ---------- */
create table student (
  id               text primary key,
  name             text not null,
  preferred_name   text not null,
  initials         text not null,
  programme        text not null,
  year             int  not null,
  intake           text not null,
  email            text not null,
  pass_valid_until date not null
);

/* ---------- IN4SIT: timetable and exams ---------- */
create table class_session (
  id             text primary key,
  student_id     text not null references student(id),
  module_code    text not null,
  module_title   text not null,
  kind           text not null check (kind in ('Lecture', 'Tutorial', 'Lab', 'Seminar')),
  starts_at      timestamp not null,
  ends_at        timestamp not null,
  venue          text not null,
  previous_venue text
);
create index class_session_student_idx on class_session(student_id, starts_at);

create table exam (
  id             text primary key,
  student_id     text not null references student(id),
  module_code    text not null,
  module_title   text not null,
  starts_at      timestamp not null,
  duration_mins  int  not null,
  venue          text not null,
  seat           text,
  previous_venue text
);

/* ---------- xSiTe: assessment deadlines ---------- */
create table deadline (
  id          text primary key,
  student_id  text not null references student(id),
  module_code text not null,
  title       text not null,
  due_at      timestamp not null,
  weight_pct  int,
  submitted   boolean not null default false,
  url         text not null
);

/* ---------- IN4SIT + xSiTe: graduation requirements and DiCE ---------- */
create table requirement (
  id          text primary key,
  student_id  text not null references student(id),
  position    int  not null,
  title       text not null,
  detail      text not null,
  status      text not null check (status in ('done', 'in-progress', 'not-started', 'locked')),
  due         date,
  consequence text,
  where_label text not null,
  where_url   text not null
);

create table dice_progress (
  student_id text primary key references student(id),
  due        date not null,
  credits    int  not null
);

create table dice_unlock_step (
  id         text primary key,
  student_id text not null references student(id),
  position   int  not null,
  title      text not null,
  done       boolean not null
);

create table dice_unit (
  id         text primary key,
  student_id text not null references student(id),
  position   int  not null,
  code       text not null,
  title      text not null,
  status     text not null check (status in ('done', 'in-progress', 'not-started', 'locked'))
);

/* ---------- IN4SIT: module registration ---------- */
create table registration_window (
  id          int primary key,
  trimester   text not null,
  opens_at    timestamp not null,
  closes_at   timestamp not null,
  max_credits int not null
);

create table completed_module (
  student_id  text not null references student(id),
  module_code text not null,
  primary key (student_id, module_code)
);

create table module_offering (
  code          text primary key,
  position      int  not null,
  title         text not null,
  credits       int  not null,
  kind          text not null check (kind in ('Core', 'Elective', 'University')),
  prerequisites text[] not null default '{}',
  places        int  not null,
  places_left   int  not null
);

create table module_slot (
  module_code text not null references module_offering(code),
  position    int  not null,
  day         text not null check (day in ('Mon', 'Tue', 'Wed', 'Thu', 'Fri')),
  start_time  text not null, -- HH:MM
  end_time    text not null,
  kind        text not null check (kind in ('Lecture', 'Tutorial', 'Lab', 'Seminar')),
  primary key (module_code, position)
);

-- The student's plan in the app: modules to register for, and ranked backups.
create table module_plan_item (
  student_id  text not null references student(id),
  module_code text not null references module_offering(code),
  list        text not null check (list in ('plan', 'backup')),
  position    int  not null,
  primary key (student_id, module_code)
);

/* ---------- Library system ---------- */
create table library_account (
  student_id  text primary key references student(id),
  fines_sgd   numeric(8, 2) not null,
  holds_ready int not null
);

create table loan (
  id            text primary key,
  student_id    text not null references student(id),
  position      int  not null,
  title         text not null,
  author        text not null,
  due           date not null,
  renewals_left int  not null check (renewals_left >= 0)
);

/* ---------- Facility booking system ---------- */
create table facility (
  id       text primary key,
  position int  not null,
  name     text not null,
  kind     text not null check (kind in ('Discussion room', 'Study room', 'Sports', 'Makerspace')),
  location text not null,
  capacity int  not null
);

-- taken_by_others marks slots already booked by other students in the sample data.
create table facility_slot (
  id              text primary key,
  facility_id     text not null references facility(id),
  starts_at       timestamp not null,
  ends_at         timestamp not null,
  taken_by_others boolean not null default false
);

-- One booking per slot: the unique constraint stops two people taking the same room at the same time.
create table booking (
  id               text primary key,
  student_id       text not null references student(id),
  facility_slot_id text not null unique references facility_slot(id),
  created_at       timestamp not null default now()
);

/* ---------- IN4SIT service requests ---------- */
create table service_request (
  id         text primary key,
  student_id text not null references student(id),
  position   int  not null,
  title      text not null,
  submitted  date not null,
  status     text not null check (status in ('Submitted', 'In review', 'Approved', 'Needs action')),
  owner      text not null,
  next_step  text not null
);

/* ---------- Case management: support with a named owner ---------- */
create table support_option (
  id        text primary key,
  position  int  not null,
  title     text not null,
  detail    text not null,
  person    text not null,
  next_text text not null,
  action    text not null,
  private   boolean not null default false,
  icon      text not null
);

create table support_case (
  id         text primary key,
  student_id text not null references student(id),
  topic      text not null,
  owner_name text not null,
  owner_role text not null,
  status     text not null check (status in ('Open', 'Waiting for you', 'Closed'))
);

create table support_case_update (
  case_id text not null references support_case(id),
  at      timestamp not null,
  text    text not null,
  primary key (case_id, at)
);

-- Appointments the student makes in the app: peer tutoring seats, advisor, counsellor, financial aid, career coach.
-- Private appointments (counsellor) are never shown on a shared timetable.
create table appointment (
  id         text primary key,
  student_id text not null references student(id),
  kind       text not null check (kind in ('peer-tutoring', 'advisor', 'counsellor', 'financial-aid', 'career-coach')),
  option_id  text references support_option(id),
  with_whom  text not null,
  starts_at  timestamp not null,
  private    boolean not null default false,
  created_at timestamp not null default now()
);

/* ---------- Financial aid ---------- */
create table aid_scheme (
  id        text primary key,
  position  int  not null,
  name      text not null,
  amount    text not null,
  for_whom  text not null,
  closes    date,
  match     text[] not null default '{}'
);

create table aid_application (
  student_id text primary key references student(id),
  scheme     text not null,
  submitted  date not null,
  stage      int  not null,
  owner      text not null,
  note       text not null
);

/* ---------- Onboarding: first-trimester must-dos ---------- */
create table onboarding_task (
  id         text primary key,
  student_id text not null references student(id),
  position   int  not null,
  title      text not null,
  detail     text not null,
  done       boolean not null,
  due        date,
  required   boolean not null
);

-- Tasks the student ticks off in the app (the source system still decides "done").
create table onboarding_tick (
  student_id text not null references student(id),
  task_id    text not null references onboarding_task(id),
  primary key (student_id, task_id)
);

/* ---------- Student Life: events ---------- */
create table campus_event (
  id        text primary key,
  title     text not null,
  starts_at timestamp not null,
  venue     text not null,
  organiser text not null,
  tags      text[] not null default '{}'
);

create table saved_event (
  student_id text not null references student(id),
  event_id   text not null references campus_event(id),
  primary key (student_id, event_id)
);

/* ---------- Career: IWSP ---------- */
create table iwsp_status (
  student_id      text primary key references student(id),
  preferences_due date not null,
  max_preferences int  not null
);

create table iwsp_step (
  student_id  text not null references student(id),
  position    int  not null,
  label       text not null,
  description text not null,
  primary key (student_id, position)
);

create table iwsp_preference (
  student_id text not null references student(id),
  position   int  not null,
  preference text not null,
  primary key (student_id, position)
);

-- Openings the student can pick from (IWSP portal).
create table iwsp_opening (
  id       text primary key,
  position int  not null,
  title    text not null
);

/* ---------- Reminders the student sets (module registration window) ---------- */
create table reminder (
  id         text primary key,
  student_id text not null references student(id),
  kind       text not null,
  remind_at  timestamp not null,
  created_at timestamp not null default now(),
  unique (student_id, kind, remind_at)
);

/* ---------- Campus: live occupancy ---------- */
create table place_busyness (
  id         text primary key,
  position   int  not null,
  name       text not null,
  location   text not null,
  pct        int  not null check (pct between 0 and 100),
  updated_at timestamp not null
);

/* ---------- Admissions: programmes ---------- */
create table programme (
  id       text primary key,
  position int  not null,
  title    text not null,
  cluster  text not null,
  mode     text not null check (mode in ('Full-time', 'Part-time')),
  closes   date not null,
  open     boolean not null
);
