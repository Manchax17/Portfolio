package dev.manchax17.portfolio.identity;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Component;
import org.springframework.web.server.ResponseStatusException;

import java.time.Duration;
import java.util.ArrayDeque;
import java.util.Deque;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

/**
 * In-process sliding-window rate limiter for sensitive auth operations
 * (login/register/reset/verify). Single-instance friendly and dependency-free;
 * behind multiple replicas it must be swapped for a shared store (window in
 * PostgreSQL) — documented limitation, same trade-off as the in-memory
 * session store had before JDBC.
 *
 * Keys are case-insensitive identifiers (normalized email and/or IP bucket,
 * depending on the operation). Exceeding the limit returns HTTP 429.
 */
@Component
public class RateLimiter {

	record Policy(int maxAttempts, Duration window) {
	}

	private static final Map<String, Policy> POLICIES = Map.of(
			"login", new Policy(10, Duration.ofMinutes(15)),
			"register", new Policy(5, Duration.ofMinutes(15)),
			"reset-request", new Policy(3, Duration.ofMinutes(15)),
			"reset", new Policy(5, Duration.ofMinutes(15)),
			"verify", new Policy(10, Duration.ofMinutes(15)));

	private final Map<String, Deque<Long>> hits = new ConcurrentHashMap<>();

	/** Throws 429 when the bucket for (operation,key) is exhausted; otherwise records the attempt. */
	public void check(String operation, String key) {
		Policy policy = POLICIES.getOrDefault(operation, new Policy(10, Duration.ofMinutes(15)));
		String bucket = operation + ":" + (key == null ? "" : key.toLowerCase(java.util.Locale.ROOT));
		long now = System.currentTimeMillis();
		long cutoff = now - policy.window().toMillis();
		Deque<Long> deque = hits.computeIfAbsent(bucket, ignored -> new ArrayDeque<>());
		synchronized (deque) {
			while (!deque.isEmpty() && deque.peekFirst() < cutoff) {
				deque.pollFirst();
			}
			if (deque.size() >= policy.maxAttempts()) {
				throw new ResponseStatusException(HttpStatus.TOO_MANY_REQUESTS, "too many attempts, try again later");
			}
			deque.addLast(now);
		}
	}

	/** Test/ops helper: forget a bucket. */
	public void reset(String operation, String key) {
		hits.remove(operation + ":" + (key == null ? "" : key.toLowerCase(java.util.Locale.ROOT)));
	}
}
