-- Forum evolution: per-comment language (es/en filter) and up/down votes.
-- Existing likes migrate to +1 votes; language defaults to Spanish.

ALTER TABLE forum_comments
    ADD COLUMN lang VARCHAR(2) NOT NULL DEFAULT 'es',
    ADD CONSTRAINT ck_forum_comments_lang CHECK (lang IN ('es', 'en'));

CREATE TABLE forum_comment_votes (
    id UUID PRIMARY KEY,
    user_id UUID NOT NULL REFERENCES app_users (id),
    comment_id UUID NOT NULL REFERENCES forum_comments (id) ON DELETE CASCADE,
    value INTEGER NOT NULL,
    created_at TIMESTAMPTZ NOT NULL,
    CONSTRAINT ck_forum_comment_votes_value CHECK (value IN (-1, 1)),
    CONSTRAINT uq_forum_comment_votes_user_comment UNIQUE (user_id, comment_id)
);

INSERT INTO forum_comment_votes (id, user_id, comment_id, value, created_at)
SELECT gen_random_uuid(), user_id, comment_id, 1, created_at
FROM forum_comment_likes;

DROP TABLE forum_comment_likes;

CREATE INDEX idx_forum_comments_lang_created
    ON forum_comments (lang, created_at DESC);
