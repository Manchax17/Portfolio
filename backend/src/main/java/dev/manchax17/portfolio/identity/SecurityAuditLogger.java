package dev.manchax17.portfolio.identity;

import jakarta.servlet.http.HttpServletRequest;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.slf4j.MDC;
import org.springframework.stereotype.Component;

import java.util.UUID;

/**
 * Structured security audit events (single-line, never containing secrets,
 * tokens, passwords, session ids or cookies). The client IP is logged only
 * when `portfolio.audit.log-ip=true` (privacy-aware default off).
 */
@Component
public class SecurityAuditLogger {

	static final String EVENT_LOGIN_SUCCESS = "AUTH_LOGIN_SUCCESS";
	static final String EVENT_LOGIN_FAILURE = "AUTH_LOGIN_FAILURE";
	static final String EVENT_REGISTERED = "AUTH_REGISTERED";
	static final String EVENT_EMAIL_VERIFIED = "AUTH_EMAIL_VERIFIED";
	static final String EVENT_RESET_REQUESTED = "AUTH_RESET_REQUESTED";
	static final String EVENT_RESET_COMPLETED = "AUTH_PASSWORD_RESET";
	static final String EVENT_SESSIONS_REVOKED = "AUTH_SESSIONS_REVOKED";
	static final String EVENT_RATE_LIMITED = "AUTH_RATE_LIMITED";

	private static final Logger log = LoggerFactory.getLogger("security-audit");

	private final boolean logIp;

	public SecurityAuditLogger(
			@org.springframework.beans.factory.annotation.Value("${portfolio.audit.log-ip:false}") boolean logIp) {
		this.logIp = logIp;
	}

	public void loginSuccess(UUID userId, String provider, HttpServletRequest request) {
		event(EVENT_LOGIN_SUCCESS, userId, provider, null, request);
	}

	public void loginFailure(String provider, HttpServletRequest request) {
		event(EVENT_LOGIN_FAILURE, null, provider, null, request);
	}

	public void registered(UUID userId, HttpServletRequest request) {
		event(EVENT_REGISTERED, userId, "password", null, request);
	}

	public void emailVerified(UUID userId, HttpServletRequest request) {
		event(EVENT_EMAIL_VERIFIED, userId, "password", null, request);
	}

	public void resetRequested(UUID userId, HttpServletRequest request) {
		event(EVENT_RESET_REQUESTED, userId, "password", null, request);
	}

	public void resetCompleted(UUID userId, HttpServletRequest request) {
		event(EVENT_RESET_COMPLETED, userId, "password", null, request);
	}

	public void sessionsRevoked(UUID actorId, UUID targetUserId, int count, HttpServletRequest request) {
		event(EVENT_SESSIONS_REVOKED, targetUserId, "admin", "actor=" + actorId + " revoked=" + count, request);
	}

	public void rateLimited(String operation, HttpServletRequest request) {
		event(EVENT_RATE_LIMITED, null, operation, null, request);
	}

	private void event(String type, UUID userId, String provider, String extra, HttpServletRequest request) {
		String ip = logIp && request != null ? String.valueOf(request.getRemoteAddr()) : "-";
		try (MDC.MDCCloseable ignored = MDC.putCloseable("audit.event", type)) {
			log.info("audit event={} userId={} provider={} ip={} extra={}",
					type, userId, provider, ip, extra == null ? "-" : extra);
		}
	}
}
