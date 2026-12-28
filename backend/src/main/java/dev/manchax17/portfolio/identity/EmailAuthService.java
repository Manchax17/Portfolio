package dev.manchax17.portfolio.identity;

import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.SecureRandom;
import java.time.Duration;
import java.time.Instant;
import java.util.Base64;
import java.util.HexFormat;
import java.util.Locale;

/**
 * Email + password accounts alongside Google OAuth2 (same AppUser table).
 * Rules: passwords only as BCrypt; tokens random, single-use, stored hashed
 * (SHA-256) with expiry; registration of an existing email never reveals
 * whether the account exists; unverified email accounts can sign in but
 * only verified accounts may post (enforced in CommentController).
 */
@Service
public class EmailAuthService {

	static final Duration VERIFICATION_TTL = Duration.ofHours(24);
	static final Duration RESET_TTL = Duration.ofMinutes(30);
	static final int MIN_PASSWORD_LENGTH = 10;

	private final AppUserRepository users;
	private final EmailVerificationTokenRepository verificationTokens;
	private final PasswordResetTokenRepository resetTokens;
	private final PasswordEncoder passwordEncoder;
	private final AccountMailService mail;
	private final ProfileService profiles;
	private final IdentityService identities;
	private final SecureRandom random = new SecureRandom();

	public EmailAuthService(
			AppUserRepository users,
			EmailVerificationTokenRepository verificationTokens,
			PasswordResetTokenRepository resetTokens,
			PasswordEncoder passwordEncoder,
			AccountMailService mail,
			ProfileService profiles,
			IdentityService identities) {
		this.users = users;
		this.verificationTokens = verificationTokens;
		this.resetTokens = resetTokens;
		this.passwordEncoder = passwordEncoder;
		this.mail = mail;
		this.profiles = profiles;
		this.identities = identities;
	}

	public record RegisterRequest(String email, String displayName, String password) {
	}

	public record LoginRequest(String email, String password) {
	}

	/** Result of a successful password login (principal name = provider subject). */
	public record AuthenticatedUser(AppUser user) {
	}

	@Transactional
	public AppUser register(String rawEmail, String displayName, String password, String verifyBaseUrl) {
		String email = normalizeEmail(rawEmail);
		String name = displayName == null ? "" : displayName.trim();
		if (name.length() < 1 || name.length() > 60) {
			throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "displayName must be 1..60 characters");
		}
		requireStrongPassword(password);
		if (users.findByEmailIgnoreCase(email).isPresent()) {
			// Enumeration-safe: pretend success, send nothing new.
			return users.findByEmailIgnoreCase(email).orElseThrow();
		}
		AppUser account = AppUser.emailAccount(email, name, passwordEncoder.encode(password));
		account.setHandle(profiles.uniqueHandleFor(name));
		account = users.save(account);
		identities.ensureIdentity(account, IdentityService.PROVIDER_PASSWORD, account.getProviderSubject());
		String token = newToken();
		verificationTokens.deleteByUserId(account.getId());
		verificationTokens.save(new EmailVerificationToken(account, hashToken(token), Instant.now().plus(VERIFICATION_TTL)));
		mail.sendVerification(email, withToken(verifyBaseUrl, token));
		return account;
	}

	@Transactional
	public AppUser verifyEmail(String rawToken) {
		if (rawToken == null || rawToken.isBlank()) {
			throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "token is required");
		}
		EmailVerificationToken token = verificationTokens.findByTokenHash(hashToken(rawToken.trim()))
				.filter(candidate -> candidate.getUsedAt() == null && !candidate.isExpired())
				.orElseThrow(() -> new ResponseStatusException(HttpStatus.BAD_REQUEST, "invalid or expired token"));
		AppUser user = token.getUser();
		user.markEmailVerified();
		AppUser saved = users.save(user);
		token.markUsed();
		verificationTokens.save(token);
		return saved;
	}

	@Transactional(readOnly = true)
	public AuthenticatedUser authenticate(String rawEmail, String password) {
		String email = normalizeEmail(rawEmail);
		AppUser user = users.findByEmailIgnoreCase(email)
				.filter(candidate -> candidate.hasUsablePassword()
						&& passwordEncoder.matches(password == null ? "" : password, candidate.getPasswordHash()))
				.orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "invalid credentials"));
		return new AuthenticatedUser(user);
	}

	/** Enumeration-safe: always behaves the same whether the email exists or not. */
	@Transactional
	public void requestPasswordReset(String rawEmail, String resetBaseUrl) {
		String email;
		try {
			email = normalizeEmail(rawEmail);
		} catch (RuntimeException invalid) {
			return;
		}
		users.findByEmailIgnoreCase(email).filter(AppUser::hasUsablePassword).ifPresent(user -> {
			String token = newToken();
			resetTokens.deleteByUserId(user.getId());
			resetTokens.save(new PasswordResetToken(user, hashToken(token), Instant.now().plus(RESET_TTL)));
			mail.sendPasswordReset(email, withToken(resetBaseUrl, token));
		});
	}

	// Session revocation is applied by the controller after a successful reset.
	@Transactional
	public AppUser resetPassword(String rawToken, String newPassword) {
		requireStrongPassword(newPassword);
		if (rawToken == null || rawToken.isBlank()) {
			throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "token is required");
		}
		PasswordResetToken token = resetTokens.findByTokenHash(hashToken(rawToken.trim()))
				.filter(candidate -> candidate.getUsedAt() == null && !candidate.isExpired())
				.orElseThrow(() -> new ResponseStatusException(HttpStatus.BAD_REQUEST, "invalid or expired token"));
		AppUser user = token.getUser();
		user.setPasswordHash(passwordEncoder.encode(newPassword));
		users.save(user);
		token.markUsed();
		resetTokens.save(token);
		// Invalidate prior tokens of any kind for this account.
		verificationTokens.deleteByUserId(user.getId());
		resetTokens.deleteByUserId(user.getId());
		return user;
	}

	public static String hashToken(String rawToken) {
		try {
			byte[] digest = MessageDigest.getInstance("SHA-256")
					.digest(rawToken.getBytes(StandardCharsets.UTF_8));
			return HexFormat.of().formatHex(digest);
		} catch (java.security.NoSuchAlgorithmException impossible) {
			throw new IllegalStateException("SHA-256 unavailable", impossible);
		}
	}

	/** Appends ?token= or &token= depending on whether base already has a query string. */
	static String withToken(String baseUrl, String token) {
		String separator = baseUrl.contains("?") ? "&" : "?";
		return baseUrl + separator + "token=" + token;
	}

	private String newToken() {
		byte[] bytes = new byte[32];
		random.nextBytes(bytes);
		return Base64.getUrlEncoder().withoutPadding().encodeToString(bytes);
	}

	private void requireStrongPassword(String password) {
		if (password == null || password.length() < MIN_PASSWORD_LENGTH) {
			throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
					"password must be at least " + MIN_PASSWORD_LENGTH + " characters");
		}
	}

	static String normalizeEmail(String rawEmail) {
		if (rawEmail == null) {
			throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "email is required");
		}
		String email = rawEmail.trim().toLowerCase(Locale.ROOT);
		if (email.isBlank() || !email.contains("@") || email.length() > 320) {
			throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "invalid email");
		}
		return email;
	}
}
