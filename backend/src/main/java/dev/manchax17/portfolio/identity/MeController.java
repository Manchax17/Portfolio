package dev.manchax17.portfolio.identity;

import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.core.user.OAuth2User;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

import java.time.Instant;
import java.util.UUID;

/** Current account for the frontend (401 when not signed in). */
@RestController
@RequestMapping("/api/v1/me")
public class MeController {

	public record MeResponse(UUID id, String displayName, String email, String avatarUrl, Role role, Instant createdAt) {
	}

	private final AppUserRepository users;

	public MeController(AppUserRepository users) {
		this.users = users;
	}

	@GetMapping
	public MeResponse me(@AuthenticationPrincipal OAuth2User principal) {
		if (principal == null) {
			throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "not signed in");
		}
		AppUser account = users.findByProviderSubject(principal.getName())
				.orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "unknown account"));
		return new MeResponse(
				account.getId(),
				account.getDisplayName(),
				account.getEmail(),
				account.getAvatarUrl(),
				account.getRole(),
				account.getCreatedAt());
	}
}
