-- Normalized identities: one AppUser (account) can have several provider
-- identities (Google subject, email password). Existing data is preserved:
-- each current user gets its identity row from its provider columns.

CREATE TABLE user_identities (
    id UUID PRIMARY KEY,
    user_id UUID NOT NULL REFERENCES app_users (id) ON DELETE CASCADE,
    provider VARCHAR(32) NOT NULL,
    provider_subject VARCHAR(255) NOT NULL,
    created_at TIMESTAMPTZ NOT NULL,
    CONSTRAINT uq_user_identities_provider_subject UNIQUE (provider, provider_subject)
);

INSERT INTO user_identities (id, user_id, provider, provider_subject, created_at)
SELECT gen_random_uuid(), id, provider,
       CASE WHEN provider = 'password' THEN provider_subject ELSE provider_subject END,
       created_at
FROM app_users;
