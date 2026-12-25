package dev.manchax17.portfolio.identity;

import dev.manchax17.portfolio.community.ForumCommentRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.test.util.ReflectionTestUtils;
import org.springframework.web.server.ResponseStatusException;

import java.util.Optional;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;

/** Editable profile rules: slug handles, validation and uniqueness. */
class ProfileServiceTest {

	private AppUserRepository users;
	private ProfileService service;
	private AppUser account;

	@BeforeEach
	void setUp() {
		users = mock(AppUserRepository.class);
		ForumCommentRepository comments = mock(ForumCommentRepository.class);
		service = new ProfileService(users, comments);
		account = new AppUser("google", "subject-1", "d@example.com", "CuentaDe Testeos", null);
		ReflectionTestUtils.setField(account, "id", UUID.randomUUID());
		when(users.save(any(AppUser.class))).thenAnswer(invocation -> invocation.getArgument(0));
		when(users.findByHandleIgnoreCase(any())).thenReturn(Optional.empty());
	}

	@Test
	void slugifyStripsAccentsAndSpaces() {
		assertThat(ProfileService.slugify("CuentaDe TesteosManchax")).isEqualTo("cuentade-testeosmanchax".substring(0, 20));
		assertThat(ProfileService.slugify("José María Ñoño")).isEqualTo("jose-maria-nono");
		assertThat(ProfileService.slugify("")).isEqualTo("user");
	}

	@Test
	void uniqueHandleAppendsSuffixWhenTaken() {
		when(users.findByHandleIgnoreCase("diego")).thenReturn(Optional.of(account));
		when(users.findByHandleIgnoreCase("diego-2")).thenReturn(Optional.empty());
		assertThat(service.uniqueHandleFor("Diego")).isEqualTo("diego-2");
	}

	@Test
	void updateAppliesEditableFields() {
		AppUser updated = service.updateEditableProfile(account, "  Manchax  ", "manchax", " dev portfolio ", "https://example.com/a.png");
		assertThat(updated.getDisplayName()).isEqualTo("Manchax");
		assertThat(updated.getHandle()).isEqualTo("manchax");
		assertThat(updated.getBio()).isEqualTo("dev portfolio");
		assertThat(updated.getAvatarUrl()).isEqualTo("https://example.com/a.png");
	}

	@Test
	void blankNameIsRejected() {
		assertThatThrownBy(() -> service.updateEditableProfile(account, "  ", "manchax", null, null))
				.isInstanceOf(ResponseStatusException.class);
	}

	@Test
	void takenHandleConflicts() {
		AppUser other = new AppUser("google", "subject-2", "o@example.com", "Other", null);
		ReflectionTestUtils.setField(other, "id", UUID.randomUUID());
		when(users.findByHandleIgnoreCase("manchax")).thenReturn(Optional.of(other));
		assertThatThrownBy(() -> service.updateEditableProfile(account, "Manchax", "manchax", null, null))
				.isInstanceOf(ResponseStatusException.class)
				.hasMessageContaining("409");
	}

	@Test
	void nonHttpAvatarIsRejected() {
		assertThatThrownBy(() -> service.updateEditableProfile(account, "Manchax", "manchax", null, "javascript:alert(1)"))
				.isInstanceOf(ResponseStatusException.class);
	}
}
