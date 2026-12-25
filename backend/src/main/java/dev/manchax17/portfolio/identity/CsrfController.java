package dev.manchax17.portfolio.identity;

import org.springframework.security.web.csrf.CsrfToken;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * Primes the XSRF-TOKEN cookie (ADR-0008: cookie CSRF for the SPA).
 * The frontend reads the cookie and sends it back as X-XSRF-TOKEN on writes.
 */
@RestController
public class CsrfController {

	@GetMapping("/api/v1/csrf")
	public String csrf(CsrfToken token) {
		return token.getToken();
	}
}
