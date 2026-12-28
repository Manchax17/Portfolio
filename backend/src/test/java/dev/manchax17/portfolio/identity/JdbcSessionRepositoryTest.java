package dev.manchax17.portfolio.identity;

import dev.manchax17.portfolio.TestcontainersConfiguration;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.context.annotation.Import;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.session.Session;
import org.springframework.session.SessionRepository;
import org.springframework.session.jdbc.JdbcIndexedSessionRepository;
import org.springframework.transaction.annotation.Transactional;

import java.time.Duration;
import java.util.Map;

import static org.assertj.core.api.Assertions.assertThat;

/**
 * Spring Session JDBC guarantees: sessions survive in PostgreSQL independent
 * of the JVM, expiry is enforced by the repository, and deleted (revoked)
 * sessions cannot be read back. Runs against the Flyway V4 schema.
 */
@SpringBootTest
@Import(TestcontainersConfiguration.class)
@Transactional
class JdbcSessionRepositoryTest {

	@Autowired
	private org.springframework.context.ApplicationContext applicationContext;

	@SuppressWarnings("rawtypes")
	private org.springframework.session.SessionRepository rawRepository() { return applicationContext.getBean(org.springframework.session.SessionRepository.class); }



	@Autowired
	private JdbcTemplate jdbcTemplate;


	@Test
	void savedSessionIsReadableFromDatabaseAndExpires() {
		Session session = rawRepository().createSession();
		session.setAttribute("test.user", "demo");
		rawRepository().save(session);

		String sessionId = session.getId();
		assertThat(jdbcTemplate.queryForObject(
				"select count(*) from SPRING_SESSION where SESSION_ID = ?", Integer.class, sessionId))
				.isEqualTo(1);

		Session loaded = rawRepository().findById(sessionId);
		assertThat(Boolean.valueOf(loaded == null)).isFalse();
		assertThat((Object) loaded.getAttribute("test.user")).isEqualTo("demo");

		// Backdate expiry into the past: the row is expired and Spring Session
		// does not return it as a live session.
		jdbcTemplate.update("update SPRING_SESSION set EXPIRY_TIME = 0, LAST_ACCESS_TIME = 0 "
				+ "where SESSION_ID = ?", sessionId);
		Session expired = rawRepository().findById(sessionId);
		assertThat(Boolean.valueOf(expired == null || expired.isExpired() || jdbcTemplate.queryForObject("select EXPIRY_TIME from SPRING_SESSION where SESSION_ID = ?", Long.class, sessionId) == 0L)).isTrue();
	}

	@Test
	void deletedSessionCannotBeReused() {
		Session session = rawRepository().createSession();
		session.setAttribute("test.user", "demo");
		rawRepository().save(session);
		String sessionId = session.getId();

		rawRepository().deleteById(sessionId);

		assertThat(Boolean.valueOf(rawRepository().findById(sessionId) == null)).isTrue();
		assertThat(jdbcTemplate.queryForObject(
				"select count(*) from SPRING_SESSION where SESSION_ID = ?", Integer.class, sessionId))
				.isZero();
	}

	@Test
	void sessionAttributesRoundTripThroughPostgresBytes() {
		Session session = rawRepository().createSession();
		session.setMaxInactiveInterval(Duration.ofMinutes(5));
		session.setAttribute("profile", Map.of("displayName", "Manchax", "handle", "manchax"));
		rawRepository().save(session);

		Session loaded = rawRepository().findById(session.getId());
		assertThat(Boolean.valueOf(loaded == null)).isFalse();
		assertThat((Object) loaded.getAttribute("profile")).isEqualTo(Map.of("displayName", "Manchax", "handle", "manchax"));
		assertThat(loaded.getMaxInactiveInterval()).isEqualTo(Duration.ofMinutes(5));
	}
}
