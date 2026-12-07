package sg.edu.sit.sitizen.api;

import com.fasterxml.jackson.annotation.JsonProperty;
import java.util.List;

/**
 * The JSON shapes the app reads and writes. They match frontend/src/types.ts field for field, so the screens did
 * not need to change when the mock API was replaced. Dates are "YYYY-MM-DD" and times "YYYY-MM-DDTHH:MM",
 * in SIT local time, exactly as the mock data used them.
 */
public final class Api {
  private Api() {}

  /* ---------- demo clock ---------- */
  public record Trimester(String name, int week, int weeks) {}

  public record Meta(String today, String now, Trimester trimester) {}

  /* ---------- IN4SIT ---------- */
  public record Student(String id, String name, String preferredName, String initials, String programme, int year,
      String intake, String email, String passValidUntil) {}

  public record ClassSession(String id, String moduleCode, String moduleTitle, String kind, String start, String end,
      String venue, String previousVenue) {}

  public record Exam(String id, String moduleCode, String moduleTitle, String start, int durationMins, String venue,
      String seat, String previousVenue) {}

  /* ---------- xSiTe ---------- */
  public record Deadline(String id, String moduleCode, String title, String due, Integer weightPct, boolean submitted,
      String url) {}

  /* ---------- graduation requirements and DiCE ---------- */
  public record Link(String label, String url) {}

  public record Requirement(String id, String title, String detail, String status, String due, String consequence,
      Link where) {}

  public record DiceStep(String id, String title, boolean done) {}

  public record DiceUnit(String id, String code, String title, String status) {}

  public record DiceProgress(List<DiceStep> unlockSteps, List<DiceUnit> units, String due, int credits) {}

  /* ---------- module registration ---------- */
  public record ModuleSlot(String day, String start, String end, String kind) {}

  public record ModuleOffering(String code, String title, int credits, String kind, List<String> prerequisites,
      List<ModuleSlot> slots, int places, int placesLeft) {}

  public record RegistrationWindow(String trimester, String opens, String closes, int maxCredits,
      List<String> completedModules) {}

  /** The student's own plan: modules in priority order, and ranked backups. */
  public record ModulePlan(List<String> plan, List<String> backups) {}

  /* ---------- library ---------- */
  public record Loan(String id, String title, String author, String due, int renewalsLeft) {}

  public record LibraryAccount(List<Loan> loans, double finesSgd, int holdsReady) {}

  /* ---------- facility booking ---------- */
  public record FacilitySlot(String id, String start, String end, boolean free) {}

  public record Facility(String id, String name, String kind, String location, int capacity, List<FacilitySlot> slots) {}

  public record Booking(String id, String facilityId, String facilityName, String location, String start, String end) {}

  /** id is chosen by the app, so it can show the booking straight away. */
  public record NewBooking(String id, String facilityId, String slotId) {}

  /* ---------- IN4SIT requests ---------- */
  public record ServiceRequest(String id, String title, String submitted, String status, String owner,
      String nextStep) {}

  /* ---------- support ---------- */
  public record SupportOption(String id, String title, String detail, String person, String next, String action,
      @JsonProperty("private") boolean isPrivate, String icon) {}

  public record CaseOwner(String name, String role) {}

  public record CaseUpdate(String at, String text) {}

  public record SupportCase(String id, String topic, CaseOwner owner, String status, List<CaseUpdate> updates) {}

  public record Appointment(String id, String kind, String optionId, String withWhom, String start,
      @JsonProperty("private") boolean isPrivate) {}

  public record NewAppointment(String id, String kind, String optionId, String withWhom, String start,
      @JsonProperty("private") boolean isPrivate) {}

  /* ---------- financial aid ---------- */
  public record AidScheme(String id, String name, String amount, String forWhom, String closes, List<String> match) {}

  public record AidApplication(String scheme, String submitted, int stage, String owner, String note) {}

  /* ---------- onboarding ---------- */
  public record OnboardingTask(String id, String title, String detail, boolean done, String due, boolean required) {}

  /* ---------- events ---------- */
  public record CampusEvent(String id, String title, String start, String venue, String organiser, List<String> tags) {}

  /* ---------- IWSP ---------- */
  public record IwspStep(String label, String description) {}

  public record IwspStatus(List<IwspStep> steps, int current, String preferencesDue, List<String> preferences,
      int maxPreferences, List<String> openings) {}

  public record NewPreference(String preference) {}

  /* ---------- reminders ---------- */
  public record NewReminder(String id, String kind, String remindAt) {}

  /* ---------- campus and programmes ---------- */
  public record PlaceBusyness(String id, String name, String where, int pct, String updated) {}

  public record Programme(String id, String title, String cluster, String mode, String closes, boolean open) {}

  /* ---------- the one next step on Home ---------- */
  public record StepProgress(int value, int max, String label) {}

  public record NextStep(String title, String detail, StepProgress progress, Link action) {}
}
