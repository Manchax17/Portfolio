package dev.manchax17.portfolio.identity;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import org.springframework.http.HttpMethod;
import org.springframework.http.HttpStatus;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.HttpStatusEntryPoint;
import org.springframework.security.web.authentication.SimpleUrlAuthenticationSuccessHandler;
import org.springframework.security.web.csrf.CookieCsrfTokenRepository;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;

import java.util.List;

/**
 * Server-side sessions + OAuth2/OIDC login (ADR-0008): HttpOnly session
 * cookie, CSRF cookie readable by the same-origin frontend, revocable
 * logout, and 401 (instead of a login redirect) for API consumers.
 */
@Configuration
@EnableWebSecurity
public class SecurityConfig {

	@Value("${portfolio.frontend.base-url:http://localhost:4321}")
	private String frontendBaseUrl;

	@Value("${portfolio.cors.allowed-origins:http://localhost:4321}")
	private List<String> allowedOrigins;

	@Bean
	org.springframework.security.crypto.password.PasswordEncoder passwordEncoder() {
		return new org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder();
	}

	@Bean
	org.springframework.security.web.csrf.CsrfTokenRepository csrfTokenRepository() {
		return CookieCsrfTokenRepository.withHttpOnlyFalse();
	}

	@Bean
	org.springframework.security.web.csrf.CsrfTokenRequestHandler csrfTokenRequestHandler() {
		// Security 7 defaults to XorCsrfTokenRequestAttributeHandler: the token
		// exposed to views/clients is masked (random XOR + Base64) while the
		// cookie stores the raw token. Our SPA echoes the value returned by
		// /api/v1/csrf in the X-XSRF-TOKEN header; with the XOR handler a raw
		// echo of the cookie fails validation in live HTTP flows (403), even
		// though MockMvc tests pass. The plain handler resolves the header
		// verbatim against the cookie token, which is exactly the contract
		// this frontend implements. CSRF remains fully enforced.
		return new org.springframework.security.web.csrf.CsrfTokenRequestAttributeHandler();
	}

	@Bean
	SecurityFilterChain securityFilterChain(
			HttpSecurity http,
			ForumOAuth2UserService userService,
			AbsoluteSessionTimeoutFilter absoluteTimeoutFilter) throws Exception {
		var successHandler = new SimpleUrlAuthenticationSuccessHandler(frontendBaseUrl + "/#comunidad");
		successHandler.setAlwaysUseDefaultTargetUrl(true);

		http
				.authorizeHttpRequests(auth -> auth
						.requestMatchers("/actuator/health").permitAll()
						.requestMatchers(HttpMethod.GET, "/api/v1/community/**").permitAll()
						.requestMatchers(HttpMethod.POST, "/api/v1/auth/email/register", "/api/v1/auth/email/login",
								"/api/v1/auth/email/reset-request", "/api/v1/auth/email/reset").permitAll()
						.requestMatchers(HttpMethod.GET, "/api/v1/auth/email/verify").permitAll()
						.requestMatchers(HttpMethod.GET, "/api/v1/csrf", "/api/v1/meta").permitAll()
						.requestMatchers("/api/v1/me", "/api/v1/me/**").authenticated()
						.requestMatchers("/api/v1/admin/**").hasRole("ADMIN")
						.requestMatchers(HttpMethod.POST, "/api/v1/community/**").authenticated()
						.requestMatchers(HttpMethod.DELETE, "/api/v1/community/**").authenticated()
						.anyRequest().permitAll())
				.oauth2Login(oauth -> oauth
						.userInfoEndpoint(userInfo -> userInfo.userService(userService))
						.successHandler(successHandler))
				.logout(logout -> logout
						.logoutSuccessUrl(frontendBaseUrl + "/#comunidad")
						.invalidateHttpSession(true)
						.deleteCookies("SESSION", "JSESSIONID"))
				.csrf(csrf -> csrf.csrfTokenRepository(csrfTokenRepository())
					.csrfTokenRequestHandler(csrfTokenRequestHandler()))
				.cors(cors -> cors.configurationSource(corsConfigurationSource()))
				// Fixation protection is mandatory on login (migrateSession by default);
				// session creation is lazy so anonymous reads stay cookie-light.
				.sessionManagement(session -> session
						.sessionCreationPolicy(org.springframework.security.config.http.SessionCreationPolicy.IF_REQUIRED)
						.sessionFixation(sf -> sf.migrateSession())
						.maximumSessions(5)
						.maxSessionsPreventsLogin(false)
						.expiredUrl(frontendBaseUrl + "/#comunidad"))
				.addFilterAfter(absoluteTimeoutFilter, org.springframework.security.web.context.SecurityContextHolderFilter.class)
				.exceptionHandling(exceptions -> exceptions
						.authenticationEntryPoint(new HttpStatusEntryPoint(HttpStatus.UNAUTHORIZED)));
		return http.build();
	}

	@Bean
	CorsConfigurationSource corsConfigurationSource() {
		CorsConfiguration configuration = new CorsConfiguration();
		configuration.setAllowedOrigins(allowedOrigins);
		configuration.setAllowedMethods(List.of("GET", "POST", "DELETE", "OPTIONS"));
		configuration.setAllowedHeaders(List.of("*"));
		configuration.setAllowCredentials(true);
		configuration.setMaxAge(3600L);
		UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
		source.registerCorsConfiguration("/api/**", configuration);
		source.registerCorsConfiguration("/oauth2/**", configuration);
		source.registerCorsConfiguration("/login/**", configuration);
		return source;
	}
}
