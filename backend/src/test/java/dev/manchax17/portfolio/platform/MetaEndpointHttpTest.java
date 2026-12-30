package dev.manchax17.portfolio.platform;

import dev.manchax17.portfolio.TestcontainersConfiguration;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.context.annotation.Import;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.transaction.annotation.Transactional;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

/** Public meta endpoint: anonymous-safe, minimal payload, no secrets. */
@SpringBootTest
@AutoConfigureMockMvc
@Import(TestcontainersConfiguration.class)
@Transactional
class MetaEndpointHttpTest {

	@Autowired
	private MockMvc mockMvc;

	@Test
	void metaIsPublicAndMinimal() throws Exception {
		mockMvc.perform(get("/api/v1/meta"))
				.andExpect(status().isOk())
				.andExpect(jsonPath("$.service").value("portfolio-api"))
				.andExpect(jsonPath("$.version").exists())
				.andExpect(jsonPath("$.environment").value("local"));
	}
}
