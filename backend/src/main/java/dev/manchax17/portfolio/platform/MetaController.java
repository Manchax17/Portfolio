package dev.manchax17.portfolio.platform;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.info.BuildProperties;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.Optional;

/**
 * Public service metadata for probes, the portfolio footer and deployment
 * smoke checks. Intentionally minimal: service name, version (build info
 * when available) and environment label — never secrets or user data.
 */
@RestController
public class MetaController {

	public record MetaResponse(String service, String version, String environment) {
	}

	private final String environment;
	private final Optional<BuildProperties> build;

	public MetaController(
			@Value("${portfolio.environment:local}") String environment,
			Optional<BuildProperties> build) {
		this.environment = environment;
		this.build = build;
	}

	@GetMapping("/api/v1/meta")
	public MetaResponse meta() {
		String version = build
				.map(properties -> properties.getVersion() == null || properties.getVersion().isBlank()
						? "dev"
						: properties.getVersion())
				.orElse("dev");
		return new MetaResponse("portfolio-api", version, environment);
	}
}
