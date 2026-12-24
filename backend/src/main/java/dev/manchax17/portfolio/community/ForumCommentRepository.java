package dev.manchax17.portfolio.community;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.UUID;

public interface ForumCommentRepository extends JpaRepository<ForumComment, UUID> {

	Page<ForumComment> findByParentIsNullAndDeletedAtIsNull(Pageable pageable);

	List<ForumComment> findByParentIdAndDeletedAtIsNullOrderByCreatedAtAsc(UUID parentId);

	long countByParentIdAndDeletedAtIsNull(UUID parentId);
}
