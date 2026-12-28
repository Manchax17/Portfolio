package dev.manchax17.portfolio.identity;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;
import java.util.UUID;

public interface AppUserRepository extends JpaRepository<AppUser, UUID> {

	Optional<AppUser> findByProviderSubject(String providerSubject);

	Optional<AppUser> findByEmail(String email);

	Optional<AppUser> findByEmailIgnoreCase(String email);

	Optional<AppUser> findByHandleIgnoreCase(String handle);
}
