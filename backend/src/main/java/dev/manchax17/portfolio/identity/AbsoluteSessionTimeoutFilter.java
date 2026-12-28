package dev.manchax17.portfolio.identity;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.servlet.http.HttpSession;
import org.springframework.security.core.Authentication;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.boot.web.servlet.FilterRegistrationBean;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.time.Duration;
import java.time.Instant;

/**
 * Absolute session lifetime cap (complementing Spring Session's idle timeout):
 * an authenticated session may live at most {@code portfolio.session.absolute-timeout}
 * (default 12 h) from its first authenticated use, no matter how active it is.
 * Once exceeded the session is invalidated and the security context cleared,
 * so the next protected request behaves as anonymous (401 for the API).
 */
public class AbsoluteSessionTimeoutFilter extends OncePerRequestFilter {

	public static final String AUTHENTICATED_AT_ATTRIBUTE = "portfolio.authenticatedAt";

	private final Duration absoluteTimeout;

	public AbsoluteSessionTimeoutFilter(
			@Value("${portfolio.session.absolute-timeout:12h}") Duration absoluteTimeout) {
		this.absoluteTimeout = absoluteTimeout;
	}

	@Override
	protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain filterChain)
			throws ServletException, IOException {
		Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
		boolean authenticated = authentication != null
				&& authentication.isAuthenticated()
				&& !"anonymousUser".equals(authentication.getPrincipal());
		if (authenticated) {
			HttpSession session = request.getSession(false);
			if (session != null) {
				Object marker = session.getAttribute(AUTHENTICATED_AT_ATTRIBUTE);
				Instant now = Instant.now();
				if (marker instanceof Instant authenticatedAt) {
					if (Duration.between(authenticatedAt, now).compareTo(absoluteTimeout) > 0) {
						session.invalidate();
						SecurityContextHolder.clearContext();
					}
				} else {
					session.setAttribute(AUTHENTICATED_AT_ATTRIBUTE, now);
				}
			}
		}
		filterChain.doFilter(request, response);
	}
}

/** Registration is handled explicitly in the security chain only (no double registration). */
@Configuration
class AbsoluteSessionTimeoutFilterConfig {

	@Bean
	AbsoluteSessionTimeoutFilter absoluteSessionTimeoutFilter(
			@org.springframework.beans.factory.annotation.Value("${portfolio.session.absolute-timeout:12h}") java.time.Duration absoluteTimeout) {
		return new AbsoluteSessionTimeoutFilter(absoluteTimeout);
	}

	@Bean
	FilterRegistrationBean<AbsoluteSessionTimeoutFilter> absoluteSessionTimeoutRegistration(
			AbsoluteSessionTimeoutFilter filter) {
		// The bean is a Filter: disable Boot's auto-registration to the servlet
		// container; SecurityConfig adds the single instance to the chain.
		FilterRegistrationBean<AbsoluteSessionTimeoutFilter> registration = new FilterRegistrationBean<>(filter);
		registration.setEnabled(false);
		return registration;
	}
}
