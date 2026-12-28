package dev.manchax17.portfolio.identity;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;
import java.util.UUID;

public interface UserIdentityRepository extends JpaRepository<UserIdentity, UUID> {

	Optional<UserIdentity> findByProviderAndProviderSubject(String provider, String providerSubject);

	boolean existsByProviderAndProviderSubject(String provider, String providerSubject);

	boolean existsByUserIdAndProvider(String userId, String provider);
}
