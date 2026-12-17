CREATE TYPE user_role AS ENUM ('member', 'admin');
CREATE TYPE idea_status AS ENUM ('pending', 'approved', 'rejected', 'archived');

CREATE TABLE users (
    id            SERIAL PRIMARY KEY,
    username      VARCHAR(30)  NOT NULL UNIQUE,
    email         VARCHAR(255) NOT NULL UNIQUE,
    password_hash TEXT         NOT NULL,
    full_name     VARCHAR(100),
    bio           TEXT,
    avatar_url    TEXT,
    role          user_role    NOT NULL DEFAULT 'member',
    created_at    TIMESTAMPTZ  NOT NULL DEFAULT now()
);

CREATE TABLE ideas (
    id               SERIAL PRIMARY KEY,
    user_id          INTEGER      NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    title            VARCHAR(150) NOT NULL,
    description      TEXT         NOT NULL,
    category         VARCHAR(50)  NOT NULL,
    status           idea_status  NOT NULL DEFAULT 'pending',
    is_featured      BOOLEAN      NOT NULL DEFAULT false,
    rejection_reason TEXT,
    created_at       TIMESTAMPTZ  NOT NULL DEFAULT now(),
    published_at     TIMESTAMPTZ,
    updated_at       TIMESTAMPTZ  NOT NULL DEFAULT now(),
    CONSTRAINT rejected_needs_reason
        CHECK (status <> 'rejected' OR rejection_reason IS NOT NULL),
    CONSTRAINT featured_needs_approved
        CHECK (NOT is_featured OR status = 'approved')
);

CREATE TABLE votes (
    id         SERIAL PRIMARY KEY,
    user_id    INTEGER     NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    idea_id    INTEGER     NOT NULL REFERENCES ideas(id) ON DELETE CASCADE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    UNIQUE (user_id, idea_id)
);

CREATE TABLE comments (
    id         SERIAL PRIMARY KEY,
    user_id    INTEGER     NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    idea_id    INTEGER     NOT NULL REFERENCES ideas(id) ON DELETE CASCADE,
    content    TEXT        NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_ideas_status ON ideas(status, is_featured DESC, published_at DESC);
CREATE INDEX idx_ideas_user ON ideas(user_id);
CREATE INDEX idx_votes_idea ON votes(idea_id);
CREATE INDEX idx_comments_idea ON comments(idea_id);