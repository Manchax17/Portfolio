package dev.manchax17.portfolio.identity;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.security.web.csrf.CsrfToken;
import org.springframework.security.web.csrf.CsrfTokenRepository;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * Primes the XSRF-TOKEN cookie (ADR-0008: cookie CSRF for the SPA).
 * The frontend reads the cookie and sends it back as X-XSRF-TOKEN on writes.
 *
 * In live (non-MockMvc) flows the deferred CsrfToken argument can generate
 * a value that is never persisted to the cookie, so body and cookie diverge
 * and every write fails CSRF validation with 403. Materializing the token
 * through the repository guarantees that the returned value is exactly the
 * one written to the XSRF-TOKEN cookie.
 */
@RestController
public class CsrfController {

	private final CsrfTokenRepository tokens;

	public CsrfController(CsrfTokenRepository tokens) {
		this.tokens = tokens;
	}

	@GetMapping("/api/v1/csrf")
	public String csrf(HttpServletRequest request, HttpServletResponse response) {
		CsrfToken token = tokens.loadToken(request);
		if (token == null) {
			token = tokens.generateToken(request);
			tokens.saveToken(token, request, response);
		}
		return token.getToken();
	}
}
