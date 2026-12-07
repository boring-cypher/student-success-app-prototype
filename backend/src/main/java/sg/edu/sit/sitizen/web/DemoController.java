package sg.edu.sit.sitizen.web;

import org.flywaydb.core.Flyway;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;
import sg.edu.sit.sitizen.DemoProperties;
import sg.edu.sit.sitizen.api.Api;

/** Prototype-only endpoints: the demo clock, and a reset that puts the sample data back. */
@RestController
@RequestMapping("/api")
public class DemoController {
  private final DemoProperties demo;
  private final Flyway flyway;

  public DemoController(DemoProperties demo, Flyway flyway) {
    this.demo = demo;
    this.flyway = flyway;
  }

  /** The fixed demo date and trimester week, so the app shows the same state on every run. */
  @GetMapping("/meta")
  public Api.Meta meta() {
    return new Api.Meta(demo.today().toString(), demo.now(),
        new Api.Trimester(demo.trimesterName(), demo.trimesterWeek(), demo.trimesterWeeks()));
  }

  /**
   * Drops and rebuilds the sitizen schema from db/migration, undoing every booking, plan and tick made in demos.
   * Only touches the sitizen schema. Switch off with app.demo.allow-reset=false.
   */
  @PostMapping("/demo/reset")
  @ResponseStatus(HttpStatus.NO_CONTENT)
  public void reset() {
    if (!demo.allowReset()) throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Demo reset is switched off.");
    flyway.clean();
    flyway.migrate();
  }
}
