package dev.manchax17.portfolio.identity;

import org.springframework.session.FindByIndexNameSessionRepository;
import org.springframework.session.Session;
import org.springframework.stereotype.Service;

import java.util.Map;
import java.util.UUID;

/**
 * Administrative session revocation: deletes every JDBC-backed session of a
 * user (incident response, account suspension, permission change).
 * The principal index is the provider subject, matching how Spring Session
 * records authenticated principals. Deleting the row is immediate:
 * subsequent requests with that cookie resolve as anonymous.
 */
@Service
public class SessionRevocationService {

	private final FindByIndexNameSessionRepository<? extends Session> sessions;

	public SessionRevocationService(FindByIndexNameSessionRepository<? extends Session> sessions) {
		this.sessions = sessions;
	}

	public int revokeAllForUser(AppUser user) {
		Map<String, ? extends Session> found = sessions.findByPrincipalName(user.getProviderSubject());
		int revoked = 0;
		for (Session session : found.values()) {
			sessions.deleteById(session.getId());
			revoked++;
		}
		return revoked;
	}

	public int revokeAllForUserId(UUID userId, AppUserRepository users) {
		AppUser user = users.findById(userId)
				.orElseThrow(() -> new org.springframework.web.server.ResponseStatusException(
						org.springframework.http.HttpStatus.NOT_FOUND, "user not found"));
		return revokeAllForUser(user);
	}
}
