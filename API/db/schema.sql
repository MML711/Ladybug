-- Ladybug database schema (PostgreSQL 12+)
--
-- Safe to run more than once: every statement uses IF NOT EXISTS. Columns
-- added after a table was first created have an ALTER TABLE ... ADD COLUMN IF
-- NOT EXISTS at the end, so running it again also updates older databases.
-- Easiest way to apply it, from the API folder:   npm run db:setup
-- Or with psql:                                    psql -U postgres -d ladybug -f db/schema.sql

-- People who can sign in. New sign-ups get the 'developer' role;
-- an admin can change it from the Administration page.
CREATE TABLE IF NOT EXISTS users (
  id              SERIAL PRIMARY KEY,
  first_name      VARCHAR(100),
  last_name       VARCHAR(100),
  phone           VARCHAR(30),
  email           VARCHAR(255) NOT NULL UNIQUE,
  password_hash   TEXT NOT NULL,
  user_authority  VARCHAR(20) NOT NULL DEFAULT 'developer'
                  CHECK (user_authority IN ('admin', 'project manager', 'developer')),
  profile_picture TEXT,
  -- Every login token carries this number, and the API only accepts tokens
  -- whose number matches. Changing the password adds one, which signs the
  -- user out everywhere else.
  token_version   INTEGER NOT NULL DEFAULT 0,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS projects (
  id          SERIAL PRIMARY KEY,
  name        VARCHAR(255) NOT NULL,
  description TEXT,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Which users are on which project's team.
CREATE TABLE IF NOT EXISTS user_projects (
  id         SERIAL PRIMARY KEY,
  project_id INTEGER NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  user_id    INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  UNIQUE (project_id, user_id)
);

CREATE TABLE IF NOT EXISTS tickets (
  id            SERIAL PRIMARY KEY,
  project_id    INTEGER NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  author_id     INTEGER NOT NULL REFERENCES users(id),
  title         VARCHAR(255) NOT NULL,
  description   TEXT,
  type          VARCHAR(30),   -- issue | bug | error | feature request | other
  priority      VARCHAR(20),   -- low | medium | high | immediate
  status        VARCHAR(30),   -- new | open | in progress | resolved | additional info required
  time_estimate NUMERIC(6, 2) NOT NULL DEFAULT 0,  -- hours
  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Developers assigned to work on a ticket.
CREATE TABLE IF NOT EXISTS dev_assignments (
  id        SERIAL PRIMARY KEY,
  ticket_id INTEGER NOT NULL REFERENCES tickets(id) ON DELETE CASCADE,
  user_id   INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS comments (
  id         SERIAL PRIMARY KEY,
  ticket_id  INTEGER NOT NULL REFERENCES tickets(id) ON DELETE CASCADE,
  author_id  INTEGER NOT NULL REFERENCES users(id),
  comment    TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Reserved for a ticket change log. Nothing writes to it yet, but deleting
-- a project clears it, so the table has to exist.
CREATE TABLE IF NOT EXISTS ticket_history (
  id         SERIAL PRIMARY KEY,
  ticket_id  INTEGER NOT NULL REFERENCES tickets(id) ON DELETE CASCADE,
  user_id    INTEGER REFERENCES users(id) ON DELETE SET NULL,
  change     TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Indexes for the lookups the API runs most.
CREATE INDEX IF NOT EXISTS idx_tickets_project_id         ON tickets (project_id);
CREATE INDEX IF NOT EXISTS idx_tickets_author_id          ON tickets (author_id);
CREATE INDEX IF NOT EXISTS idx_comments_ticket_id         ON comments (ticket_id);
CREATE INDEX IF NOT EXISTS idx_dev_assignments_ticket_id  ON dev_assignments (ticket_id);
CREATE INDEX IF NOT EXISTS idx_user_projects_user_id      ON user_projects (user_id);
CREATE INDEX IF NOT EXISTS idx_ticket_history_ticket_id   ON ticket_history (ticket_id);

-- Columns added since the tables were first created (see the top).
ALTER TABLE users ADD COLUMN IF NOT EXISTS token_version INTEGER NOT NULL DEFAULT 0;
