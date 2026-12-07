package sg.edu.sit.sitizen.data;

import java.sql.Array;
import java.sql.ResultSet;
import java.sql.SQLException;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Repository;
import sg.edu.sit.sitizen.api.Api;

/**
 * Reads everything the app shows. Each method stands in for one SIT system (named on the method), so each can be
 * replaced by a real integration later without changing the API the app calls.
 *
 * Times are formatted in SQL as "YYYY-MM-DDTHH:MM" and dates as "YYYY-MM-DD", the formats the app already uses.
 */
@Repository
public class StudentData {
  private final JdbcClient jdbc;

  public StudentData(JdbcClient jdbc) {
    this.jdbc = jdbc;
  }

  static List<String> strings(ResultSet rs, String column) throws SQLException {
    Array a = rs.getArray(column);
    if (a == null) return List.of();
    return List.of((String[]) a.getArray());
  }

  /* ---------- IN4SIT ---------- */

  public Api.Student student(String studentId) {
    return jdbc.sql("""
        select id, name, preferred_name, initials, programme, year, intake, email,
               to_char(pass_valid_until, 'YYYY-MM-DD') as pass_valid_until
        from student where id = :id
        """)
        .param("id", studentId)
        .query((rs, n) -> new Api.Student(rs.getString("id"), rs.getString("name"), rs.getString("preferred_name"),
            rs.getString("initials"), rs.getString("programme"), rs.getInt("year"), rs.getString("intake"),
            rs.getString("email"), rs.getString("pass_valid_until")))
        .single();
  }

  public List<Api.ClassSession> timetable(String studentId) {
    return jdbc.sql("""
        select id, module_code, module_title, kind,
               to_char(starts_at, 'YYYY-MM-DD"T"HH24:MI') as start_at,
               to_char(ends_at, 'YYYY-MM-DD"T"HH24:MI') as end_at,
               venue, previous_venue
        from class_session where student_id = :id order by starts_at
        """)
        .param("id", studentId)
        .query((rs, n) -> new Api.ClassSession(rs.getString("id"), rs.getString("module_code"),
            rs.getString("module_title"), rs.getString("kind"), rs.getString("start_at"), rs.getString("end_at"),
            rs.getString("venue"), rs.getString("previous_venue")))
        .list();
  }

  public List<Api.Exam> exams(String studentId) {
    return jdbc.sql("""
        select id, module_code, module_title, to_char(starts_at, 'YYYY-MM-DD"T"HH24:MI') as start_at,
               duration_mins, venue, seat, previous_venue
        from exam where student_id = :id order by starts_at
        """)
        .param("id", studentId)
        .query((rs, n) -> new Api.Exam(rs.getString("id"), rs.getString("module_code"), rs.getString("module_title"),
            rs.getString("start_at"), rs.getInt("duration_mins"), rs.getString("venue"), rs.getString("seat"),
            rs.getString("previous_venue")))
        .list();
  }

  /* ---------- xSiTe ---------- */

  public List<Api.Deadline> deadlines(String studentId) {
    return jdbc.sql("""
        select id, module_code, title, to_char(due_at, 'YYYY-MM-DD"T"HH24:MI') as due, weight_pct, submitted, url
        from deadline where student_id = :id order by due_at
        """)
        .param("id", studentId)
        .query((rs, n) -> new Api.Deadline(rs.getString("id"), rs.getString("module_code"), rs.getString("title"),
            rs.getString("due"), rs.getObject("weight_pct", Integer.class), rs.getBoolean("submitted"),
            rs.getString("url")))
        .list();
  }

  /* ---------- IN4SIT + xSiTe: graduation ---------- */

  public List<Api.Requirement> requirements(String studentId) {
    return jdbc.sql("""
        select id, title, detail, status, to_char(due, 'YYYY-MM-DD') as due, consequence, where_label, where_url
        from requirement where student_id = :id order by position
        """)
        .param("id", studentId)
        .query((rs, n) -> new Api.Requirement(rs.getString("id"), rs.getString("title"), rs.getString("detail"),
            rs.getString("status"), rs.getString("due"), rs.getString("consequence"),
            new Api.Link(rs.getString("where_label"), rs.getString("where_url"))))
        .list();
  }

  public Api.DiceProgress dice(String studentId) {
    List<Api.DiceStep> steps = jdbc.sql("""
        select id, title, done from dice_unlock_step where student_id = :id order by position
        """)
        .param("id", studentId)
        .query((rs, n) -> new Api.DiceStep(rs.getString("id"), rs.getString("title"), rs.getBoolean("done")))
        .list();
    List<Api.DiceUnit> units = jdbc.sql("""
        select id, code, title, status from dice_unit where student_id = :id order by position
        """)
        .param("id", studentId)
        .query((rs, n) -> new Api.DiceUnit(rs.getString("id"), rs.getString("code"), rs.getString("title"),
            rs.getString("status")))
        .list();
    return jdbc.sql("""
        select to_char(due, 'YYYY-MM-DD') as due, credits from dice_progress where student_id = :id
        """)
        .param("id", studentId)
        .query((rs, n) -> new Api.DiceProgress(steps, units, rs.getString("due"), rs.getInt("credits")))
        .single();
  }

  /* ---------- IN4SIT: module registration ---------- */

  public Api.RegistrationWindow registration(String studentId) {
    List<String> completed = jdbc.sql("""
        select module_code from completed_module where student_id = :id order by module_code
        """)
        .param("id", studentId)
        .query(String.class)
        .list();
    return jdbc.sql("""
        select trimester, to_char(opens_at, 'YYYY-MM-DD"T"HH24:MI') as opens,
               to_char(closes_at, 'YYYY-MM-DD"T"HH24:MI') as closes, max_credits
        from registration_window order by opens_at desc limit 1
        """)
        .query((rs, n) -> new Api.RegistrationWindow(rs.getString("trimester"), rs.getString("opens"),
            rs.getString("closes"), rs.getInt("max_credits"), completed))
        .single();
  }

  public List<Api.ModuleOffering> offerings() {
    Map<String, List<Api.ModuleSlot>> slots = new LinkedHashMap<>();
    jdbc.sql("""
        select module_code, day, start_time, end_time, kind from module_slot order by module_code, position
        """)
        .query((rs, n) -> {
          slots.computeIfAbsent(rs.getString("module_code"), k -> new ArrayList<>())
              .add(new Api.ModuleSlot(rs.getString("day"), rs.getString("start_time"), rs.getString("end_time"),
                  rs.getString("kind")));
          return 0;
        })
        .list();
    return jdbc.sql("""
        select code, title, credits, kind, prerequisites, places, places_left from module_offering order by position
        """)
        .query((rs, n) -> new Api.ModuleOffering(rs.getString("code"), rs.getString("title"), rs.getInt("credits"),
            rs.getString("kind"), strings(rs, "prerequisites"), slots.getOrDefault(rs.getString("code"), List.of()),
            rs.getInt("places"), rs.getInt("places_left")))
        .list();
  }

  public Api.ModulePlan modulePlan(String studentId) {
    List<String> plan = jdbc.sql("""
        select module_code from module_plan_item where student_id = :id and list = 'plan' order by position
        """)
        .param("id", studentId)
        .query(String.class)
        .list();
    List<String> backups = jdbc.sql("""
        select module_code from module_plan_item where student_id = :id and list = 'backup' order by position
        """)
        .param("id", studentId)
        .query(String.class)
        .list();
    return new Api.ModulePlan(plan, backups);
  }

  /* ---------- library system ---------- */

  public List<Api.Loan> loans(String studentId) {
    return jdbc.sql("""
        select id, title, author, to_char(due, 'YYYY-MM-DD') as due, renewals_left
        from loan where student_id = :id order by position
        """)
        .param("id", studentId)
        .query((rs, n) -> new Api.Loan(rs.getString("id"), rs.getString("title"), rs.getString("author"),
            rs.getString("due"), rs.getInt("renewals_left")))
        .list();
  }

  public Api.LibraryAccount library(String studentId) {
    List<Api.Loan> loans = loans(studentId);
    return jdbc.sql("""
        select fines_sgd, holds_ready from library_account where student_id = :id
        """)
        .param("id", studentId)
        .query((rs, n) -> new Api.LibraryAccount(loans, rs.getBigDecimal("fines_sgd").doubleValue(),
            rs.getInt("holds_ready")))
        .single();
  }

  /* ---------- facility booking system ---------- */

  /** A slot is free unless another student has it. The student's own bookings come back separately. */
  public List<Api.Facility> facilities(String studentId) {
    Map<String, List<Api.FacilitySlot>> slots = new LinkedHashMap<>();
    jdbc.sql("""
        select s.id, s.facility_id,
               to_char(s.starts_at, 'YYYY-MM-DD"T"HH24:MI') as start_at,
               to_char(s.ends_at, 'YYYY-MM-DD"T"HH24:MI') as end_at,
               not (s.taken_by_others or exists (
                 select 1 from booking b where b.facility_slot_id = s.id and b.student_id <> :id)) as free
        from facility_slot s order by s.facility_id, s.starts_at
        """)
        .param("id", studentId)
        .query((rs, n) -> {
          slots.computeIfAbsent(rs.getString("facility_id"), k -> new ArrayList<>())
              .add(new Api.FacilitySlot(rs.getString("id"), rs.getString("start_at"), rs.getString("end_at"),
                  rs.getBoolean("free")));
          return 0;
        })
        .list();
    return jdbc.sql("""
        select id, name, kind, location, capacity from facility order by position
        """)
        .query((rs, n) -> new Api.Facility(rs.getString("id"), rs.getString("name"), rs.getString("kind"),
            rs.getString("location"), rs.getInt("capacity"), slots.getOrDefault(rs.getString("id"), List.of())))
        .list();
  }

  public List<Api.Booking> bookings(String studentId) {
    return jdbc.sql("""
        select b.id, f.id as facility_id, f.name as facility_name, f.location,
               to_char(s.starts_at, 'YYYY-MM-DD"T"HH24:MI') as start_at,
               to_char(s.ends_at, 'YYYY-MM-DD"T"HH24:MI') as end_at
        from booking b
        join facility_slot s on s.id = b.facility_slot_id
        join facility f on f.id = s.facility_id
        where b.student_id = :id
        order by s.starts_at
        """)
        .param("id", studentId)
        .query((rs, n) -> new Api.Booking(rs.getString("id"), rs.getString("facility_id"),
            rs.getString("facility_name"), rs.getString("location"), rs.getString("start_at"),
            rs.getString("end_at")))
        .list();
  }

  /* ---------- IN4SIT service requests ---------- */

  public List<Api.ServiceRequest> requests(String studentId) {
    return jdbc.sql("""
        select id, title, to_char(submitted, 'YYYY-MM-DD') as submitted, status, owner, next_step
        from service_request where student_id = :id order by position
        """)
        .param("id", studentId)
        .query((rs, n) -> new Api.ServiceRequest(rs.getString("id"), rs.getString("title"), rs.getString("submitted"),
            rs.getString("status"), rs.getString("owner"), rs.getString("next_step")))
        .list();
  }

  /* ---------- case management ---------- */

  public List<Api.SupportOption> supportOptions() {
    return jdbc.sql("""
        select id, title, detail, person, next_text, action, private, icon from support_option order by position
        """)
        .query((rs, n) -> new Api.SupportOption(rs.getString("id"), rs.getString("title"), rs.getString("detail"),
            rs.getString("person"), rs.getString("next_text"), rs.getString("action"), rs.getBoolean("private"),
            rs.getString("icon")))
        .list();
  }

  public List<Api.SupportCase> cases(String studentId) {
    Map<String, List<Api.CaseUpdate>> updates = new LinkedHashMap<>();
    jdbc.sql("""
        select u.case_id, to_char(u.at, 'YYYY-MM-DD"T"HH24:MI') as at, u.text
        from support_case_update u join support_case c on c.id = u.case_id
        where c.student_id = :id order by u.at
        """)
        .param("id", studentId)
        .query((rs, n) -> {
          updates.computeIfAbsent(rs.getString("case_id"), k -> new ArrayList<>())
              .add(new Api.CaseUpdate(rs.getString("at"), rs.getString("text")));
          return 0;
        })
        .list();
    return jdbc.sql("""
        select id, topic, owner_name, owner_role, status from support_case where student_id = :id order by id
        """)
        .param("id", studentId)
        .query((rs, n) -> new Api.SupportCase(rs.getString("id"), rs.getString("topic"),
            new Api.CaseOwner(rs.getString("owner_name"), rs.getString("owner_role")), rs.getString("status"),
            updates.getOrDefault(rs.getString("id"), List.of())))
        .list();
  }

  public List<Api.Appointment> appointments(String studentId) {
    return jdbc.sql("""
        select id, kind, option_id, with_whom, to_char(starts_at, 'YYYY-MM-DD"T"HH24:MI') as start_at, private
        from appointment where student_id = :id order by starts_at
        """)
        .param("id", studentId)
        .query((rs, n) -> new Api.Appointment(rs.getString("id"), rs.getString("kind"), rs.getString("option_id"),
            rs.getString("with_whom"), rs.getString("start_at"), rs.getBoolean("private")))
        .list();
  }

  /* ---------- financial aid ---------- */

  public List<Api.AidScheme> aidSchemes() {
    return jdbc.sql("""
        select id, name, amount, for_whom, to_char(closes, 'YYYY-MM-DD') as closes, match
        from aid_scheme order by position
        """)
        .query((rs, n) -> new Api.AidScheme(rs.getString("id"), rs.getString("name"), rs.getString("amount"),
            rs.getString("for_whom"), rs.getString("closes"), strings(rs, "match")))
        .list();
  }

  public Api.AidApplication aidApplication(String studentId) {
    return jdbc.sql("""
        select scheme, to_char(submitted, 'YYYY-MM-DD') as submitted, stage, owner, note
        from aid_application where student_id = :id
        """)
        .param("id", studentId)
        .query((rs, n) -> new Api.AidApplication(rs.getString("scheme"), rs.getString("submitted"),
            rs.getInt("stage"), rs.getString("owner"), rs.getString("note")))
        .single();
  }

  /* ---------- onboarding ---------- */

  public List<Api.OnboardingTask> onboarding(String studentId) {
    return jdbc.sql("""
        select id, title, detail, done, to_char(due, 'YYYY-MM-DD') as due, required
        from onboarding_task where student_id = :id order by position
        """)
        .param("id", studentId)
        .query((rs, n) -> new Api.OnboardingTask(rs.getString("id"), rs.getString("title"), rs.getString("detail"),
            rs.getBoolean("done"), rs.getString("due"), rs.getBoolean("required")))
        .list();
  }

  public List<String> onboardingTicks(String studentId) {
    return jdbc.sql("""
        select t.task_id from onboarding_tick t join onboarding_task o on o.id = t.task_id
        where t.student_id = :id order by o.position
        """)
        .param("id", studentId)
        .query(String.class)
        .list();
  }

  /* ---------- Student Life ---------- */

  public List<Api.CampusEvent> events() {
    return jdbc.sql("""
        select id, title, to_char(starts_at, 'YYYY-MM-DD"T"HH24:MI') as start_at, venue, organiser, tags
        from campus_event order by starts_at
        """)
        .query((rs, n) -> new Api.CampusEvent(rs.getString("id"), rs.getString("title"), rs.getString("start_at"),
            rs.getString("venue"), rs.getString("organiser"), strings(rs, "tags")))
        .list();
  }

  public List<String> savedEvents(String studentId) {
    return jdbc.sql("""
        select s.event_id from saved_event s join campus_event e on e.id = s.event_id
        where s.student_id = :id order by e.starts_at
        """)
        .param("id", studentId)
        .query(String.class)
        .list();
  }

  /* ---------- Career: IWSP ---------- */

  public List<String> iwspPreferences(String studentId) {
    return jdbc.sql("""
        select preference from iwsp_preference where student_id = :id order by position
        """)
        .param("id", studentId)
        .query(String.class)
        .list();
  }

  public List<String> iwspOpenings() {
    return jdbc.sql("select title from iwsp_opening order by position").query(String.class).list();
  }

  /**
   * Step 2 ("Choose 3 preferences") gets a live count in front of its stored text, and the current step moves on
   * once every preference is in.
   */
  public Api.IwspStatus iwsp(String studentId) {
    List<String> prefs = iwspPreferences(studentId);
    record Head(String due, int max) {}
    Head head = jdbc.sql("""
        select to_char(preferences_due, 'YYYY-MM-DD') as due, max_preferences
        from iwsp_status where student_id = :id
        """)
        .param("id", studentId)
        .query((rs, n) -> new Head(rs.getString("due"), rs.getInt("max_preferences")))
        .single();
    List<Api.IwspStep> steps = jdbc.sql("""
        select position, label, description from iwsp_step where student_id = :id order by position
        """)
        .param("id", studentId)
        .query((rs, n) -> rs.getInt("position") == 2 && prefs.size() < head.max()
            ? new Api.IwspStep(rs.getString("label"),
                prefs.size() + " of " + head.max() + " chosen. " + rs.getString("description"))
            : rs.getInt("position") == 2
                ? new Api.IwspStep(rs.getString("label"), "All " + head.max() + " chosen")
                : new Api.IwspStep(rs.getString("label"), rs.getString("description")))
        .list();
    int current = prefs.size() < head.max() ? 1 : 2;
    return new Api.IwspStatus(steps, current, head.due(), prefs, head.max(), iwspOpenings());
  }

  /* ---------- campus and admissions ---------- */

  public List<Api.PlaceBusyness> busyness() {
    return jdbc.sql("""
        select id, name, location, pct, to_char(updated_at, 'YYYY-MM-DD"T"HH24:MI') as updated
        from place_busyness order by position
        """)
        .query((rs, n) -> new Api.PlaceBusyness(rs.getString("id"), rs.getString("name"), rs.getString("location"),
            rs.getInt("pct"), rs.getString("updated")))
        .list();
  }

  public List<Api.Programme> programmes() {
    return jdbc.sql("""
        select id, title, cluster, mode, to_char(closes, 'YYYY-MM-DD') as closes, open from programme order by position
        """)
        .query((rs, n) -> new Api.Programme(rs.getString("id"), rs.getString("title"), rs.getString("cluster"),
            rs.getString("mode"), rs.getString("closes"), rs.getBoolean("open")))
        .list();
  }
}
