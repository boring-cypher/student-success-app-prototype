package sg.edu.sit.sitizen.data;

import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.time.temporal.ChronoUnit;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;
import java.util.Locale;
import org.springframework.stereotype.Service;
import sg.edu.sit.sitizen.DemoProperties;
import sg.edu.sit.sitizen.api.Api;

/**
 * "Your next step" on Home: the single most important action for this student right now.
 * It gathers what is open (IWSP preferences, required first-trimester tasks, DiCE) and picks the one due soonest,
 * so the student sees one action at a time instead of a list of 40 services.
 */
@Service
public class NextStepService {
  private static final DateTimeFormatter DAY = DateTimeFormatter.ofPattern("EEE d MMM", Locale.ENGLISH);
  private static final String[] ORDINAL = {"first", "second", "third", "fourth", "fifth"};

  private final StudentData data;
  private final DemoProperties demo;

  public NextStepService(StudentData data, DemoProperties demo) {
    this.data = data;
    this.demo = demo;
  }

  private record Candidate(LocalDate due, Api.NextStep step) {}

  static String day(LocalDate d) {
    return d.format(DAY);
  }

  /** "today", "tomorrow", "in 4 days": the same wording as the app's relDay(). */
  static String rel(LocalDate d, LocalDate today) {
    long n = ChronoUnit.DAYS.between(today, d);
    if (n == 0) return "today";
    if (n == 1) return "tomorrow";
    if (n == -1) return "yesterday";
    return n > 0 ? "in " + n + " days" : (-n) + " days ago";
  }

  public Api.NextStep compute(String studentId) {
    LocalDate today = demo.today();
    List<Candidate> open = new ArrayList<>();

    // IWSP preferences still to choose.
    Api.IwspStatus iwsp = data.iwsp(studentId);
    int chosen = iwsp.preferences().size();
    int max = iwsp.maxPreferences();
    LocalDate iwspDue = LocalDate.parse(iwsp.preferencesDue());
    if (chosen < max && !iwspDue.isBefore(today)) {
      String nth = chosen < ORDINAL.length ? ORDINAL[chosen] : "next";
      open.add(new Candidate(iwspDue, new Api.NextStep(
          "Choose your " + nth + " IWSP preference",
          "Closes " + day(iwspDue) + " (" + rel(iwspDue, today) + "). You have chosen " + chosen + " of " + max + ".",
          new Api.StepProgress(chosen, max, "IWSP preferences: " + chosen + " of " + max + " chosen"),
          new Api.Link("Choose a preference", "#/career"))));
    }

    // Required first-trimester tasks that are not done yet (in the source system or ticked in the app).
    List<Api.OnboardingTask> tasks = data.onboarding(studentId);
    List<String> ticked = data.onboardingTicks(studentId);
    List<Api.OnboardingTask> required = tasks.stream().filter(Api.OnboardingTask::required).toList();
    long requiredDone = required.stream().filter(t -> t.done() || ticked.contains(t.id())).count();
    required.stream()
        .filter(t -> !t.done() && !ticked.contains(t.id()) && t.due() != null)
        .forEach(t -> {
          LocalDate due = LocalDate.parse(t.due());
          open.add(new Candidate(due, new Api.NextStep(
              t.title(),
              "Due " + day(due) + " (" + rel(due, today) + "). " + t.detail() + ".",
              new Api.StepProgress((int) requiredDone, required.size(),
                  "First-trimester checklist: " + requiredDone + " of " + required.size() + " required tasks done"),
              new Api.Link("Open your checklist", "#/onboarding"))));
        });

    // DiCE micro-modules left.
    Api.DiceProgress dice = data.dice(studentId);
    long diceDone = dice.units().stream().filter(u -> "done".equals(u.status())).count();
    long diceLeft = dice.units().size() - diceDone;
    if (diceLeft > 0) {
      LocalDate due = LocalDate.parse(dice.due());
      open.add(new Candidate(due, new Api.NextStep(
          "Finish DiCE: " + diceLeft + " micro-module" + (diceLeft == 1 ? "" : "s") + " left",
          "Due " + day(due) + " (" + rel(due, today) + "). Without it you cannot graduate.",
          new Api.StepProgress((int) diceDone, dice.units().size(),
              "DiCE: " + diceDone + " of " + dice.units().size() + " micro-modules done"),
          new Api.Link("See your progress", "#/progress"))));
    }

    return open.stream()
        .filter(c -> !c.due().isBefore(today))
        .min(Comparator.comparing(Candidate::due))
        .map(Candidate::step)
        .orElse(new Api.NextStep(
            "Plan next trimester's modules",
            "Nothing urgent right now. Get your plan and backups ready before registration opens.",
            null,
            new Api.Link("Open the module planner", "#/modules")));
  }
}
