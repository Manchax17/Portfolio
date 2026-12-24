-- Identity + community schema (ADR-0008, FR-COMMUNITY-002/003/004).
-- Accounts are created on first OAuth2/OIDC sign-in; no passwords stored.

CREATE TABLE app_users (
    id UUID PRIMARY KEY,
    provider VARCHAR(32) NOT NULL,
    provider_subject VARCHAR(255) NOT NULL,
    email VARCHAR(320),
    display_name VARCHAR(120) NOT NULL,
    avatar_url VARCHAR(1024),
    role VARCHAR(16) NOT NULL DEFAULT 'MEMBER',
    created_at TIMESTAMPTZ NOT NULL,
    updated_at TIMESTAMPTZ NOT NULL,
    CONSTRAINT uq_app_users_subject UNIQUE (provider_subject),
    CONSTRAINT uq_app_users_email UNIQUE (email),
    CONSTRAINT ck_app_users_role CHECK (role IN ('MEMBER', 'MODERATOR', 'ADMIN'))
);

CREATE TABLE forum_comments (
    id UUID PRIMARY KEY,
    author_id UUID NOT NULL REFERENCES app_users (id),
    parent_id UUID REFERENCES forum_comments (id),
    body VARCHAR(4000) NOT NULL,
    created_at TIMESTAMPTZ NOT NULL,
    updated_at TIMESTAMPTZ NOT NULL,
    deleted_at TIMESTAMPTZ,
    CONSTRAINT ck_forum_comments_not_own_parent CHECK (parent_id IS NULL OR parent_id <> id)
);

CREATE INDEX idx_forum_comments_parent_created
    ON forum_comments (parent_id, created_at);

CREATE TABLE forum_comment_likes (
    id UUID PRIMARY KEY,
    user_id UUID NOT NULL REFERENCES app_users (id),
    comment_id UUID NOT NULL REFERENCES forum_comments (id) ON DELETE CASCADE,
    created_at TIMESTAMPTZ NOT NULL,
    CONSTRAINT uq_forum_comment_likes_user_comment UNIQUE (user_id, comment_id)
);
