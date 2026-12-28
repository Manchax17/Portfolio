package dev.manchax17.portfolio.identity;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.security.oauth2.core.user.OAuth2User;
import org.springframework.test.util.ReflectionTestUtils;

import java.util.Map;
import java.util.Optional;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

/** First sign-in creates the account (MEMBER); later sign-ins refresh the profile. */
class ForumOAuth2UserServiceTest {

	private AppUserRepository users;
	private ForumOAuth2UserService service;

	@BeforeEach
	void setUp() {
		users = mock(AppUserRepository.class);
		ProfileService profiles = mock(ProfileService.class);
		when(profiles.uniqueHandleFor(any())).thenReturn("diego");
		IdentityService identities = new IdentityService(users, mock(UserIdentityRepository.class));
		service = new ForumOAuth2UserService(users, profiles, identities);
		when(users.save(any(AppUser.class))).thenAnswer(invocation -> {
			AppUser saved = invocation.getArgument(0);
			if (saved.getId() == null) {
				ReflectionTestUtils.setField(saved, "id", UUID.randomUUID());
			}
			return saved;
		});
	}

	@Test
	void firstSignInCreatesMemberAccount() {
		when(users.findByProviderSubject("subject-1")).thenReturn(Optional.empty());

		OAuth2User principal = service.upsertUser("google", "subject-1",
				Map.of("sub", "subject-1", "name", "Diego", "email", "d@example.com"));

		assertThat(principal.getName()).isEqualTo("subject-1");
		assertThat(principal.getAuthorities()).extracting("authority").containsExactly("ROLE_MEMBER");
		verify(users).save(any(AppUser.class));
	}

	@Test
	void laterSignInKeepsEditableProfileAndRefreshesEmail() {
		AppUser existing = new AppUser("google", "subject-2", "old@example.com", "Old Name", null);
		ReflectionTestUtils.setField(existing, "id", UUID.randomUUID());
		when(users.findByProviderSubject("subject-2")).thenReturn(Optional.of(existing));

		OAuth2User principal = service.upsertUser("google", "subject-2",
				Map.of("sub", "subject-2", "name", "New Name", "email", "new@example.com", "picture", "https://example.com/a.png"));

		assertThat(principal.getAuthorities()).extracting("authority").containsExactly("ROLE_MEMBER");
		// Editable profile fields are never overwritten by the provider after creation.
		assertThat(existing.getDisplayName()).isEqualTo("Old Name");
		assertThat(existing.getEmail()).isEqualTo("new@example.com");
		assertThat(existing.getAvatarUrl()).isNull();
	}
}
