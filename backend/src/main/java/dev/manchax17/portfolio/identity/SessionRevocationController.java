package dev.manchax17.portfolio.identity;

import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.core.user.OAuth2User;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

import java.util.UUID;

/**
 * Administrative revocation endpoint. Authorization is enforced both by
 * the security chain (ROLE_ADMIN on /api/v1/admin/**) and here: the caller
 * must be an ADMIN account and cannot revoke themselves.
 */
@RestController
@RequestMapping("/api/v1/admin/users")
public class SessionRevocationController {

	public record RevokeResponse(UUID userId, int revokedSessions) {
	}

	private final AppUserRepository users;
	private final SessionRevocationService revocations;

	public SessionRevocationController(AppUserRepository users, SessionRevocationService revocations) {
		this.users = users;
		this.revocations = revocations;
	}

	@DeleteMapping("/{userId}/sessions")
	public RevokeResponse revokeAll(@PathVariable UUID userId, @AuthenticationPrincipal OAuth2User principal) {
		AppUser caller = requireAccount(principal);
		if (caller.getRole() != Role.ADMIN) {
			throw new ResponseStatusException(HttpStatus.FORBIDDEN, "admin role required");
		}
		if (caller.getId().equals(userId)) {
			throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "cannot revoke your own sessions here; use logout");
		}
		int revoked = revocations.revokeAllForUserId(userId, users);
		return new RevokeResponse(userId, revoked);
	}

	private AppUser requireAccount(OAuth2User principal) {
		if (principal == null || principal.getName() == null) {
			throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "not signed in");
		}
		return users.findByProviderSubject(principal.getName())
				.orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "unknown account"));
	}
}
