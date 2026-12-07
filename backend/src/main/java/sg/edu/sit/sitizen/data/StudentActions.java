package sg.edu.sit.sitizen.data;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.HashSet;
import java.util.List;
import java.util.Set;
import org.springframework.http.HttpStatus;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;
import sg.edu.sit.sitizen.DemoProperties;
import sg.edu.sit.sitizen.api.Api;

/**
 * What the student does in the app: book and cancel rooms, renew loans, plan modules, save events, tick tasks,
 * make appointments, choose IWSP preferences and set reminders. In production each would call the owning system.
 * Every rule is checked here too, not only on the screen. Error messages are written to be shown to the student.
 */
@Service
public class StudentActions {
  private static final Set<String> APPOINTMENT_KINDS =
      Set.of("peer-tutoring", "advisor", "counsellor", "financial-aid", "career-coach");

  private final JdbcClient jdbc;
  private final StudentData data;
  private final DemoProperties demo;

  public StudentActions(JdbcClient jdbc, StudentData data, DemoProperties demo) {
    this.jdbc = jdbc;
    this.data = data;
    this.demo = demo;
  }

  private static ResponseStatusException problem(HttpStatus status, String message) {
    return new ResponseStatusException(status, message);
  }

  private static String require(String value, String what) {
    if (value == null || value.isBlank()) throw problem(HttpStatus.BAD_REQUEST, what + " is missing.");
    return value;
  }

  /* ---------- facility booking ---------- */

  @Transactional
  public Api.Booking book(String studentId, Api.NewBooking req) {
    String id = require(req.id(), "Booking id");
    String slotId = require(req.slotId(), "Slot");
    record Slot(String facilityId, LocalDateTime start, LocalDateTime end, boolean takenByOthers) {}
    Slot slot = jdbc.sql("""
        select facility_id, starts_at, ends_at, taken_by_others from facility_slot where id = :slot for update
        """)
        .param("slot", slotId)
        .query((rs, n) -> new Slot(rs.getString("facility_id"), rs.getObject("starts_at", LocalDateTime.class),
            rs.getObject("ends_at", LocalDateTime.class), rs.getBoolean("taken_by_others")))
        .optional()
        .orElseThrow(() -> problem(HttpStatus.NOT_FOUND, "That slot no longer exists."));
    if (req.facilityId() != null && !req.facilityId().equals(slot.facilityId())) {
      throw problem(HttpStatus.BAD_REQUEST, "That slot belongs to a different room.");
    }
    if (slot.takenByOthers()) throw problem(HttpStatus.CONFLICT, "Someone else has just booked that slot.");
    boolean booked = jdbc.sql("select exists (select 1 from booking where facility_slot_id = :slot)")
        .param("slot", slotId).query(Boolean.class).single();
    if (booked) throw problem(HttpStatus.CONFLICT, "That slot is already booked.");
    boolean overlaps = jdbc.sql("""
        select exists (
          select 1 from booking b join facility_slot s on s.id = b.facility_slot_id
          where b.student_id = :student and s.starts_at < :end and :start < s.ends_at)
        """)
        .param("student", studentId).param("start", slot.start()).param("end", slot.end())
        .query(Boolean.class).single();
    if (overlaps) throw problem(HttpStatus.CONFLICT, "You already have a booking at this time.");
    jdbc.sql("insert into booking (id, student_id, facility_slot_id) values (:id, :student, :slot)")
        .param("id", id).param("student", studentId).param("slot", slotId).update();
    return data.bookings(studentId).stream().filter(b -> b.id().equals(id)).findFirst().orElseThrow();
  }

  public void cancelBooking(String studentId, String bookingId) {
    int n = jdbc.sql("delete from booking where id = :id and student_id = :student")
        .param("id", bookingId).param("student", studentId).update();
    if (n == 0) throw problem(HttpStatus.NOT_FOUND, "That booking was not found.");
  }

  /* ---------- library ---------- */

  /** Renews for 2 weeks from the current due date, while renewals are left. */
  @Transactional
  public Api.Loan renew(String studentId, String loanId) {
    Integer left = jdbc.sql("select renewals_left from loan where id = :id and student_id = :student for update")
        .param("id", loanId).param("student", studentId)
        .query(Integer.class).optional()
        .orElseThrow(() -> problem(HttpStatus.NOT_FOUND, "That loan was not found."));
    if (left <= 0) throw problem(HttpStatus.CONFLICT, "This book has no renewals left. Please return it by the due date.");
    jdbc.sql("update loan set due = due + 14, renewals_left = renewals_left - 1 where id = :id")
        .param("id", loanId).update();
    return data.loans(studentId).stream().filter(l -> l.id().equals(loanId)).findFirst().orElseThrow();
  }

  /* ---------- module plan ---------- */

  @Transactional
  public Api.ModulePlan savePlan(String studentId, Api.ModulePlan plan) {
    List<String> main = plan.plan() == null ? List.of() : plan.plan();
    List<String> backups = plan.backups() == null ? List.of() : plan.backups();
    Set<String> seen = new HashSet<>();
    for (String code : main) if (!seen.add(code)) throw problem(HttpStatus.BAD_REQUEST, code + " is listed twice.");
    for (String code : backups) if (!seen.add(code)) throw problem(HttpStatus.BAD_REQUEST, code + " is listed twice.");
    Set<String> offered = new HashSet<>(jdbc.sql("select code from module_offering").query(String.class).list());
    for (String code : seen) {
      if (!offered.contains(code)) throw problem(HttpStatus.BAD_REQUEST, code + " is not offered next trimester.");
    }
    jdbc.sql("delete from module_plan_item where student_id = :student").param("student", studentId).update();
    insertPlan(studentId, main, "plan");
    insertPlan(studentId, backups, "backup");
    return data.modulePlan(studentId);
  }

  private void insertPlan(String studentId, List<String> codes, String list) {
    for (int i = 0; i < codes.size(); i++) {
      jdbc.sql("""
          insert into module_plan_item (student_id, module_code, list, position) values (:student, :code, :list, :pos)
          """)
          .param("student", studentId).param("code", codes.get(i)).param("list", list).param("pos", i + 1)
          .update();
    }
  }

  /* ---------- saved events ---------- */

  public void saveEvent(String studentId, String eventId) {
    boolean exists = jdbc.sql("select exists (select 1 from campus_event where id = :id)")
        .param("id", eventId).query(Boolean.class).single();
    if (!exists) throw problem(HttpStatus.NOT_FOUND, "That event was not found.");
    jdbc.sql("insert into saved_event (student_id, event_id) values (:student, :event) on conflict do nothing")
        .param("student", studentId).param("event", eventId).update();
  }

  public void unsaveEvent(String studentId, String eventId) {
    jdbc.sql("delete from saved_event where student_id = :student and event_id = :event")
        .param("student", studentId).param("event", eventId).update();
  }

  /* ---------- onboarding ticks ---------- */

  public void tick(String studentId, String taskId) {
    boolean exists = jdbc.sql("select exists (select 1 from onboarding_task where id = :id and student_id = :student)")
        .param("id", taskId).param("student", studentId).query(Boolean.class).single();
    if (!exists) throw problem(HttpStatus.NOT_FOUND, "That task was not found.");
    jdbc.sql("insert into onboarding_tick (student_id, task_id) values (:student, :task) on conflict do nothing")
        .param("student", studentId).param("task", taskId).update();
  }

  public void untick(String studentId, String taskId) {
    jdbc.sql("delete from onboarding_tick where student_id = :student and task_id = :task")
        .param("student", studentId).param("task", taskId).update();
  }

  /* ---------- appointments ---------- */

  public Api.Appointment makeAppointment(String studentId, Api.NewAppointment req) {
    String id = require(req.id(), "Appointment id");
    String kind = require(req.kind(), "Appointment type");
    if (!APPOINTMENT_KINDS.contains(kind)) throw problem(HttpStatus.BAD_REQUEST, "Unknown appointment type: " + kind);
    LocalDateTime start;
    try {
      start = LocalDateTime.parse(require(req.start(), "Time"));
    } catch (java.time.format.DateTimeParseException e) {
      throw problem(HttpStatus.BAD_REQUEST, "The time is not valid.");
    }
    if ("peer-tutoring".equals(kind)) {
      boolean held = jdbc.sql("""
          select exists (select 1 from appointment where student_id = :student and option_id = :option)
          """)
          .param("student", studentId).param("option", req.optionId()).query(Boolean.class).single();
      if (held) throw problem(HttpStatus.CONFLICT, "You already hold a seat at this clinic.");
    }
    jdbc.sql("""
        insert into appointment (id, student_id, kind, option_id, with_whom, starts_at, private)
        values (:id, :student, :kind, :option, :with, :start, :private)
        """)
        .param("id", id).param("student", studentId).param("kind", kind).param("option", req.optionId())
        .param("with", require(req.withWhom(), "Who it is with")).param("start", start)
        .param("private", "counsellor".equals(kind) || req.isPrivate())
        .update();
    return data.appointments(studentId).stream().filter(a -> a.id().equals(id)).findFirst().orElseThrow();
  }

  /* ---------- IWSP ---------- */

  @Transactional
  public Api.IwspStatus choosePreference(String studentId, Api.NewPreference req) {
    String pref = require(req.preference(), "Preference");
    Api.IwspStatus now = data.iwsp(studentId);
    if (LocalDate.parse(now.preferencesDue()).isBefore(demo.today())) {
      throw problem(HttpStatus.CONFLICT, "Preferences closed on " + now.preferencesDue() + ".");
    }
    if (now.preferences().size() >= now.maxPreferences()) {
      throw problem(HttpStatus.CONFLICT, "You have already chosen " + now.maxPreferences() + " preferences.");
    }
    if (!now.openings().contains(pref)) {
      throw problem(HttpStatus.BAD_REQUEST, "That opening is not in the IWSP list.");
    }
    if (now.preferences().contains(pref)) throw problem(HttpStatus.CONFLICT, "You have already chosen that one.");
    jdbc.sql("insert into iwsp_preference (student_id, position, preference) values (:student, :pos, :pref)")
        .param("student", studentId).param("pos", now.preferences().size() + 1).param("pref", pref).update();
    return data.iwsp(studentId);
  }

  /* ---------- reminders ---------- */

  public void remind(String studentId, Api.NewReminder req) {
    LocalDateTime at;
    try {
      at = LocalDateTime.parse(require(req.remindAt(), "Reminder time"));
    } catch (java.time.format.DateTimeParseException e) {
      throw problem(HttpStatus.BAD_REQUEST, "The reminder time is not valid.");
    }
    jdbc.sql("""
        insert into reminder (id, student_id, kind, remind_at) values (:id, :student, :kind, :at)
        on conflict (student_id, kind, remind_at) do nothing
        """)
        .param("id", require(req.id(), "Reminder id")).param("student", studentId)
        .param("kind", require(req.kind(), "Reminder type")).param("at", at)
        .update();
  }
}
