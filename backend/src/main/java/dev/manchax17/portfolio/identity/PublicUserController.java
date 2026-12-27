package dev.manchax17.portfolio.identity;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/** Public profile lookup by UUID or handle (linked from comment authors). */
@RestController
@RequestMapping("/api/v1/users")
public class PublicUserController {

	private final ProfileService profiles;

	public PublicUserController(ProfileService profiles) {
		this.profiles = profiles;
	}

	@GetMapping("/{idOrHandle}")
	public ProfileService.PublicProfile profile(@PathVariable String idOrHandle) {
		return profiles.getPublicProfile(idOrHandle);
	}
}
