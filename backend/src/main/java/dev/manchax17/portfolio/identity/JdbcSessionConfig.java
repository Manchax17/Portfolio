package dev.manchax17.portfolio.identity;

import org.springframework.context.annotation.Configuration;
import org.springframework.session.jdbc.config.annotation.web.http.EnableJdbcHttpSession;

/**
 * Explicit JDBC-backed HttpSession (Spring Session 4.2). Schema management
 * stays with Flyway (V4) — {@code spring.session.jdbc.initialize-schema=never}
 * is declared in application.properties; no competing auto-initialization.
 */
@Configuration
@EnableJdbcHttpSession
public class JdbcSessionConfig {
}
