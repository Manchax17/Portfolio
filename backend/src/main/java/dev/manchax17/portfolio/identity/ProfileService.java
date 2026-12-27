package dev.manchax17.portfolio.identity;

import dev.manchax17.portfolio.community.ForumCommentRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.text.Normalizer;
import java.time.Instant;
import java.util.Locale;
import java.util.UUID;
import java.util.regex.Pattern;

/**
 * Public, user-editable profiles: display name, unique handle, bio and
 * avatar URL (the Google account name is only the initial value).
 */
@Service
public class ProfileService {

	public record PublicProfile(
			UUID id,
			String displayName,
			String handle,
			String avatarUrl,
			String bio,
			Instant createdAt,
			long commentCount) {
	}

	private static final Pattern HANDLE_PATTERN = Pattern.compile("^[a-z0-9_][a-z0-9_-]{2,29}$");

	private final AppUserRepository users;
	private final ForumCommentRepository comments;

	public ProfileService(AppUserRepository users, ForumCommentRepository comments) {
		this.users = users;
		this.comments = comments;
	}

	/** Lowercase ASCII slug (max 20 chars) derived from a display source string. */
	public static String slugify(String source) {
		if (source == null || source.isBlank()) {
			return "user";
		}
		String normalized = Normalizer.normalize(source, Normalizer.Form.NFD)
				.replaceAll("\\p{M}", "")
				.toLowerCase(Locale.ROOT)
				.replaceAll("[^a-z0-9]+", "-")
				.replaceAll("^-+|-+$", "");
		if (normalized.isBlank()) {
			normalized = "user";
		}
		return normalized.length() > 20 ? normalized.substring(0, 20).replaceAll("-+$", "") : normalized;
	}

	/** First free handle for a new account (seeded from the provider display name). */
	@Transactional(readOnly = true)
	public String uniqueHandleFor(String source) {
		String base = slugify(source);
		String candidate = base;
		int suffix = 2;
		while (users.findByHandleIgnoreCase(candidate).isPresent()) {
			candidate = base + "-" + suffix;
			suffix++;
		}
		return candidate;
	}

	@Transactional
	public AppUser updateEditableProfile(AppUser user, String displayName, String handle, String bio, String avatarUrl) {
		String name = displayName == null ? "" : displayName.trim();
		if (name.isEmpty() || name.length() > 60) {
			throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "displayName must be 1..60 characters");
		}
		String normalizedHandle = handle == null ? null : handle.trim().toLowerCase(Locale.ROOT);
		if (normalizedHandle != null && !normalizedHandle.isEmpty()) {
			if (!HANDLE_PATTERN.matcher(normalizedHandle).matches()) {
				throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "handle must match [a-z0-9_][a-z0-9_-]{2,29}");
			}
			var takenBy = users.findByHandleIgnoreCase(normalizedHandle);
			if (takenBy.isPresent() && !takenBy.get().getId().equals(user.getId())) {
				throw new ResponseStatusException(HttpStatus.CONFLICT, "handle already taken");
			}
		} else {
			normalizedHandle = null;
		}
		String normalizedBio = bio == null ? null : bio.trim();
		if (normalizedBio != null && normalizedBio.length() > 280) {
			throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "bio must be at most 280 characters");
		}
		if (normalizedBio != null && normalizedBio.isEmpty()) {
			normalizedBio = null;
		}
		String normalizedAvatar = avatarUrl == null ? null : avatarUrl.trim();
		if (normalizedAvatar != null && !normalizedAvatar.isEmpty()) {
			if (normalizedAvatar.length() > 1024
					|| !(normalizedAvatar.startsWith("https://") || normalizedAvatar.startsWith("http://"))) {
				throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "avatarUrl must be an http(s) URL");
			}
		} else {
			normalizedAvatar = null;
		}
		user.updateEditableProfile(name, normalizedHandle, normalizedBio, normalizedAvatar);
		return users.save(user);
	}

	@Transactional(readOnly = true)
	public PublicProfile getPublicProfile(String idOrHandle) {
		AppUser user;
		try {
			user = users.findById(UUID.fromString(idOrHandle))
					.orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "user not found"));
		} catch (IllegalArgumentException notUuid) {
			user = users.findByHandleIgnoreCase(idOrHandle)
					.orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "user not found"));
		}
		long commentCount = comments.countByAuthorIdAndDeletedAtIsNull(user.getId());
		return new PublicProfile(
				user.getId(),
				user.getDisplayName(),
				user.getHandle(),
				user.getAvatarUrl(),
				user.getBio(),
				user.getCreatedAt(),
				commentCount);
	}
}
