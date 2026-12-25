-- Customizable public profiles: handle (unique slug) and bio.
-- display_name already exists and becomes user-editable via PUT /api/v1/me/profile.

ALTER TABLE app_users
    ADD COLUMN handle VARCHAR(32),
    ADD COLUMN bio VARCHAR(280);

CREATE UNIQUE INDEX uq_app_users_handle
    ON app_users (lower(handle))
    WHERE handle IS NOT NULL;
