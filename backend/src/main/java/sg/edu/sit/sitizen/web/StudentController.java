package sg.edu.sit.sitizen.web;

import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;
import sg.edu.sit.sitizen.DemoProperties;
import sg.edu.sit.sitizen.api.Api;
import sg.edu.sit.sitizen.data.NextStepService;
import sg.edu.sit.sitizen.data.StudentActions;
import sg.edu.sit.sitizen.data.StudentData;

/**
 * The API the Student Success App calls. One GET per thing the app shows (each mirrors one function of the old
 * mock api.ts), and one call per action the student can take.
 *
 * The student is the demo student from application.yml. When SIT single sign-on is added, me() is the only place
 * that changes: it returns the signed-in student's id instead.
 */
@RestController
@RequestMapping("/api")
public class StudentController {
  private final StudentData data;
  private final StudentActions actions;
  private final NextStepService nextStep;
  private final DemoProperties demo;

  public StudentController(StudentData data, StudentActions actions, NextStepService nextStep, DemoProperties demo) {
    this.data = data;
    this.actions = actions;
    this.nextStep = nextStep;
    this.demo = demo;
  }

  private String me() {
    return demo.studentId();
  }

  /* ---------- IN4SIT ---------- */
  @GetMapping("/me")
  public Api.Student student() { return data.student(me()); }

  @GetMapping("/timetable")
  public List<Api.ClassSession> timetable() { return data.timetable(me()); }

  @GetMapping("/exams")
  public List<Api.Exam> exams() { return data.exams(me()); }

  @GetMapping("/requests")
  public List<Api.ServiceRequest> requests() { return data.requests(me()); }

  /* ---------- xSiTe ---------- */
  @GetMapping("/deadlines")
  public List<Api.Deadline> deadlines() { return data.deadlines(me()); }

  /* ---------- graduation ---------- */
  @GetMapping("/requirements")
  public List<Api.Requirement> requirements() { return data.requirements(me()); }

  @GetMapping("/dice")
  public Api.DiceProgress dice() { return data.dice(me()); }

  /* ---------- module registration ---------- */
  @GetMapping("/registration")
  public Api.RegistrationWindow registration() { return data.registration(me()); }

  @GetMapping("/offerings")
  public List<Api.ModuleOffering> offerings() { return data.offerings(); }

  @GetMapping("/module-plan")
  public Api.ModulePlan modulePlan() { return data.modulePlan(me()); }

  @PutMapping("/module-plan")
  public Api.ModulePlan saveModulePlan(@RequestBody Api.ModulePlan plan) { return actions.savePlan(me(), plan); }

  @PostMapping("/reminders")
  @ResponseStatus(HttpStatus.CREATED)
  public void remind(@RequestBody Api.NewReminder reminder) { actions.remind(me(), reminder); }

  /* ---------- library ---------- */
  @GetMapping("/library")
  public Api.LibraryAccount library() { return data.library(me()); }

  @PostMapping("/library/loans/{loanId}/renew")
  public Api.Loan renew(@PathVariable("loanId") String loanId) { return actions.renew(me(), loanId); }

  /* ---------- facility booking ---------- */
  @GetMapping("/facilities")
  public List<Api.Facility> facilities() { return data.facilities(me()); }

  @GetMapping("/bookings")
  public List<Api.Booking> bookings() { return data.bookings(me()); }

  @PostMapping("/bookings")
  @ResponseStatus(HttpStatus.CREATED)
  public Api.Booking book(@RequestBody Api.NewBooking booking) { return actions.book(me(), booking); }

  @DeleteMapping("/bookings/{bookingId}")
  @ResponseStatus(HttpStatus.NO_CONTENT)
  public void cancel(@PathVariable("bookingId") String bookingId) { actions.cancelBooking(me(), bookingId); }

  /* ---------- support ---------- */
  @GetMapping("/support/options")
  public List<Api.SupportOption> supportOptions() { return data.supportOptions(); }

  @GetMapping("/support/cases")
  public List<Api.SupportCase> cases() { return data.cases(me()); }

  @GetMapping("/appointments")
  public List<Api.Appointment> appointments() { return data.appointments(me()); }

  @PostMapping("/appointments")
  @ResponseStatus(HttpStatus.CREATED)
  public Api.Appointment makeAppointment(@RequestBody Api.NewAppointment appointment) {
    return actions.makeAppointment(me(), appointment);
  }

  /* ---------- financial aid ---------- */
  @GetMapping("/aid/schemes")
  public List<Api.AidScheme> aidSchemes() { return data.aidSchemes(); }

  @GetMapping("/aid/application")
  public Api.AidApplication aidApplication() { return data.aidApplication(me()); }

  /* ---------- onboarding ---------- */
  @GetMapping("/onboarding")
  public List<Api.OnboardingTask> onboarding() { return data.onboarding(me()); }

  @GetMapping("/onboarding/ticks")
  public List<String> ticks() { return data.onboardingTicks(me()); }

  @PutMapping("/onboarding/{taskId}/tick")
  @ResponseStatus(HttpStatus.NO_CONTENT)
  public void tick(@PathVariable("taskId") String taskId) { actions.tick(me(), taskId); }

  @DeleteMapping("/onboarding/{taskId}/tick")
  @ResponseStatus(HttpStatus.NO_CONTENT)
  public void untick(@PathVariable("taskId") String taskId) { actions.untick(me(), taskId); }

  /* ---------- events ---------- */
  @GetMapping("/events")
  public List<Api.CampusEvent> events() { return data.events(); }

  @GetMapping("/saved-events")
  public List<String> savedEvents() { return data.savedEvents(me()); }

  @PutMapping("/saved-events/{eventId}")
  @ResponseStatus(HttpStatus.NO_CONTENT)
  public void save(@PathVariable("eventId") String eventId) { actions.saveEvent(me(), eventId); }

  @DeleteMapping("/saved-events/{eventId}")
  @ResponseStatus(HttpStatus.NO_CONTENT)
  public void unsave(@PathVariable("eventId") String eventId) { actions.unsaveEvent(me(), eventId); }

  /* ---------- IWSP ---------- */
  @GetMapping("/iwsp")
  public Api.IwspStatus iwsp() { return data.iwsp(me()); }

  @PostMapping("/iwsp/preferences")
  public Api.IwspStatus choosePreference(@RequestBody Api.NewPreference preference) {
    return actions.choosePreference(me(), preference);
  }

  /* ---------- campus and admissions ---------- */
  @GetMapping("/busyness")
  public List<Api.PlaceBusyness> busyness() { return data.busyness(); }

  @GetMapping("/programmes")
  public List<Api.Programme> programmes() { return data.programmes(); }

  /* ---------- Home ---------- */
  @GetMapping("/next-step")
  public Api.NextStep nextStep() { return nextStep.compute(me()); }
}
