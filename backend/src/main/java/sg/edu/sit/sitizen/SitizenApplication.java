package sg.edu.sit.sitizen;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.context.properties.ConfigurationPropertiesScan;

/** SITizen Student Success App: REST API for the prototype. */
@SpringBootApplication
@ConfigurationPropertiesScan
public class SitizenApplication {
  public static void main(String[] args) {
    SpringApplication.run(SitizenApplication.class, args);
  }
}
