package dev.manchax17.portfolio.community;

import dev.manchax17.portfolio.identity.AppUser;
import dev.manchax17.portfolio.identity.AppUserRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Profile;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

/**
 * Local development seed (profile "dev" ONLY — never runs in production,
 * where this profile must stay inactive). Creates demo authors and a small
 * bilingual thread set so language filters, sorting, votes and replies can
 * be exercised locally. Idempotent: the whole seed is skipped when the
 * first demo user already exists. Remove locally with the SQL in
 * docs/01-ux-design/accessories/FORUM_BACKEND.md.
 */
@Component
@Profile("dev")
public class ForumSeedRunner implements CommandLineRunner {

	private static final Logger log = LoggerFactory.getLogger(ForumSeedRunner.class);
	static final String FIRST_SEED_SUBJECT = "seed-demo-lucia";

	private final AppUserRepository users;
	private final ForumCommentRepository comments;
	private final ForumCommentVoteRepository votes;

	public ForumSeedRunner(AppUserRepository users, ForumCommentRepository comments, ForumCommentVoteRepository votes) {
		this.users = users;
		this.comments = comments;
		this.votes = votes;
	}

	@Override
	@Transactional
	public void run(String... args) {
		if (users.findByProviderSubject(FIRST_SEED_SUBJECT).isPresent()) {
			log.info("Forum seed already present, skipping");
			return;
		}
		AppUser lucia = seedUser("lucia", "Demo Lucía");
		AppUser marco = seedUser("marco", "Demo Marco");
		AppUser sara = seedUser("sara", "Demo Sara");
		AppUser alex = seedUser("alex", "Demo Alex");

		ForumComment esDesktop = seedComment(lucia, null, "es",
				"El escritorio virtual me ha encantado: la terminal responde como una de verdad y el workspace me permitió crear mis propios archivos sin tocar los documentos oficiales.");
		ForumComment esDesktopReplyMarco = seedComment(marco, esDesktop, "es",
				"Totalmente. Lo de reset-ws para volver al estado original es un detalle muy bien pensado.");
		seedComment(sara, esDesktop, "es",
				"Y el explorador con las insignias Local/Editado ayuda a no perderse entre la copia y el original.");

		ForumComment esSnap = seedComment(marco, null, "es",
				"¿Alguien ha probado a hacer snap arrastrando una ventana hasta el borde? En el móvil también funciona.");
		seedComment(alex, esSnap, "es",
				"Sí, y con Alt+Shift+flechas también. El menú contextual del escritorio es comodísimo.");

		ForumComment enForum = seedComment(sara, null, "en",
				"The full forum page is exactly what this portfolio needed: threads, votes and language filters that actually work.");
		ForumComment enForumReply = seedComment(alex, enForum, "en",
				"Agreed — posting from /en/forum tags the comment as English automatically.");

		ForumComment enFeedback = seedComment(alex, null, "en",
				"Minor feedback: voting feels instant, and the language chips are discoverable without leaving the page.");
		seedComment(lucia, enFeedback, "en",
				"Same here on mobile: the taskbar does not overflow and search is one tap away.");

		// Varied votes so sort=top/discussed have something to chew on.
		vote(marco, esDesktop, 1); vote(sara, esDesktop, 1); vote(alex, esDesktop, 1);
		vote(sara, esDesktopReplyMarco, 1); vote(lucia, esDesktopReplyMarco, 1);
		vote(lucia, esSnap, 1); vote(sara, esSnap, -1);
		vote(marco, enForum, 1); vote(lucia, enForum, 1); vote(alex, enForum, 1);
		vote(sara, enForumReply, 1); vote(marco, enForumReply, 1);
		vote(lucia, enFeedback, 1); vote(marco, enFeedback, 1); vote(sara, enFeedback, -1);

		log.info("Forum dev seed created (4 demo users, 9 comments, 15 votes)");
	}

	private AppUser seedUser(String slug, String displayName) {
		return users.save(new AppUser(
				"seed",
				"seed-demo-" + slug,
				slug + "@seed.local",
				displayName,
				null));
	}

	private ForumComment seedComment(AppUser author, ForumComment parent, String lang, String body) {
		return comments.save(new ForumComment(author, parent, body, lang));
	}

	private void vote(AppUser user, ForumComment comment, int value) {
		votes.save(new ForumCommentVote(user, comment, value));
	}
}
