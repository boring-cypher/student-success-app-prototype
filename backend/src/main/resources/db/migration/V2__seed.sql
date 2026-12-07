-- Sample data for the prototype. Every name, module, date and figure is invented.
-- The demo clock is Thursday 18 Feb 2027, 11:42 am (Trimester 2, Week 6): see app.demo in application.yml.

insert into student values
  ('2401234', 'Sarah Lee', 'Sarah', 'SL', 'BEng (Hons) Electrical and Electronic Engineering', 2, 'AY2025/26',
   '2401234@sit.singaporetech.edu.sg', '2029-08-31');

/* ---------- timetable, Week 6 (Mon 15 to Fri 19 Feb) ---------- */
insert into class_session (id, student_id, module_code, module_title, kind, starts_at, ends_at, venue, previous_venue) values
  ('c1',  '2401234', 'EEE2101', 'Signals and Systems',                 'Lecture',  '2027-02-15 10:00', '2027-02-15 12:00', 'E2-03-12', null),
  ('c2',  '2401234', 'EEE2103', 'Engineering Mathematics II',          'Tutorial', '2027-02-15 14:00', '2027-02-15 15:30', 'E6-02-01', null),
  ('c3',  '2401234', 'EEE2105', 'Circuit Analysis',                    'Lecture',  '2027-02-16 09:00', '2027-02-16 11:00', 'E2-03-08', null),
  ('c4',  '2401234', 'UCS2001', 'Critical Thinking and Communicating', 'Seminar',  '2027-02-16 13:00', '2027-02-16 15:00', 'W3-04-02', null),
  ('c5',  '2401234', 'EEE2107', 'Digital Systems',                     'Lab',      '2027-02-17 09:00', '2027-02-17 12:00', 'E5-01-14', null),
  ('c6',  '2401234', 'EEE2103', 'Engineering Mathematics II',          'Lecture',  '2027-02-17 14:00', '2027-02-17 16:00', 'E2-03-12', null),
  ('c7',  '2401234', 'EEE2105', 'Circuit Analysis',                    'Tutorial', '2027-02-18 09:30', '2027-02-18 10:30', 'E2-04-08', null),
  ('c8',  '2401234', 'EEE2101', 'Signals and Systems',                 'Lecture',  '2027-02-18 14:00', '2027-02-18 16:00', 'E3-02-05', 'E2-03-12'),
  ('c9',  '2401234', 'EEE2103', 'Engineering Mathematics II',          'Lab',      '2027-02-18 16:30', '2027-02-18 18:00', 'E6-02-01', null),
  ('c10', '2401234', 'EEE2107', 'Digital Systems',                     'Lecture',  '2027-02-19 10:00', '2027-02-19 12:00', 'E2-03-08', null),
  ('c11', '2401234', 'EEE2101', 'Signals and Systems',                 'Tutorial', '2027-02-19 14:00', '2027-02-19 15:00', 'E2-04-10', null);

insert into exam (id, student_id, module_code, module_title, starts_at, duration_mins, venue, seat, previous_venue) values
  ('x1', '2401234', 'EEE2101', 'Signals and Systems',        '2027-04-19 09:00', 120, 'Sports Hall, Level 1', 'C-114', 'Auditorium'),
  ('x2', '2401234', 'EEE2105', 'Circuit Analysis',           '2027-04-21 14:00', 120, 'E2-03-12',             '48',    null),
  ('x3', '2401234', 'EEE2103', 'Engineering Mathematics II', '2027-04-23 09:00', 150, 'Sports Hall, Level 1', 'A-022', null),
  ('x4', '2401234', 'EEE2107', 'Digital Systems',            '2027-04-26 14:00', 120, 'E5-01-14',             null,    null);

/* ---------- xSiTe deadlines ---------- */
insert into deadline (id, student_id, module_code, title, due_at, weight_pct, submitted, url) values
  ('d1', '2401234', 'EEE2105', 'Lab report 3: RC transients', '2027-02-19 23:59', 10,   false, '#xsite'),
  ('d2', '2401234', 'EEE2101', 'Quiz 2: Fourier series',      '2027-02-22 10:00', 5,    false, '#xsite'),
  ('d3', '2401234', 'UCS2001', 'Reflective essay draft',      '2027-02-24 23:59', 15,   false, '#xsite'),
  ('d4', '2401234', 'EEE2107', 'Lab 4 pre-lab questions',     '2027-02-25 09:00', null, false, '#xsite'),
  ('d5', '2401234', 'EEE2103', 'Problem set 4',               '2027-03-01 23:59', 5,    false, '#xsite'),
  ('d6', '2401234', 'EEE2107', 'Mini project proposal',       '2027-03-05 17:00', 10,   false, '#xsite'),
  ('d7', '2401234', 'EEE2103', 'Problem set 3',               '2027-02-15 23:59', 5,    true,  '#xsite');

/* ---------- graduation requirements and DiCE ---------- */
insert into requirement (id, student_id, position, title, detail, status, due, consequence, where_label, where_url) values
  ('r1', '2401234', 1, 'First-trimester micro-modules', 'SIT Student Honour Code; Respect and Consent; Campus Health and Safety', 'done', null, null, 'xSiTe', '#xsite'),
  ('r2', '2401234', 2, 'Digital Competency Essentials (DiCE)', '2-credit pass/fail module: 13 micro-modules on xSiTe', 'in-progress', '2027-04-09',
   'Without it you cannot graduate. Finish the remaining micro-modules by the due date.', 'DiCE on xSiTe', '#xsite'),
  ('r3', '2401234', 3, 'Critical Thinking and Communicating', 'University-level module, this trimester', 'in-progress', null, null, 'IN4SIT', '#in4sit'),
  ('r4', '2401234', 4, 'Introduction to Sustainability', 'Micro-module. Needed before the Social Innovation Project', 'not-started', '2027-08-31',
   'You cannot register for the Social Innovation Project until it is done.', 'xSiTe', '#xsite'),
  ('r5', '2401234', 5, 'Social Innovation Project', 'University-level module, usually in Year 3', 'locked', null, null, 'IN4SIT', '#in4sit'),
  ('r6', '2401234', 6, 'Two micro-modules this year', 'At least two in each year after Year 1. 1 of 2 done', 'in-progress', '2027-08-31', null, 'xSiTe', '#xsite'),
  ('r7', '2401234', 7, 'IWSP', 'Integrated Work Study Programme, Year 3', 'not-started', null, null, 'IWSP portal', '#iwsp');

insert into dice_progress values ('2401234', '2027-04-09', 2);

insert into dice_unlock_step (id, student_id, position, title, done) values
  ('u1', '2401234', 1, 'Submit your study plan', true),
  ('u2', '2401234', 2, 'Watch the DiCE introduction video', true),
  ('u3', '2401234', 3, 'Score 100% on the introduction quiz', true);

insert into dice_unit (id, student_id, position, code, title, status) values
  ('mm1',  '2401234', 1,  '1.1', 'Adopting a digital mindset',      'done'),
  ('mm2',  '2401234', 2,  '1.2', 'Digital identity and wellbeing',  'done'),
  ('mm3',  '2401234', 3,  '2.1', 'Essential research skills',       'done'),
  ('mm4',  '2401234', 4,  '2.2', 'Evaluating information',          'done'),
  ('mm5',  '2401234', 5,  '3.1', 'Data literacy',                   'done'),
  ('mm6',  '2401234', 6,  '3.2', 'Data analytics basics',           'done'),
  ('mm7',  '2401234', 7,  '4.1', 'Cyber hygiene',                   'done'),
  ('mm8',  '2401234', 8,  '4.2', 'Protecting personal data',        'done'),
  ('mm9',  '2401234', 9,  '5.1', 'Working with generative AI',      'done'),
  ('mm10', '2401234', 10, '5.2', 'AI ethics',                       'in-progress'),
  ('mm11', '2401234', 11, '6.1', 'Digital collaboration',           'not-started'),
  ('mm12', '2401234', 12, '6.2', 'Computational thinking',          'not-started'),
  ('mm13', '2401234', 13, '7.1', 'Digital entrepreneurship',        'not-started');

/* ---------- module registration, Trimester 3 ---------- */
insert into registration_window values (1, 'Trimester 3, AY2026/27', '2027-02-22 09:00', '2027-03-12 17:00', 24);

insert into completed_module values
  ('2401234', 'EEE1101'), ('2401234', 'EEE1103'), ('2401234', 'EEE1105'), ('2401234', 'EEE2103'), ('2401234', 'EEE2105');

insert into module_offering (code, position, title, credits, kind, prerequisites, places, places_left) values
  ('EEE2201', 1, 'Electronic Circuits',              6, 'Core',     '{EEE2105}', 120, 120),
  ('EEE2203', 2, 'Control Systems',                  6, 'Core',     '{EEE2101}', 120, 120),
  ('EEE2205', 3, 'Embedded Systems',                 6, 'Core',     '{EEE2107}', 120, 120),
  ('EEE2281', 4, 'Renewable Energy Systems',         6, 'Elective', '{}',         60,  14),
  ('EEE2283', 5, 'Introduction to Machine Learning', 6, 'Elective', '{EEE2103}',  80,   6),
  ('EEE2285', 6, 'Internet of Things',               6, 'Elective', '{EEE2107}',  60,  31),
  ('EEE2287', 7, 'Power Electronics',                6, 'Elective', '{EEE2201}',  60,  40);

insert into module_slot (module_code, position, day, start_time, end_time, kind) values
  ('EEE2201', 1, 'Mon', '10:00', '12:00', 'Lecture'),
  ('EEE2201', 2, 'Wed', '14:00', '17:00', 'Lab'),
  ('EEE2203', 1, 'Tue', '09:00', '11:00', 'Lecture'),
  ('EEE2203', 2, 'Thu', '14:00', '15:00', 'Tutorial'),
  ('EEE2205', 1, 'Mon', '14:00', '16:00', 'Lecture'),
  ('EEE2205', 2, 'Fri', '09:00', '12:00', 'Lab'),
  ('EEE2281', 1, 'Wed', '14:00', '16:00', 'Lecture'),
  ('EEE2283', 1, 'Thu', '10:00', '12:00', 'Lecture'),
  ('EEE2283', 2, 'Thu', '16:00', '17:00', 'Tutorial'),
  ('EEE2285', 1, 'Tue', '14:00', '17:00', 'Lab'),
  ('EEE2287', 1, 'Fri', '14:00', '16:00', 'Lecture');

-- The starting plan from the mock-up: three cores, one backup.
insert into module_plan_item (student_id, module_code, list, position) values
  ('2401234', 'EEE2201', 'plan', 1),
  ('2401234', 'EEE2203', 'plan', 2),
  ('2401234', 'EEE2205', 'plan', 3),
  ('2401234', 'EEE2285', 'backup', 1);

/* ---------- library ---------- */
insert into library_account values ('2401234', 0.60, 1);

insert into loan (id, student_id, position, title, author, due, renewals_left) values
  ('l1', '2401234', 1, 'Signals and Systems',               'Oppenheim, Willsky and Nawab', '2027-02-19', 2),
  ('l2', '2401234', 2, 'Fundamentals of Electric Circuits', 'Alexander and Sadiku',         '2027-02-26', 1),
  ('l3', '2401234', 3, 'Digital Design',                    'Mano and Ciletti',             '2027-03-04', 0);

/* ---------- facilities ---------- */
insert into facility (id, position, name, kind, location, capacity) values
  ('f1', 1, 'Discussion room DR-3C', 'Discussion room', 'Library, Level 3',           6),
  ('f2', 2, 'Study room SR-08',      'Study room',      'E2, Level 4 (near E2-04-08)', 4),
  ('f3', 3, 'Badminton court 2',     'Sports',          'Sports Hall',                4),
  ('f4', 4, 'Makerspace bench 5',    'Makerspace',      'Campus Heart, Level 2',      2);

-- f1a is the student's own booking (below), so it is not marked as taken by others.
insert into facility_slot (id, facility_id, starts_at, ends_at, taken_by_others) values
  ('f1a', 'f1', '2027-02-18 12:00', '2027-02-18 13:00', false),
  ('f1b', 'f1', '2027-02-18 13:00', '2027-02-18 14:00', false),
  ('f1c', 'f1', '2027-02-18 16:00', '2027-02-18 17:00', false),
  ('f1d', 'f1', '2027-02-19 12:00', '2027-02-19 13:00', false),
  ('f2a', 'f2', '2027-02-18 12:00', '2027-02-18 13:00', false),
  ('f2b', 'f2', '2027-02-18 13:00', '2027-02-18 14:00', false),
  ('f2c', 'f2', '2027-02-19 15:00', '2027-02-19 16:00', true),
  ('f3a', 'f3', '2027-02-18 18:30', '2027-02-18 19:30', false),
  ('f3b', 'f3', '2027-02-18 19:30', '2027-02-18 20:30', true),
  ('f3c', 'f3', '2027-02-19 18:30', '2027-02-19 19:30', false),
  ('f4a', 'f4', '2027-02-19 15:00', '2027-02-19 17:00', false),
  ('f4b', 'f4', '2027-02-22 10:00', '2027-02-22 12:00', false);

insert into booking (id, student_id, facility_slot_id) values ('b0', '2401234', 'f1a');

/* ---------- IN4SIT requests ---------- */
insert into service_request (id, student_id, position, title, submitted, status, owner, next_step) values
  ('q1', '2401234', 1, 'Letter of enrolment (for internship)', '2027-02-12', 'Approved', 'Registrar’s Office', 'Download your letter'),
  ('q2', '2401234', 2, 'Leave of absence: 22 to 23 Feb (medical appointment)', '2027-02-16', 'In review', 'Academic Programme Administration', 'No action needed. Decision by 19 Feb'),
  ('q3', '2401234', 3, 'GIRO arrangement for tuition fees', '2027-02-02', 'Needs action', 'Finance', 'Upload the signed bank form');

/* ---------- support ---------- */
insert into support_option (id, position, title, detail, person, next_text, action, private, icon) values
  ('o1', 1, 'Peer tutoring clinic', 'Signals and Systems, Mon 22 Feb, 3 to 4 pm, Library Level 2. 3 seats left. Fits your timetable.', 'Peer tutors, Year 3 EEE', 'Mon 22 Feb, 3:00 pm', 'Hold my seat', false, 'users'),
  ('o2', 2, 'Your academic advisor', 'Talk through your workload, module choices or results.', 'Dr Daniel Koh', 'Next free: Mon 22 Feb, 11:00 am', 'Pick a time', false, 'user'),
  ('o3', 3, 'Fourier series in 20 minutes', 'A self-paced refresher with practice questions, ahead of Quiz 2.', 'Centre for Learning', 'Available now', 'Open refresher', false, 'book'),
  ('o4', 4, 'A counsellor', 'Feeling stretched overall? Talk to someone. Completely confidential.', 'Student Wellbeing Centre', 'Today, 4:00 pm or later', 'Book privately', true, 'help'),
  ('o5', 5, 'Money worries', 'Fees, bursaries, emergency help. One named person follows it through with you.', 'Financial Aid Office', 'Replies within 2 working days', 'Ask for help', false, 'key');

insert into support_case values ('k1', '2401234', 'Bursary top-up after change in household income', 'Ms Aisha Rahman', 'Financial Aid Officer', 'Waiting for you');

insert into support_case_update (case_id, at, text) values
  ('k1', '2027-02-10 10:20', 'You asked about a bursary top-up.'),
  ('k1', '2027-02-11 15:05', 'Aisha took your case and asked for your latest household income statement.'),
  ('k1', '2027-02-16 09:40', 'Reminder: upload the statement so the review can start.');

/* ---------- financial aid ---------- */
insert into aid_scheme (id, position, name, amount, for_whom, closes, match) values
  ('a1', 1, 'SIT Bursary', 'Up to S$6,500 a year', 'Singapore citizens with gross household income per person of S$1,500 or less', '2027-03-15', '{income,household}'),
  ('a2', 2, 'Community Development Council (CDC) bursary', 'Up to S$1,500', 'Households with gross income per person of S$1,500 or less', '2027-04-30', '{household}'),
  ('a3', 3, 'SIT Emergency Fund', 'One-off, depends on need', 'Students facing sudden hardship, for example a loss of family income', null, '{hardship}'),
  ('a4', 4, 'Study Loan', 'Up to 10% of tuition fees', 'Singapore citizens and permanent residents who need help with fees', null, '{income}'),
  ('a5', 5, 'SIT Scholarship for continuing students', 'Full tuition fees and allowance', 'Students with strong results and leadership', '2027-03-31', '{merit}'),
  ('a6', 6, 'Overseas Immersion Programme grant', 'Up to S$3,000', 'Students going on an approved overseas programme', '2027-05-15', '{overseas}');

insert into aid_application values
  ('2401234', 'SIT Bursary (AY2026/27)', '2026-08-20', 2, 'Ms Aisha Rahman, Financial Aid Officer', 'Waiting for your latest household income statement.');

/* ---------- onboarding ---------- */
insert into onboarding_task (id, student_id, position, title, detail, done, due, required) values
  ('t1', '2401234', 1, 'Complete matriculation in IN4SIT', 'Declarations and documents', true, null, true),
  ('t2', '2401234', 2, 'Collect your student pass', 'Or use the digital pass in this app', true, null, true),
  ('t3', '2401234', 3, 'SIT Student Honour Code micro-module', 'Within your first trimester, or your results are held back', true, null, true),
  ('t4', '2401234', 4, 'Respect and Consent micro-module', 'Within your first trimester, or your results are held back', true, null, true),
  ('t5', '2401234', 5, 'Campus Health and Safety micro-module', 'Within your first trimester, or your results are held back', true, null, true),
  ('t6', '2401234', 6, 'Unlock DiCE', 'Study plan, introduction video and quiz', true, null, true),
  ('t7', '2401234', 7, 'Set up GIRO for tuition fees', 'Finance needs a signed bank form', false, '2027-02-26', true),
  ('t8', '2401234', 8, 'Join a club or interest group', 'Optional, and a good way to meet people', false, null, false),
  ('t9', '2401234', 9, 'Meet your academic advisor', 'Optional, recommended once a trimester', false, null, false);

/* ---------- events ---------- */
insert into campus_event (id, title, starts_at, venue, organiser, tags) values
  ('e1', 'Industry night: careers in power and energy', '2027-02-18 18:30', 'Campus Heart Auditorium', 'Career Services', '{Career,Talks}'),
  ('e2', 'Lunar New Year concert', '2027-02-19 19:00', 'Campus Court Plaza', 'SIT Arts Club', '{Arts,Community}'),
  ('e3', 'Inter-cluster futsal: semi-finals', '2027-02-20 15:00', 'Sports Hall', 'SIT Sports', '{Sport}'),
  ('e4', 'Resume clinic with industry mentors', '2027-02-23 12:30', 'E2-01-05', 'Career Services', '{Career}'),
  ('e5', 'Beach clean-up at Punggol Point', '2027-02-27 08:00', 'Punggol Point Park', 'SIT Community Service Club', '{Community}'),
  ('e6', 'Talk: AI in the power grid', '2027-03-02 17:00', 'W3-01-01', 'Engineering cluster', '{Talks}');

insert into saved_event values ('2401234', 'e1');

/* ---------- IWSP ---------- */
insert into iwsp_status values ('2401234', '2027-02-22', 3);

insert into iwsp_step (student_id, position, label, description) values
  ('2401234', 1, 'Attend IWSP briefing', 'Done on 26 Jan'),
  ('2401234', 2, 'Choose 3 preferences', 'Closes Mon 22 Feb'),
  ('2401234', 3, 'Interviews', 'March to April'),
  ('2401234', 4, 'Offer and acceptance', 'By May');

insert into iwsp_preference values
  ('2401234', 1, 'Northline Power: grid analytics'),
  ('2401234', 2, 'Harbourside Smart Buildings: energy monitoring');

insert into iwsp_opening (id, position, title) values
  ('w1', 1, 'Lumen Grid Systems: substation automation'),
  ('w2', 2, 'Kite Energy: power quality analytics'),
  ('w3', 3, 'Metro Signal Works: rail signalling');

/* ---------- campus now ---------- */
insert into place_busyness (id, position, name, location, pct, updated_at) values
  ('p1', 1, 'Food court', 'Campus Heart, Level 1', 92, '2027-02-18 11:40'),
  ('p2', 2, 'Library',    'Levels 2 to 4',         64, '2027-02-18 11:40'),
  ('p3', 3, 'Café',       'Campus Court, Level 1', 38, '2027-02-18 11:40'),
  ('p4', 4, 'Gym',        'Sports Hall, Level 2',  21, '2027-02-18 11:40');

/* ---------- programmes ---------- */
insert into programme (id, position, title, cluster, mode, closes, open) values
  ('g1', 1, 'Applied Artificial Intelligence', 'Infocomm Technology', 'Full-time', '2027-03-19', true),
  ('g2', 2, 'Electrical and Electronic Engineering', 'Engineering', 'Full-time', '2027-03-19', true),
  ('g3', 3, 'Nursing', 'Health and Social Sciences', 'Full-time', '2027-03-19', true),
  ('g4', 4, 'Digital Supply Chain', 'Business, Communication and Design', 'Part-time', '2027-05-31', true),
  ('g5', 5, 'Food Technology', 'Food, Chemical and Biotechnology', 'Full-time', '2027-01-31', false);
