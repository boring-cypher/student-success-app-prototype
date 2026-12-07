package sg.edu.sit.sitizen;

import java.time.LocalDate;
import java.time.LocalDateTime;
import org.springframework.boot.context.properties.ConfigurationProperties;

/**
 * Prototype settings (app.demo in application.yml): the sample student and the fixed demo clock.
 * In production the student comes from SIT single sign-on and the clock is the real one.
 */
@ConfigurationProperties(prefix = "app.demo")
public record DemoProperties(
    String studentId,
    String now,
    String trimesterName,
    int trimesterWeek,
    int trimesterWeeks,
    boolean allowReset) {

  public LocalDateTime clock() {
    return LocalDateTime.parse(now);
  }

  public LocalDate today() {
    return clock().toLocalDate();
  }
}
