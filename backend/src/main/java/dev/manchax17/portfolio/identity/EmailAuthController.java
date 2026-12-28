package dev.manchax17.portfolio.identity;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpSession;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

/**
 * Email + password authentication over the same server-side session as
 * Google OAuth2. CSRF applies to every POST (frontend sends X-XSRF-TOKEN).
 * Login rotates the session (fixation protection) exactly like OAuth2.
 */
@RestController
@RequestMapping("/api/v1/auth/email")
public class EmailAuthController {

	public record RegisterRequest(String email, String displayName, String password) {
	}

	public record LoginRequest(String email, String password) {
	}

	public record ResetRequest(String email) {
	}

	public record ResetPasswordRequest(String token, String newPassword) {
	}

	public record AuthResponse(String email, String displayName, boolean emailVerified) {
	}

	private final EmailAuthService service;
	private final RateLimiter rateLimiter;
	private final SecurityAuditLogger audit;
	private final SessionRevocationService revocations;
	private final String frontendBaseUrl;

	public EmailAuthController(
			EmailAuthService service,
			RateLimiter rateLimiter,
			SecurityAuditLogger audit,
			SessionRevocationService revocations,
			@Value("${portfolio.frontend.base-url:http://localhost:4321}") String frontendBaseUrl) {
		this.service = service;
		this.rateLimiter = rateLimiter;
		this.audit = audit;
		this.revocations = revocations;
		this.frontendBaseUrl = frontendBaseUrl;
	}

	@PostMapping("/register")
	public AuthResponse register(@RequestBody RegisterRequest request, HttpServletRequest httpRequest) {
		rateLimiter.check("register", request.email());
		AppUser user = service.register(request.email(), request.displayName(), request.password(),
				frontendBaseUrl + "/perfil?verify=");
		audit.registered(user.getId(), httpRequest);
		return toResponse(user);
	}

	@GetMapping("/verify")
	public String verify(String token, HttpServletRequest httpRequest) {
		rateLimiter.check("verify", httpRequest.getRemoteAddr());
		AppUser user = service.verifyEmail(token);
		audit.emailVerified(user.getId(), httpRequest);
		return "OK";
	}

	@PostMapping("/login")
	public AuthResponse login(@RequestBody LoginRequest request, HttpServletRequest httpRequest, jakarta.servlet.http.HttpServletResponse httpResponse) {
		rateLimiter.check("login", request.email());
		EmailAuthService.AuthenticatedUser authenticated;
		try {
			authenticated = service.authenticate(request.email(), request.password());
		} catch (org.springframework.web.server.ResponseStatusException ex) {
			audit.loginFailure("password", httpRequest);
			throw ex;
		}
		audit.loginSuccess(authenticated.user().getId(), "password", httpRequest);
		AppUser user = authenticated.user();
		// Rotate the session id at authentication (fixation protection):
		// changeSessionId keeps the (empty) session but swaps its id.
		HttpSession session = httpRequest.getSession(true);
		httpRequest.changeSessionId();
		var principal = new org.springframework.security.oauth2.core.user.DefaultOAuth2User(
				List.of(new SimpleGrantedAuthority("ROLE_" + user.getRole().name())),
				java.util.Map.of("sub", user.getProviderSubject(), "email", user.getEmail(), "name", user.getDisplayName()),
				"sub");
		var authentication = new org.springframework.security.oauth2.client.authentication.OAuth2AuthenticationToken(
				principal, principal.getAuthorities(), "password");
		SecurityContextHolder.getContext().setAuthentication(authentication);
		// Persist the context in the (rotated) HttpSession so the JDBC
		// repository stores it under the new SESSION id.
		session.setAttribute(
				org.springframework.security.web.context.HttpSessionSecurityContextRepository.SPRING_SECURITY_CONTEXT_KEY,
				SecurityContextHolder.getContext());
		return toResponse(user);
	}

	@PostMapping("/reset-request")
	public String requestReset(@RequestBody ResetRequest request, HttpServletRequest httpRequest) {
		rateLimiter.check("reset-request", request.email());
		service.requestPasswordReset(request.email(), frontendBaseUrl + "/perfil?reset=1");
		audit.resetRequested(null, httpRequest);
		return "OK";
	}

	@PostMapping("/reset")
	public String reset(@RequestBody ResetPasswordRequest request, HttpServletRequest httpRequest) {
		rateLimiter.check("reset", httpRequest.getRemoteAddr());
		AppUser user = service.resetPassword(request.token(), request.newPassword());
		// A password reset must kill every existing session (re-login required).
		revocations.revokeAllForUser(user);
		audit.resetCompleted(user.getId(), httpRequest);
		return "OK";
	}

	private static AuthResponse toResponse(AppUser user) {
		return new AuthResponse(user.getEmail(), user.getDisplayName(), user.isEmailVerified());
	}

	static ResponseStatusException unauthorized() {
		return new ResponseStatusException(HttpStatus.UNAUTHORIZED, "invalid credentials");
	}
}
