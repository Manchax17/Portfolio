package dev.manchax17.portfolio.community;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.UUID;

public interface ForumCommentRepository extends JpaRepository<ForumComment, UUID> {

	/** Recent first; optional language and free-text filters (null = no filter). */
	@Query("""
			select c from ForumComment c
			where c.parent is null and c.deletedAt is null
			  and (:lang is null or c.lang = :lang)
			  and (:q is null or lower(c.body) like lower(concat('%', cast(:q as string), '%')))
			""")
	Page<ForumComment> findTopLevelRecent(
			@Param("lang") String lang,
			@Param("q") String q,
			Pageable pageable);

	/** Highest score (sum of votes) first, then newest. */
	@Query("""
			select c from ForumComment c
			left join ForumCommentVote v on v.comment = c
			where c.parent is null and c.deletedAt is null
			  and (:lang is null or c.lang = :lang)
			  and (:q is null or lower(c.body) like lower(concat('%', cast(:q as string), '%')))
			group by c.id
			order by coalesce(sum(v.value), 0) desc, c.createdAt desc
			""")
	Page<ForumComment> findTopLevelTop(
			@Param("lang") String lang,
			@Param("q") String q,
			Pageable pageable);

	/** Most replies first, then newest. */
	@Query("""
			select c from ForumComment c
			left join ForumComment r on r.parent = c and r.deletedAt is null
			where c.parent is null and c.deletedAt is null
			  and (:lang is null or c.lang = :lang)
			  and (:q is null or lower(c.body) like lower(concat('%', cast(:q as string), '%')))
			group by c.id
			order by count(r.id) desc, c.createdAt desc
			""")
	Page<ForumComment> findTopLevelDiscussed(
			@Param("lang") String lang,
			@Param("q") String q,
			Pageable pageable);

	List<ForumComment> findByParentIdAndDeletedAtIsNullOrderByCreatedAtAsc(UUID parentId);

	long countByParentIdAndDeletedAtIsNull(UUID parentId);

	long countByAuthorIdAndDeletedAtIsNull(UUID authorId);
}
