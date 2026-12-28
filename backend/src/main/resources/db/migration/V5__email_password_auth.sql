-- Email/password accounts alongside Google OAuth2.
-- Passwords are stored only as BCrypt hashes; email verification and
-- password-reset tokens are stored hashed (SHA-256) with expiry.

ALTER TABLE app_users
    ADD COLUMN password_hash VARCHAR(100),
    ADD COLUMN email_verified BOOLEAN NOT NULL DEFAULT FALSE;

-- Existing accounts (Google sign-ins) count as verified.
UPDATE app_users SET email_verified = TRUE WHERE provider = 'google';

CREATE TABLE email_verification_tokens (
    id UUID PRIMARY KEY,
    user_id UUID NOT NULL REFERENCES app_users (id) ON DELETE CASCADE,
    token_hash VARCHAR(64) NOT NULL,
    expires_at TIMESTAMPTZ NOT NULL,
    used_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL,
    CONSTRAINT uq_email_verification_token_hash UNIQUE (token_hash)
);

CREATE TABLE password_reset_tokens (
    id UUID PRIMARY KEY,
    user_id UUID NOT NULL REFERENCES app_users (id) ON DELETE CASCADE,
    token_hash VARCHAR(64) NOT NULL,
    expires_at TIMESTAMPTZ NOT NULL,
    used_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL,
    CONSTRAINT uq_password_reset_token_hash UNIQUE (token_hash)
);

CREATE INDEX idx_email_verification_user ON email_verification_tokens (user_id);
CREATE INDEX idx_password_reset_user ON password_reset_tokens (user_id);
