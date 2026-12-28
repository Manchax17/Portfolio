package dev.manchax17.portfolio.community;

import dev.manchax17.portfolio.identity.AppUser;
import dev.manchax17.portfolio.identity.AppUserRepository;
import jakarta.validation.Valid;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.core.user.OAuth2User;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

import java.util.Optional;
import java.util.UUID;

/**
 * REST contract under /api/v1/community (FR-COMMUNITY-001..004):
 * reading is public with language/sort/search filters; writing requires
 * an OAuth session (enforced by SecurityConfig) plus the CSRF cookie token.
 */
@RestController
@RequestMapping("/api/v1/community/comments")
public class CommentController {

	private static final int MAX_PAGE_SIZE = 50;

	private final CommentService service;
	private final AppUserRepository users;

	public CommentController(CommentService service, AppUserRepository users) {
		this.service = service;
		this.users = users;
	}

	@GetMapping
	public Page<CommentDtos.CommentResponse> list(
			@RequestParam(required = false) String lang,
			@RequestParam(required = false) String q,
			@RequestParam(defaultValue = "top") String sort,
			@RequestParam(defaultValue = "0") int page,
			@RequestParam(defaultValue = "20") int size,
			@AuthenticationPrincipal OAuth2User principal) {
		int safeSize = Math.min(Math.max(size, 1), MAX_PAGE_SIZE);
		int safePage = Math.max(page, 0);
		CommentService.SortMode mode = switch (sort == null ? "" : sort.toLowerCase()) {
			case "top" -> CommentService.SortMode.TOP;
			case "discussed" -> CommentService.SortMode.DISCUSSED;
			default -> CommentService.SortMode.RECENT;
		};
		return service.listTopLevel(lang, q, mode, PageRequest.of(safePage, safeSize), currentUser(principal).orElse(null));
	}

	@PostMapping
	@ResponseStatus(HttpStatus.CREATED)
	public CommentDtos.CommentResponse create(
			@Valid @RequestBody CommentDtos.CreateCommentRequest request,
			@AuthenticationPrincipal OAuth2User principal) {
		return service.create(requireUser(principal), request.body(), request.lang());
	}

	@PostMapping("/{id}/replies")
	@ResponseStatus(HttpStatus.CREATED)
	public CommentDtos.CommentResponse reply(
			@PathVariable UUID id,
			@Valid @RequestBody CommentDtos.CreateCommentRequest request,
			@AuthenticationPrincipal OAuth2User principal) {
		return service.reply(requireUser(principal), id, request.body(), request.lang());
	}

	@PostMapping("/{id}/votes")
	public CommentDtos.VoteResponse vote(
			@PathVariable UUID id,
			@Valid @RequestBody CommentDtos.VoteRequest request,
			@AuthenticationPrincipal OAuth2User principal) {
		return service.vote(requireUser(principal), id, request.value());
	}

	@DeleteMapping("/{id}")
	@ResponseStatus(HttpStatus.NO_CONTENT)
	public void delete(@PathVariable UUID id, @AuthenticationPrincipal OAuth2User principal) {
		service.delete(requireUser(principal), id);
	}

	private Optional<AppUser> currentUser(OAuth2User principal) {
		if (principal == null || principal.getName() == null) {
			return Optional.empty();
		}
		return users.findByProviderSubject(principal.getName()).or(() -> users.findByEmailIgnoreCase(principal.getName() == null ? "" : principal.getName()));
	}

	private AppUser requireUser(OAuth2User principal) {
		return requireVerified(currentUser(principal)
				.orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "not signed in")));
	}

	/** Only verified accounts may post/vote/delete (FR: email accounts verify by link). */
	private AppUser requireVerified(AppUser user) {
		if (user != null && !user.isEmailVerified() && user.hasUsablePassword()) {
			throw new ResponseStatusException(HttpStatus.FORBIDDEN, "verify your email before posting");
		}
		return user;
	}
}
