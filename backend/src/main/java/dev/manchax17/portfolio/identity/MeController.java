package dev.manchax17.portfolio.identity;

import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.core.user.OAuth2User;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

import java.time.Instant;
import java.util.UUID;

/** Current account for the frontend (401 when not signed in). */
@RestController
@RequestMapping("/api/v1/me")
public class MeController {

	public record MeResponse(UUID id, String displayName, String handle, String bio, String email, String avatarUrl, Role role, Instant createdAt) {
	}

	public record UpdateProfileRequest(
			@NotBlank @Size(max = 60) String displayName,
			@Pattern(regexp = "^[a-z0-9_][a-z0-9_-]{2,29}$") String handle,
			@Size(max = 280) String bio,
			@Size(max = 1024) String avatarUrl) {
	}

	private final AppUserRepository users;
	private final ProfileService profiles;

	public MeController(AppUserRepository users, ProfileService profiles) {
		this.users = users;
		this.profiles = profiles;
	}

	@GetMapping
	public MeResponse me(@AuthenticationPrincipal OAuth2User principal) {
		return toResponse(requireAccount(principal));
	}

	@PutMapping("/profile")
	public MeResponse updateProfile(
			@Valid @RequestBody UpdateProfileRequest request,
			@AuthenticationPrincipal OAuth2User principal) {
		AppUser updated = profiles.updateEditableProfile(
				requireAccount(principal),
				request.displayName(),
				request.handle(),
				request.bio(),
				request.avatarUrl());
		return toResponse(updated);
	}

	private AppUser requireAccount(OAuth2User principal) {
		if (principal == null) {
			throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "not signed in");
		}
		return users.findByProviderSubject(principal.getName()).or(() -> users.findByEmailIgnoreCase(principal.getName() == null ? "" : principal.getName()))
				.orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "unknown account"));
	}

	private static MeResponse toResponse(AppUser account) {
		return new MeResponse(
				account.getId(),
				account.getDisplayName(),
				account.getHandle(),
				account.getBio(),
				account.getEmail(),
				account.getAvatarUrl(),
				account.getRole(),
				account.getCreatedAt());
	}
}
