package dev.manchax17.portfolio.community;

import dev.manchax17.portfolio.identity.AppUser;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.Collection;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface ForumCommentVoteRepository extends JpaRepository<ForumCommentVote, UUID> {

	Optional<ForumCommentVote> findByUserAndComment(AppUser user, ForumComment comment);

	List<ForumCommentVote> findByUserIdAndCommentIdIn(UUID userId, Collection<UUID> commentIds);

	@Query("select coalesce(sum(v.value), 0) from ForumCommentVote v where v.comment.id = :commentId")
	long sumByCommentId(@Param("commentId") UUID commentId);
}
