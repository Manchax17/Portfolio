package dev.manchax17.portfolio.identity;

import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.oauth2.core.OAuth2AuthenticationException;
import org.springframework.security.oauth2.core.user.DefaultOAuth2User;
import org.springframework.security.oauth2.core.user.OAuth2User;
import org.springframework.security.oauth2.client.userinfo.DefaultOAuth2UserService;
import org.springframework.security.oauth2.client.userinfo.OAuth2UserRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Map;

/**
 * Upserts the local account on every OAuth2/OIDC sign-in (ADR-0008):
 * first login creates the user with role MEMBER, later logins refresh
 * profile data. The returned principal keeps the provider attributes
 * and carries the local role as a Spring Security authority.
 */
@Service
public class ForumOAuth2UserService extends DefaultOAuth2UserService {

	private final AppUserRepository users;
	private final ProfileService profiles;

	public ForumOAuth2UserService(AppUserRepository users, ProfileService profiles) {
		this.users = users;
		this.profiles = profiles;
	}

	@Override
	public OAuth2User loadUser(OAuth2UserRequest userRequest) throws OAuth2AuthenticationException {
		OAuth2User providerUser = super.loadUser(userRequest);
		String registrationId = userRequest.getClientRegistration().getRegistrationId();
		return upsertUser(registrationId, providerUser.getName(), providerUser.getAttributes());
	}

	/** Creates the account on first sign-in and refreshes its profile afterwards. */
	@Transactional
	public OAuth2User upsertUser(String registrationId, String subject, Map<String, Object> attributes) {
		if (subject == null || subject.isBlank()) {
			throw new OAuth2AuthenticationException("OAuth provider returned no subject");
		}
		String email = stringAttribute(attributes, "email");
		String displayName = firstNonBlank(
				stringAttribute(attributes, "name"),
				stringAttribute(attributes, "given_name"),
				email != null ? email.split("@")[0] : null,
				registrationId + " user");
		String avatarUrl = stringAttribute(attributes, "picture");

		// Same account across providers: a verified email matches the
		// provider-verified email Google asserts (never overwrite editable fields).
		AppUser account = users.findByProviderSubject(subject)
				.or(() -> email != null ? users.findByEmailIgnoreCase(email).filter(AppUser::isEmailVerified) : java.util.Optional.empty())
				.map(existing -> {
					existing.updateProfile(email, displayName, avatarUrl);
					return users.save(existing);
				})
				.orElseGet(() -> {
					AppUser created = new AppUser(registrationId, subject, email, displayName, avatarUrl);
					created.setHandle(profiles.uniqueHandleFor(displayName));
					return users.save(created);
				});

		return new DefaultOAuth2User(
				List.of(new SimpleGrantedAuthority("ROLE_" + account.getRole().name())),
				attributes,
				"sub");
	}

	private static String stringAttribute(Map<String, Object> attributes, String key) {
		Object value = attributes.get(key);
		return value instanceof String text ? text : null;
	}

	private static String firstNonBlank(String... candidates) {
		for (String candidate : candidates) {
			if (candidate != null && !candidate.isBlank()) {
				return candidate;
			}
		}
		return "user";
	}
}
