package dev.manchax17.portfolio.community;

import dev.manchax17.portfolio.identity.AppUser;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Collection;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface ForumCommentLikeRepository extends JpaRepository<ForumCommentLike, UUID> {

	long countByCommentId(UUID commentId);

	boolean existsByUserIdAndCommentId(UUID userId, UUID commentId);

	Optional<ForumCommentLike> findByUserAndComment(AppUser user, ForumComment comment);

	List<ForumCommentLike> findByUserIdAndCommentIdIn(UUID userId, Collection<UUID> commentIds);

	void deleteByUserIdAndCommentId(UUID userId, UUID commentId);
}
